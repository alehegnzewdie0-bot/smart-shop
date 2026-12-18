<?php

declare(strict_types=1);

namespace SmartShop\Controllers;

use SmartShop\Core\Controller;

final class DashboardController extends Controller
{
    public function index(): void
    {
        $this->render('dashboard.index', ['title' => 'SMART_SHOP Dashboard']);
    }
}
