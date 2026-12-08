<?php
require_once __DIR__ . '/session.php';
require_login();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — About</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="about">
  <header id="site-header" class="header"></header>
  <main id="main" class="container">
    <div class="page-intro">
      <p class="eyebrow">About</p>
      <h1>A small shop with a long view.</h1>
    </div>
    <div class="about-grid">
      <div class="prose">
        <p>Lark started as a buying notebook: chairs we wanted to live with, bowls that poured cleanly, lamps that did not shout. The shop still works that way. We add a piece when it earns a place, and we leave it alone when it does not.</p>
        <p>Everything in the current edit is imagined for daily use. Finishes are oil, linen, brass, and glaze — materials that show a little of the life around them.</p>
        <p>Accounts, carts, wishlists, profiles, and orders are stored in the website database. Checkout prepares an order record for the signed-in account.</p>
        <div class="value-grid">
          <article class="value"><h3>01</h3><p>Small runs. When a glaze or a timber lot ends, the piece leaves the shop.</p></article>
          <article class="value"><h3>02</h3><p>Repair over replace. Frames knock down, shades can be re-covered.</p></article>
          <article class="value"><h3>03</h3><p>Plain pricing. Shipping is free after $150, and tax is shown before you pay.</p></article>
        </div>
      </div>
      <aside class="story-card">
        <p class="eyebrow">Since 2019</p>
        <strong>Twelve makers. One edit at a time.</strong>
      </aside>
    </div>
  </main>
  <footer id="site-footer" class="footer"></footer>
  <div id="toast" class="toast" role="status"></div>
  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
