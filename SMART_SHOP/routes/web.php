<?php

declare(strict_types=1);

use SmartShop\Controllers\DashboardController;
use SmartShop\Controllers\AuthController;
use SmartShop\Core\Router;

/** @var Router $router */
$router->get('/', DashboardController::class . '@index');
$router->get('/login', AuthController::class . '@loginForm');
$router->post('/login', AuthController::class . '@login');
$router->get('/register', AuthController::class . '@registerForm');
$router->post('/register', AuthController::class . '@register');
$router->post('/logout', AuthController::class . '@logout');
