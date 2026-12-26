// Makes the archived responses in public/ with the original filter code.
// Only needed if the archive has to be made again: `npm install && node archive/build.js`
import fs from 'fs'
import sharp from 'sharp'
import filter from '../processing.js'

const here = new URL('.', import.meta.url).pathname
const images = `${here}../public/images`

// The newest clear night frame that survives from the camera. The camera moved
// slightly before the crop positions in initialize.js were set, so they are
// shifted here to line up with this frame.
const FRAME = '2022-05-21-21-22'
const SHIFT = { left: -15, top: -6 }

const buffer = fs.readFileSync(`${here}${FRAME}.jpg`)

const source = fs.readFileSync(`${here}../initialize.js`, 'utf8')
const buildings = new Function(`return ${source.match(/let buildings = (\{[\s\S]*?\n    \})/)[1]}`)()

// Real responses saved while the camera was live
const saved = JSON.parse(fs.readFileSync(`${here}saved-responses.json`))

const nearest = { kernel: sharp.kernel.nearest }
const hashes = {}

for (const [building, box] of Object.entries(buildings)) {
    const crop = {
        ...box,
        left: Math.max(0, box.left + SHIFT.left),
        top: box.top + SHIFT.top
    }

    for (const type of [null, 1, 2, 3]) {
        const image = await filter({ buffer, type, crop, size: { width: null, height: 700 } })
        fs.writeFileSync(`${images}/${building}${type ? `-${type}` : ''}.jpg`, image)
    }

    // Same steps as routes/hash.js
    const image1 = await filter({ buffer, type: 3, crop, size: { width: null, height: 200 } })
    const image2 = await sharp(image1).resize(8, null, nearest).toBuffer()
    const image3 = await sharp(image2).resize(null, 20, nearest).toBuffer()
    const response = saved.find(({ building: name }) => name === building)

    if (response) {
        // The hash is each pixel's red, green and blue in a row. They are equal
        // (greyscale), so the image can be read back from the saved hash.
        const pixels = []
        let rest = response.hash
        while (rest) {
            const digits = [3, 2, 1].find((n) => {
                const value = rest.slice(0, n)
                return value.length === n && Number(value) < 256 && rest.startsWith(value.repeat(3))
            })
            if (!digits) throw new Error(`Cannot read the saved hash for ${building}`)
            pixels.push(Number(rest.slice(0, digits)))
            rest = rest.slice(digits * 3)
        }
        const height = 20
        if (pixels.length % height) throw new Error(`Odd number of pixels for ${building}`)
        await sharp(Buffer.from(pixels), { raw: { width: pixels.length / height, height, channels: 1 } })
            .jpeg({ quality: 100 })
            .toFile(`${images}/${building}-hash.jpg`)
        hashes[building] = { datetime: response.datetime, hash: response.hash, source: 'saved live response' }
    } else {
        fs.writeFileSync(`${images}/${building}-hash.jpg`, image3)
        const { data } = await sharp(image3).raw().toBuffer({ resolveWithObject: true })
        hashes[building] = { datetime: FRAME, hash: [...data].join(''), source: 'made from a saved camera frame' }
    }
}

fs.writeFileSync(`${here}../public/hashes.json`, JSON.stringify({ frame: FRAME, hashes }, null, 2))
console.log(`${Object.keys(hashes).length} buildings`)
