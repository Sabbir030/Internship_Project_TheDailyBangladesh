<?php

declare(strict_types=1);

require_once __DIR__ . '/env.php';

load_env_file(__DIR__ . '/../.env');

function app_config(): array
{
    return [
        'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
        'db_port' => (int) (getenv('DB_PORT') ?: 3306),
        'db_name' => getenv('DB_NAME') ?: 'thedailybangladesh',
        'db_user' => getenv('DB_USER') ?: 'root',
        'db_pass' => getenv('DB_PASS') ?: '',
    ];
}
