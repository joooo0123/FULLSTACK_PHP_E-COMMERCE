<?php
require_once __DIR__ . '/session.php';

$errors = [];
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');

    if ($email === '') {
        $errors[] = 'Email is required.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    }

    if ($password === '') {
        $errors[] = 'Password is required.';
    }

    if (!$errors) {
        $user = session_user_by_email($email);
        if (!$user || !password_verify($password, $user['password'])) {
            $errors[] = 'Email or password is incorrect.';
        } else {
            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];

            $requestedNext = (string) ($_POST['next'] ?? $_GET['next'] ?? 'dashboard.php');
            $next = preg_match('/^[a-z0-9_-]+\.php(?:\?[a-z0-9_%&=.+-]*)?$/i', $requestedNext)
                ? $requestedNext
                : 'dashboard.php';
            header('Location: ' . $next);
            exit;
        }
    }
}

$requestedNext = (string) ($_POST['next'] ?? $_GET['next'] ?? '');

function escapeLoginHtml($value)
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — Sign in</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="login">
  <header id="site-header" class="header"></header>
  <main id="main" class="auth-wrap">
    <section class="auth-side">
      <a class="logo" href="index.php" style="color:#f6f1e7"><span class="mark"><span></span></span>LARK</a>
      <div>
        <h1>Welcome back to the edit.</h1>
        <p style="margin-top:12px;max-width:28ch;color:rgba(246,241,231,.75)">Orders, saved pieces, and your address live with your account.</p>
      </div>
      <p class="fine" style="color:rgba(246,241,231,.6)">New here? <a href="register.php" style="color:#fff">Create an account</a></p>
    </section>
    <section class="auth-main">
      <form class="auth-card" id="login-form" method="post" action="login.php" novalidate>
        <h2>Sign in</h2>
        <p class="fine">Sign in with the account you created.</p>
        <div class="stack">
          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" type="email" required autocomplete="username" value="<?= escapeLoginHtml($email) ?>" />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input id="password" name="password" type="password" required autocomplete="current-password" />
          </div>
          <input type="hidden" name="next" value="<?= escapeLoginHtml($requestedNext) ?>" />
          <?php if ($errors): ?>
            <p class="form-error" id="form-error" role="alert"><?= escapeLoginHtml(implode(' ', $errors)) ?></p>
          <?php else: ?>
            <p class="form-error" id="form-error"></p>
          <?php endif; ?>
          <button class="btn full" type="submit">Sign in</button>
          <p class="fine">No account yet? <a href="register.php"><strong>Register</strong></a></p>
        </div>
      </form>
    </section>
  </main>
  <footer id="site-footer" class="footer"></footer>
  <div id="toast" class="toast" role="status"></div>
  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
