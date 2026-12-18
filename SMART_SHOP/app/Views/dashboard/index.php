<?php ob_start(); ?>
<main>
    <h1><?= htmlspecialchars($title) ?></h1>
    <p>The SMART_SHOP MVC foundation is running.</p>
    <?php if (isset($_SESSION['user'])): ?>
        <p>Signed in as <?= htmlspecialchars($_SESSION['user']['name']) ?> (<?= htmlspecialchars($_SESSION['user']['role']) ?>)</p>
        <form method="post" action="/logout">
            <input type="hidden" name="_token" value="<?= htmlspecialchars(csrf_token()) ?>">
            <button type="submit">Log out</button>
        </form>
    <?php else: ?>
        <p><a href="/login">Sign in</a> | <a href="/register">Create account</a></p>
    <?php endif ?>
</main>
<?php
$content = ob_get_clean();
$title ??= 'SMART_SHOP';
require dirname(__DIR__) . '/layouts/main.php';
