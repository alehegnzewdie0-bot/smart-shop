<?php

declare(strict_types=1);

use SmartShop\Core\Router;

$root = dirname(__DIR__);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}
require $root . '/app/Helpers/security.php';
$vendorAutoload = $root . '/vendor/autoload.php';

if (is_file($vendorAutoload)) {
    require $vendorAutoload;
} else {
    spl_autoload_register(static function (string $class) use ($root): void {
        $prefix = 'SmartShop\\';
        if (!str_starts_with($class, $prefix)) {
            return;
        }

        $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
        $file = $root . '/app/' . $relative . '.php';
        if (is_file($file)) {
            require $file;
        }
    });
}

$router = new Router();
require $root . '/routes/web.php';
$router->dispatch($_SERVER['REQUEST_METHOD'] ?? 'GET', $_SERVER['REQUEST_URI'] ?? '/');
