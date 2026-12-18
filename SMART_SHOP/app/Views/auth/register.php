<?php ob_start(); ?>
<main>
    <h1>Create account</h1>
    <?php if (!empty($error)): ?>
        <p role="alert"><?= htmlspecialchars((string) $error) ?></p>
    <?php endif; ?>
    <form method="post" action="/register">
        <input type="hidden" name="_token" value="<?= htmlspecialchars(csrf_token()) ?>">
        <label>Name <input type="text" name="name" required></label>
        <label>Email <input type="email" name="email" required></label>
        <label>Password <input type="password" name="password" minlength="8" required></label>
        <button type="submit">Create account</button>
    </form>
    <a href="/login">Sign in</a>
</main>
<?php
$content = ob_get_clean();
require dirname(__DIR__) . '/layouts/main.php';
