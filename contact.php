<?php
require_once __DIR__ . '/session.php';
require_login();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — Contact</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="contact">
  <header id="site-header" class="header"></header>
  <main id="main" class="container">
    <div class="page-intro">
      <p class="eyebrow">Contact</p>
      <h1>Write to the studio.</h1>
      <p>Questions about a piece, an order, or a trade account. Messages are saved securely in the studio account.</p>
    </div>
    <div class="contact-grid">
      <form class="panel" id="contact-form" style="padding:22px">
        <div class="stack">
          <div class="field"><label for="name">Name</label><input id="name" name="name" required /></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required /></div>
          <div class="field"><label for="topic">Topic</label>
            <select id="topic">
              <option>Order question</option>
              <option>Product question</option>
              <option>Trade</option>
              <option>Something else</option>
            </select>
          </div>
          <div class="field"><label for="message">Message</label><textarea id="message" name="message" required></textarea></div>
          <p class="form-error" id="form-error" role="alert"></p>
          <button class="btn" type="submit" style="justify-self:start">Send message</button>
        </div>
      </form>
      <aside>
        <div class="panel" style="padding:22px;margin-bottom:14px">
          <h2>Studio</h2>
          <p class="fine" style="margin-top:8px">418 Clement Street<br />San Francisco, CA 94118</p>
          <p style="margin-top:12px"><a href="mailto:studio@lark.shop">studio@lark.shop</a></p>
          <p class="fine" style="margin-top:8px">Tuesday–Saturday, 11–6</p>
        </div>
        <div class="panel" style="padding:22px">
          <h2>Account</h2>
          <p class="fine" style="margin-top:8px">Follow orders, saved pieces, and delivery details from your dashboard.</p>
          <a class="btn-ghost" href="dashboard.php" style="margin-top:14px">Open dashboard</a>
        </div>
      </aside>
    </div>
  </main>
  <footer id="site-footer" class="footer"></footer>
  <div id="toast" class="toast" role="status"></div>
  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
