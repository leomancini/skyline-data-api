<?php
// Archived version of the Skyline Data API. The camera is offline, so this
// answers the original addresses with saved responses. See README.md.

const NOTE = 'This API is archived. The skyline camera is offline, so responses are saved ones from 2022 and no longer update.';

header('Access-Control-Allow-Origin: *');

function send($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['archived' => true, 'note' => NOTE] + $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    exit;
}

function sendImage($name, $datetime) {
    $file = __DIR__ . "/images/$name.jpg";
    header('Content-Type: image/jpeg');
    header('Content-Length: ' . filesize($file));
    header("X-Archived-Datetime: $datetime");
    readfile($file);
    exit;
}

['frame' => $frame, 'hashes' => $hashes] = json_decode(file_get_contents(__DIR__ . '/hashes.json'), true);
$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '', '/');

if ($path === '') {
    send([
        'endpoints' => [
            '/skyline/hash?building=UNBuilding',
            '/skyline/hash?building=UNBuilding&showHashImage=true',
            '/skyline/filter?building=UNBuilding',
            '/skyline/filter?building=UNBuilding&type=1 (or 2, 3)'
        ],
        'buildings' => array_keys($hashes),
        'source' => 'https://github.com/leomancini/skyline-data-api'
    ]);
}

if ($path !== '/skyline/hash' && $path !== '/skyline/filter') {
    send(['error' => 'Not found'], 404);
}

$building = $_GET['building'] ?? '';

if ($building === '') {
    send(['error' => 'Please add type and building params!']);
}

if (!is_string($building) || !isset($hashes[$building])) {
    send(['error' => 'Unknown building', 'buildings' => array_keys($hashes)], 404);
}

if ($path === '/skyline/filter') {
    $type = $_GET['type'] ?? '';
    sendImage(in_array($type, ['1', '2', '3'], true) ? "$building-$type" : $building, $frame);
}

if (!empty($_GET['showHashImage'])) {
    sendImage("$building-hash", $hashes[$building]['datetime']);
}

send(['building' => $building] + $hashes[$building]);
