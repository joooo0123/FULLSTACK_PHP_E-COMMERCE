<?php
require_once __DIR__ . '/session.php';
require_login();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LARK — Shop</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body data-page="shop">
  <header id="site-header" class="header"></header>
  <main id="main" class="container">
    <div class="page-intro">
      <p class="eyebrow">The shop</p>
      <h1 id="shop-title">All goods</h1>
      <p>Browse the collection nine pieces at a time. Filter by department or sort by price.</p>
    </div>
    <div class="shop-layout">
      <nav id="filters" class="filters" aria-label="Categories"></nav>
      <div>
        <div class="toolbar" id="toolbar"></div>
        <div class="product-grid three" id="product-grid"></div>
        <nav class="pagination" id="pagination" aria-label="Product pages"></nav>
      </div>
    </div>
  </main>
  <footer id="site-footer" class="footer"></footer>
  <div id="toast" class="toast" role="status"></div>
  <script src="js/data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
