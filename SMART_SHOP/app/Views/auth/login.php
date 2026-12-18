<?php ob_start(); ?>
<main>
    <h1>Sign in</h1>
    <?php if (!empty($error)): ?>
        <p role="alert"><?= htmlspecialchars((string) $error) ?></p>
    <?php endif; ?>
    <form method="post" action="/login">
        <input type="hidden" name="_token" value="<?= htmlspecialchars(csrf_token()) ?>">
        <label>Email <input type="email" name="email" required></label>
        <label>Password <input type="password" name="password" required></label>
        <button type="submit">Sign in</button>
    </form>
    <a href="/register">Create account</a>
</main>
<?php
$content = ob_get_clean();
require dirname(__DIR__) . '/layouts/main.php';
