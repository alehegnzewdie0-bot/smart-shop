<?php

declare(strict_types=1);

namespace SmartShop\Middleware;

final class AuthMiddleware
{
    public static function requireAuthenticated(): void
    {
        if (!isset($_SESSION['user'])) {
            header('Location: /login');
            exit;
        }
    }

    public static function requireRoles(array $roles): void
    {
        self::requireAuthenticated();
        if (!in_array($_SESSION['user']['role'] ?? null, $roles, true)) {
            http_response_code(403);
            echo 'Forbidden';
            exit;
        }
    }
}
