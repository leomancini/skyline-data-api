# Skyline Data API

Crops a camera's view of the Manhattan skyline to one building, filters it, and turns the building's lights into a hash.

**Archived.** The camera is offline, so https://skyline-data-api.noshado.ws answers with saved responses from 2022. Every JSON response has `"archived": true`, and every response has an `X-Archived: true` header.

| Address | Returns |
|---|---|
| [`/skyline/hash?building=UNBuilding`](https://skyline-data-api.noshado.ws/skyline/hash?building=UNBuilding) | The hash |
| [`/skyline/hash?building=UNBuilding&showHashImage=true`](https://skyline-data-api.noshado.ws/skyline/hash?building=UNBuilding&showHashImage=true) | The tiny image the hash is read from |
| [`/skyline/filter?building=UNBuilding`](https://skyline-data-api.noshado.ws/skyline/filter?building=UNBuilding) | The building, unfiltered |
| [`/skyline/filter?building=UNBuilding&type=1`](https://skyline-data-api.noshado.ws/skyline/filter?building=UNBuilding&type=1) | The building, filtered (type 1, 2 or 3) |

`datetime` is no longer supported and is ignored. [The home page](https://skyline-data-api.noshado.ws) lists all 28 buildings.

## Where the archived responses come from

- **`UNBuilding` and `EmpireStateBuilding` hashes** are real responses saved on November 12, 2022 (`archive/saved-responses.json`). Their hash images are read back from those hashes.
- **Everything else** was made in December 2026 by running the original filter code on one saved camera frame from May 21, 2022, 9:22 PM (`archive/2022-05-21-21-22.jpg`). The camera moved slightly between then and November, so the crops are shifted to match. `archive/build.js` does all of this.

## What is in here

- `public/` is what the server runs: one PHP file and the saved images. There is no Node process.
- `server.js`, `routes/`, `processing.js` and `initialize.js` are the original live API, kept for reference. They cannot run without the camera. (`index.js` and `routes.js` are an earlier version.)
- `timelapses/create-timelapse.sh` made timelapses from the live API.

It used to be at `https://noshado.ws:3085`, which no longer works.
