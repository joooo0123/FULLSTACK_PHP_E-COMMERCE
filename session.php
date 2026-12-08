<?php
require_once __DIR__ . '/db.php';

ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_samesite', 'Lax');

if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
    ini_set('session.cookie_secure', '1');
}

session_start();

function session_user()
{
    global $pdo;
    $userId = $_SESSION['user_id'] ?? null;
    if ($userId === null) {
        return null;
    }

    $statement = $pdo->prepare('SELECT id, name, email FROM users WHERE id = ?');
    $statement->execute([(int) $userId]);
    $user = $statement->fetch();
    if ($user) {
        $user['id'] = (int) $user['id'];
        return $user;
    }

    unset($_SESSION['user_id']);
    return null;
}

function session_user_by_email($email)
{
    global $pdo;
    $statement = $pdo->prepare('SELECT id, name, email, password FROM users WHERE email = ?');
    $statement->execute([strtolower(trim((string) $email))]);
    $user = $statement->fetch();
    if ($user) {
        $user['id'] = (int) $user['id'];
    }
    return $user ?: null;
}

function require_login()
{
    header('Cache-Control: no-store, private');

    if (session_user()) {
        return;
    }

    $path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
    $page = basename(is_string($path) ? $path : '');
    $query = (string) ($_SERVER['QUERY_STRING'] ?? '');
    $next = $page . ($query !== '' ? '?' . $query : '');

    header('Location: login.php?next=' . rawurlencode($next));
    exit;
}
