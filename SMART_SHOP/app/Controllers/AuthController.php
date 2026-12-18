<?php

declare(strict_types=1);

namespace SmartShop\Controllers;

use SmartShop\Core\Controller;
use SmartShop\Core\Database;
use Throwable;

final class AuthController extends Controller
{
    public function loginForm(): void
    {
        if ($this->isAuthenticated()) {
            header('Location: /');
            exit;
        }

        $this->render('auth.login', [
            'title' => 'Sign in',
            'error' => $_SESSION['auth_error'] ?? null,
        ]);
        unset($_SESSION['auth_error']);
    }

    public function login(): void
    {
        if (!$this->validCsrf()) {
            $this->redirectWithError('/login', 'Invalid or expired form token.');
        }

        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
            $this->redirectWithError('/login', 'Enter a valid email and password.');
        }

        $statement = Database::connection()->prepare(
            'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = :email LIMIT 1'
        );
        $statement->execute(['email' => $email]);
        $user = $statement->fetch();

        if (
            !$user
            || !(bool) $user['is_active']
            || !password_verify($password, (string) $user['password_hash'])
        ) {
            $this->redirectWithError('/login', 'Incorrect email or password.');
        }

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
        ];
        unset($_SESSION['csrf_token'], $_SESSION['auth_error']);
        header('Location: /');
        exit;
    }

    public function registerForm(): void
    {
        if ($this->isAuthenticated()) {
            header('Location: /');
            exit;
        }

        $this->render('auth.register', [
            'title' => 'Create account',
            'error' => $_SESSION['auth_error'] ?? null,
        ]);
        unset($_SESSION['auth_error']);
    }

    public function register(): void
    {
        if (!$this->validCsrf()) {
            $this->redirectWithError('/register', 'Invalid or expired form token.');
        }

        $name = trim((string) ($_POST['name'] ?? ''));
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');

        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
            $this->redirectWithError('/register', 'Use a name, valid email, and password of at least 8 characters.');
        }

        try {
            $statement = Database::connection()->prepare(
                'INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :password_hash, :role)'
            );
            $statement->execute([
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => 'cashier',
            ]);
        } catch (Throwable) {
            $this->redirectWithError('/register', 'An account with that email already exists.');
        }

        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id' => (int) Database::connection()->lastInsertId(),
            'name' => $name,
            'email' => $email,
            'role' => 'cashier',
        ];
        unset($_SESSION['csrf_token'], $_SESSION['auth_error']);
        header('Location: /');
        exit;
    }

    public function logout(): void
    {
        if (!$this->validCsrf()) {
            http_response_code(403);
            echo 'Invalid or expired form token.';
            return;
        }

        session_regenerate_id(true);
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                ['expires' => time() - 42000, 'path' => $params['path'], 'domain' => $params['domain'], 'secure' => $params['secure'], 'httponly' => $params['httponly'], 'samesite' => 'Lax']
            );
        }
        session_destroy();
        header('Location: /login');
        exit;
    }

    private function validCsrf(): bool
    {
        return hash_equals(
            (string) ($_SESSION['csrf_token'] ?? ''),
            (string) ($_POST['_token'] ?? '')
        );
    }

    private function isAuthenticated(): bool
    {
        return isset($_SESSION['user']);
    }

    private function redirectWithError(string $location, string $message): never
    {
        $_SESSION['auth_error'] = $message;
        header('Location: ' . $location);
        exit;
    }
}
