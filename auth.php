<?php
require_once __DIR__ . '/session.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');

function auth_response($status, $payload)
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    auth_response(200, ['user' => session_user()]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    auth_response(405, ['error' => 'Method not allowed.']);
}

$action = (string) ($_POST['action'] ?? '');

if ($action === 'login') {
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');
    $user = session_user_by_email($email);

    if (!$user || !password_verify($password, $user['password'])) {
        auth_response(401, ['error' => 'Email or password is incorrect.']);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    auth_response(200, ['user' => session_user()]);
}

if ($action === 'profile') {
    $currentUser = session_user();
    if (!$currentUser) {
        auth_response(401, ['error' => 'Please sign in again.']);
    }

    $name = trim((string) ($_POST['name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        auth_response(422, ['error' => 'Enter a name and a valid email address.']);
    }

    $existing = session_user_by_email($email);
    if ($existing && $existing['id'] !== $currentUser['id']) {
        auth_response(409, ['error' => 'That email is already in use.']);
    }

    try {
        $statement = $pdo->prepare('UPDATE users SET name = ?, email = ? WHERE id = ?');
        $statement->execute([$name, $email, $currentUser['id']]);
    } catch (PDOException $databaseError) {
        $code = (string) ($databaseError->errorInfo[1] ?? '');
        if ($code === '1062') {
            auth_response(409, ['error' => 'That email is already in use.']);
        }
        error_log($databaseError->getMessage());
        auth_response(500, ['error' => 'Unable to update the profile.']);
    }

    auth_response(200, ['user' => session_user()]);
}

if ($action === 'logout') {
    unset($_SESSION['user_id']);
    session_regenerate_id(true);
    auth_response(200, ['user' => null]);
}

auth_response(400, ['error' => 'Unknown action.']);
