<?php

declare(strict_types=1);

namespace SmartShop\Core;

final class Router
{
    /** @var array<string, array<string, callable|string>> */
    private array $routes = [];

    public function get(string $path, callable|string $handler): void
    {
        $this->routes['GET'][$this->normalizePath($path)] = $handler;
    }

    public function post(string $path, callable|string $handler): void
    {
        $this->routes['POST'][$this->normalizePath($path)] = $handler;
    }

    public function dispatch(string $method, string $uri): void
    {
        $path = $this->normalizePath(parse_url($uri, PHP_URL_PATH) ?: '/');
        $handler = $this->routes[strtoupper($method)][$path] ?? null;

        if ($handler === null) {
            http_response_code(404);
            echo 'Not Found';
            return;
        }

        if (is_string($handler)) {
            [$controllerClass, $methodName] = explode('@', $handler, 2);
            $controller = new $controllerClass();
            $controller->{$methodName}();
            return;
        }

        $handler();
    }

    private function normalizePath(string $path): string
    {
        $path = '/' . trim($path, '/');
        return $path === '/' ? '/' : rtrim($path, '/');
    }
}
