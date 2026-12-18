<?php

declare(strict_types=1);

namespace SmartShop\Core;

abstract class Controller
{
    protected function render(string $view, array $data = []): void
    {
        extract($data);
        $viewFile = dirname(__DIR__) . '/Views/' . str_replace('.', '/', $view) . '.php';

        if (!is_file($viewFile)) {
            http_response_code(500);
            echo 'View not found';
            return;
        }

        require $viewFile;
    }
}
