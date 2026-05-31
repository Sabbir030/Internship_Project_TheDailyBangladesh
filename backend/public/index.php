<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/db.php';
require_once __DIR__ . '/../src/http.php';
require_once __DIR__ . '/../src/repository.php';

cors_headers();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/api#', '', $requestUri);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($path === '/health' && $method === 'GET') {
        send_json(200, ['ok' => true]);
    }

    if ($path === '/bootstrap' && $method === 'GET') {
        $payload = fetch_bootstrap_data(db());
        send_json(200, ['data' => $payload]);
    }

    if ($path === '/login' && $method === 'POST') {
        $body = read_json_body();
        $username = trim((string) ($body['username'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        if ($username === '' || $password === '') {
            send_json(422, ['error' => 'Username and password are required']);
        }

        $stmt = db()->prepare('SELECT * FROM users WHERE username = :username AND password = :password LIMIT 1');
        $stmt->execute([
            ':username' => $username,
            ':password' => $password,
        ]);
        $user = $stmt->fetch();

        if (!$user) {
            send_json(401, ['error' => 'Invalid credentials']);
        }

        if (($user['status'] ?? 'active') === 'suspended') {
            send_json(403, ['error' => 'User suspended']);
        }

        send_json(200, ['data' => $user]);
    }

    if ($path === '/sync' && $method === 'POST') {
        $body = read_json_body();
        sync_all_data(db(), $body);
        send_json(200, ['ok' => true]);
    }

    send_json(404, ['error' => 'Route not found']);
} catch (Throwable $e) {
    send_json(500, [
        'error' => 'Internal server error',
        'message' => $e->getMessage(),
    ]);
}

