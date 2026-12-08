<?php
require_once __DIR__ . '/session.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');
    $confirm = (string) ($_POST['confirm'] ?? '');
    $errors = [];

    if ($name === '') {
        $errors[] = 'Name is required.';
    } elseif (strip_tags($name) !== $name) {
        $errors[] = 'HTML tags are not allowed in the name.';
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    } elseif (session_user_by_email($email)) {
        $errors[] = 'An account with that email already exists.';
    }

    if (strlen($password) < 6) {
        $errors[] = 'Password must be at least 6 characters.';
    }

    if (preg_match('/\s/', $password)) {
        $errors[] = 'Password must not contain spaces or other whitespace.';
    }

    if (!preg_match('/[a-z]/', $password)) {
        $errors[] = 'Password must include a lowercase letter.';
    }

    if (!preg_match('/[A-Z]/', $password)) {
        $errors[] = 'Password must include an uppercase letter.';
    }

    if (!preg_match('/[0-9]/', $password)) {
        $errors[] = 'Password must include a number.';
    }

    if (!preg_match('/[^A-Za-z0-9\s]/', $password)) {
        $errors[] = 'Password must include a symbol.';
    }

    if ($password !== $confirm) {
        $errors[] = 'Passwords do not match.';
    }

    if ($errors) {
        $_SESSION['register_errors'] = $errors;
        $_SESSION['register_old'] = ['name' => $name, 'email' => $email];
    } else {
        require_once __DIR__ . '/db.php';
        try {
            $statement = $pdo->prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
            $statement->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
            $_SESSION['register_success'] = 'Account created. Sign in to continue.';
            unset($_SESSION['register_errors'], $_SESSION['register_old']);
        } catch (PDOException $databaseError) {
            $code = (string) $databaseError->errorInfo[1];
            if ($code === '1062') {
                $errors[] = 'An account with that email already exists.';
            } else {
                error_log($databaseError->getMessage());
                $errors[] = 'Unable to create the account. Please try again.';
            }
            $_SESSION['register_errors'] = $errors;
            $_SESSION['register_old'] = ['name' => $name, 'email' => $email];
        }
    }

    header('Location: register.php');
    exit;
}

$errors = $_SESSION['register_errors'] ?? [];
$old = $_SESSION['register_old'] ?? [];
$success = $_SESSION['register_success'] ?? '';
unset($_SESSION['register_errors'], $_SESSION['register_old'], $_SESSION['register_success']);

function escapeHtml($value)
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — Create account</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="register">
  <header id="site-header" class="header"></header>
  <main id="main" class="auth-wrap">
    <section class="auth-side">
      <a class="logo" href="index.php" style="color:#f6f1e7"><span class="mark"><span></span></span>LARK</a>
      <div>
        <h1>An account for the pieces you keep.</h1>
        <p style="margin-top:12px;max-width:30ch;color:rgba(246,241,231,.75)">Your details are validated on the server.</p>
      </div>
      <p class="fine" style="color:rgba(246,241,231,.6)">Already registered? <a href="login.php" style="color:#fff">Sign in</a></p>
    </section>
    <section class="auth-main">
      <form class="auth-card" id="register-form" method="post" action="register.php">
        <h2>Create account</h2>
        <div class="stack">
          <div class="field"><label for="name">Name</label><input id="name" name="name" required autocomplete="name" value="<?= escapeHtml($old['name'] ?? '') ?>" /></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email" value="<?= escapeHtml($old['email'] ?? '') ?>" /></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="6" autocomplete="new-password" /><p class="fine">At least 6 characters, with uppercase and lowercase letters, a number, and a symbol. No spaces.</p></div>
          <div class="field"><label for="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" required autocomplete="new-password" /></div>
          <?php if ($errors): ?>
            <p class="form-error" id="form-error" role="alert"><?= escapeHtml(implode(' ', $errors)) ?></p>
          <?php elseif ($success): ?>
            <p class="fine" id="form-success" role="status"><?= escapeHtml($success) ?></p>
          <?php endif; ?>
          <button class="btn full" type="submit">Create account</button>
          <p class="fine">Already have one? <a href="login.php"><strong>Sign in</strong></a></p>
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
