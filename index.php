<?php
require_once __DIR__ . '/session.php';
require_login();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — Objects for everyday living</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="home">
  <header id="site-header" class="header"></header>
  <main id="main">
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">Autumn edit · 2026</p>
          <h1>Objects with a <em>quiet</em> point of view.</h1>
          <p class="lede">Furniture, light, and tableware made to be used every day — and kept for a long time.</p>
          <div class="hero-actions">
            <a class="btn" href="shop.php">Shop the edit</a>
            <a class="btn btn-ghost" href="categories.php">Browse categories</a>
          </div>
        </div>
        <div class="hero-stage" id="hero-stage"></div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-head"><h2>Departments</h2><a href="categories.php">See all</a></div>
        <div class="cat-row" id="cat-row"></div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-head"><h2>New this season</h2><a href="shop.php">Shop all</a></div>
        <div class="product-grid" id="featured"></div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="band">
          <div>
            <p class="eyebrow" style="color:#f3ddb0">The studio</p>
            <h2>Designed in small runs, shipped from the workshop.</h2>
            <p>Lark works with a handful of makers. If a piece is gone, it is gone until the next firing or the next board of oak.</p>
          </div>
          <a class="btn" href="about.php" style="justify-self:start">Read the story</a>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-head"><h2>Worth a second look</h2></div>
        <div class="product-grid" id="also"></div>
      </div>
    </section>
    <section class="section">
      <div class="container quote-grid">
        <blockquote class="quote">
          <p>“The chair looks like it has always been in the room.”</p>
          <span>Mara Ellison, Portland</span>
        </blockquote>
        <blockquote class="quote">
          <p>“I bought the pourer for the kitchen and now there are four.”</p>
          <span>Jonah Adeyemi, Chicago</span>
        </blockquote>
      </div>
    </section>
  </main>
  <footer id="site-footer" class="footer"></footer>
  <div id="toast" class="toast" role="status"></div>
  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
