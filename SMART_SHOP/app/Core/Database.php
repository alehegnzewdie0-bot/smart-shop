<?php

declare(strict_types=1);

namespace SmartShop\Core;

use PDO;
use PDOException;
use RuntimeException;

final class Database
{
    private static ?PDO $connection = null;

    public static function connection(): PDO
    {
        if (self::$connection !== null) {
            return self::$connection;
        }

        $config = require dirname(__DIR__, 2) . '/config/database.php';
        $driver = strtolower((string) $config['driver']);

        try {
            if ($driver === 'sqlite') {
                $path = (string) $config['sqlite_path'];
                $directory = dirname($path);
                if (!is_dir($directory)) {
                    mkdir($directory, 0775, true);
                }

                self::$connection = new PDO('sqlite:' . $path, null, null, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]);
                self::$connection->exec('PRAGMA foreign_keys = ON');
                return self::$connection;
            }

            if ($driver === 'mysql') {
                $dsn = sprintf(
                    'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
                    $config['host'],
                    $config['port'],
                    $config['database']
                );
                self::$connection = new PDO(
                    $dsn,
                    (string) $config['username'],
                    (string) $config['password'],
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false,
                    ]
                );
                return self::$connection;
            }
        } catch (PDOException $exception) {
            throw new RuntimeException(
                'Database connection failed: ' . $exception->getMessage(),
                previous: $exception
            );
        }

        throw new RuntimeException("Unsupported database driver: {$driver}");
    }
}
