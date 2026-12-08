const KEYS = {
  cart: "lark_cart",
  wish: "lark_wish",
  orders: "lark_orders",
  profiles: "lark_profiles",
};

let authUser = null;
let PRODUCT_PAGINATION = null;
let DASHBOARD_PRODUCTS = [];
let DASHBOARD_PAGINATION = null;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seed() {
  write(KEYS.cart, []);
  write(KEYS.wish, []);
  write(KEYS.orders, []);
  write(KEYS.profiles, {});
}

function cart() { return read(KEYS.cart, []); }
function wishlist() { return read(KEYS.wish, []); }
function currentUser() { return authUser; }

async function postAuth(action, values) {
  const body = new URLSearchParams({ action, ...values });
  const response = await fetch("auth.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    credentials: "same-origin",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Authentication request failed.");
  return result;
}

async function postApi(action, values = {}) {
  const body = new URLSearchParams({ action, ...values });
  const response = await fetch("api.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    credentials: "same-origin",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed.");
  return result;
}

async function syncDatabaseState() {
  const response = await fetch("api.php?action=bootstrap", {
    credentials: "same-origin",
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Unable to load account data.");
  if (result.user) {
    authUser = result.user;
  }
  if (result.state) {
    write(KEYS.cart, result.state.cart || []);
    write(KEYS.wish, result.state.wishlist || []);
    write(KEYS.orders, result.state.orders || []);
    const profiles = read(KEYS.profiles, {});
    profiles[result.user?.id] = result.state.profile || { phone: "", address: "", city: "", region: "", zip: "" };
    write(KEYS.profiles, profiles);
  }
  return result;
}

async function loadProducts() {
  const search = new URLSearchParams(location.search);
  const isShopPage = document.body.dataset.page === "shop";
  if (isShopPage && !search.has("page")) search.set("page", "1");
  const url = isShopPage ? `products.php?${search.toString()}` : "products.php";
  const response = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Unable to load the product catalog.");
  }
  if (!response.ok) throw new Error(result.error || "Unable to load the product catalog.");
  if (!Array.isArray(result.products)) throw new Error("Product data is invalid.");
  PRODUCTS.splice(0, PRODUCTS.length, ...result.products);
  PRODUCT_PAGINATION = result.pagination || null;
}

async function loadShopPage(url, updateHistory = true) {
  const target = new URL(url, location.href);
  const search = new URLSearchParams(target.search);
  if (!search.has("page")) search.set("page", "1");
  const response = await fetch(`products.php?${search.toString()}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Unable to load products from the database.");
  }
  if (!response.ok) throw new Error(result.error || "Unable to load products from the database.");
  if (!Array.isArray(result.products) || !result.pagination) {
    throw new Error("Product page data is invalid.");
  }
  PRODUCTS.splice(0, PRODUCTS.length, ...result.products);
  PRODUCT_PAGINATION = result.pagination;
  if (updateHistory) history.pushState({}, "", target.href);
  pageShop();
}

async function loadDashboardProducts(url, updateHistory = true) {
  const target = new URL(url, location.href);
  const search = new URLSearchParams(target.search);
  if (!search.has("page")) search.set("page", "1");
  const response = await fetch(`products.php?${search.toString()}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Unable to load dashboard products from the database.");
  }
  if (!response.ok) throw new Error(result.error || "Unable to load dashboard products.");
  if (!Array.isArray(result.products) || !result.pagination) {
    throw new Error("Dashboard product page data is invalid.");
  }
  DASHBOARD_PRODUCTS.splice(0, DASHBOARD_PRODUCTS.length, ...result.products);
  DASHBOARD_PAGINATION = result.pagination;
  if (updateHistory) history.pushState({}, "", target.href);
}
function ordersFor(userId) {
  return read(KEYS.orders, []).filter((order) => order.userId === userId);
}
function profileFor(userId) {
  return read(KEYS.profiles, {})[userId] || { phone: "", address: "", city: "", region: "", zip: "" };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function money(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso + "T00:00:00"));
}

function formatDateTime(iso) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso.replace(" ", "T")));
}

function params() { return new URLSearchParams(location.search); }

function cartCount() { return cart().reduce((sum, item) => sum + item.qty, 0); }

function cartDetailed() {
  return cart()
    .map((item) => ({ ...item, product: productById(item.id) }))
    .filter((item) => item.product);
}

function cartSubtotal() {
  return cartDetailed().reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

function totals() {
  const sub = cartSubtotal();
  const ship = sub === 0 || sub >= 150 ? 0 : 18;
  const tax = Math.round(sub * 0.08);
  return { sub, ship, tax, total: sub + ship + tax };
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function requireUser() {
  if (currentUser()) return true;
  const next = encodeURIComponent(location.pathname.split("/").pop() + location.search);
  location.href = `login.php?next=${next}`;
  return false;
}

async function addToCart(id, qty = 1) {
  const items = cart();
  const found = items.find((item) => item.id === id);
  if (found) found.qty = Math.min(9, found.qty + qty);
  else items.push({ id, qty: Math.min(9, qty) });
  write(KEYS.cart, items);
  updateCounts();
  try {
    await postApi("cart_add", { id, qty });
    await syncDatabaseState();
  } catch (error) {
    showToast(error.message);
    await syncDatabaseState().catch(() => {});
  }
}

async function setQty(id, qty) {
  const items = cart()
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0);
  write(KEYS.cart, items);
  updateCounts();
  try {
    await postApi("cart_set", { id, qty });
    await syncDatabaseState();
  } catch (error) {
    showToast(error.message);
    await syncDatabaseState().catch(() => {});
  }
}

async function toggleWish(id) {
  const items = wishlist();
  const next = items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
  write(KEYS.wish, next);
  updateCounts();
  try {
    await postApi("wishlist_toggle", { id });
    await syncDatabaseState();
  } catch (error) {
    showToast(error.message);
    await syncDatabaseState().catch(() => {});
  }
  return next.includes(id);
}

function toneFor(product) {
  return categoryBySlug(product.cat) || { tone: "#eee", ink: "#1c1915", name: product.cat };
}

function icon(shape) {
  const paths = {
    chair: '<path d="M8 14h20l-2 10H10L8 14z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 14V8h14v6M12 24v4M24 24v4" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    fold: '<path d="M8 12h20v14H8z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 18h20M14 12c2 3 2 3 2 6M22 12c-2 3-2 3-2 6" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    vessel: '<path d="M13 8h10l2 6c1 6-2 14-7 14s-8-8-7-14l2-6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 8c1-3 7-3 8 0" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    lamp: '<path d="M12 28h12M18 28V14" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M10 14h16L22 6H14L10 14z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    table: '<path d="M7 12h22M10 12l2 16M26 12l-2 16M12 20h12" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    bag: '<path d="M10 14h16l-1.5 14h-13L10 14z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 14v-3a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    tray: '<rect x="7" y="12" width="22" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 12V9h14v3" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    bench: '<path d="M6 16h24M8 16v8M28 16v8M10 16V11h16v5" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    globe: '<circle cx="18" cy="15" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M18 7v16M10 15h16M18 23v6M14 29h8" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  };
  return `<svg viewBox="0 0 36 36" aria-hidden="true">${paths[shape] || paths.tray}</svg>`;
}

function productCard(product) {
  const tone = toneFor(product);
  const wished = wishlist().includes(product.id);
  return `
    <article class="pcard">
      <a class="pcard-media" href="product.php?id=${product.id}" style="background:${tone.tone};color:${tone.ink}">
        ${product.badge ? `<span class="badge">${escapeHtml(product.badge)}</span>` : ""}
        ${product.image ? `<img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">` : icon(product.shape)}
        <button class="wish ${wished ? "on" : ""}" data-action="wish" data-id="${product.id}" aria-label="Save ${escapeHtml(product.name)}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${wished ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/></svg>
        </button>
      </a>
      <div class="pcard-body">
        <div>
          <p class="pcard-cat">${escapeHtml(tone.name)}</p>
          <h3><a href="product.php?id=${product.id}">${escapeHtml(product.name)}</a></h3>
        </div>
        <div class="pcard-row">
          <span class="price">${money(product.price)}</span>
          <button class="btn-small" data-action="add-cart" data-id="${product.id}">Add</button>
        </div>
      </div>
    </article>`;
}

function updateCounts() {
  const cartBadge = document.querySelector("[data-count='cart']");
  const wishBadge = document.querySelector("[data-count='wish']");
  const cartTotalCount = cartCount();
  const wishTotal = wishlist().length;
  if (cartBadge) {
    cartBadge.textContent = cartTotalCount;
    cartBadge.hidden = cartTotalCount === 0;
  }
  if (wishBadge) {
    wishBadge.textContent = wishTotal;
    wishBadge.hidden = wishTotal === 0;
  }
}

function renderChrome() {
  const page = document.body.dataset.page;
  const user = currentUser();
  const accountHref = user ? "dashboard.php" : "login.php";
  const links = [
    ["shop", "shop.php", "Shop"],
    ["categories", "categories.php", "Categories"],
    ["about", "about.php", "About"],
    ["contact", "contact.php", "Contact"],
  ];
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  if (header) {
    header.innerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <div class="announce">Complimentary shipping on orders over $150</div>
      <div class="container header-bar">
        <div class="brand">
          <button class="nav-toggle" data-action="menu" aria-label="Open menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
          <a class="logo" href="index.php"><span class="mark"><span></span></span>LARK</a>
        </div>
        <nav class="nav" id="site-nav">
          ${links.map(([id, href, label]) => `<a class="${page === id ? "active" : ""}" href="${href}">${label}</a>`).join("")}
        </nav>
        <div class="tools">
          <form class="search" action="shop.php" method="get">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            <input name="q" placeholder="Search goods" value="${escapeHtml(params().get("q") || "")}" />
          </form>
          <a class="icon-btn" href="wishlist.php" aria-label="Wishlist">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/></svg>
            <span class="count" data-count="wish"></span>
          </a>
          <a class="icon-btn" href="cart.php" aria-label="Cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7h15l-1.5 9h-12z"/><path d="M6 7L5 4H2"/><circle cx="9" cy="20" r="1.2" fill="currentColor"/><circle cx="18" cy="20" r="1.2" fill="currentColor"/></svg>
            <span class="count" data-count="cart"></span>
          </a>
          <a class="icon-btn" href="${accountHref}" aria-label="Account">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><path d="M5 19c1.4-3 3.8-4.5 7-4.5S17.6 16 19 19"/></svg>
          </a>
        </div>
      </div>`;
  }
  if (footer) {
    footer.innerHTML = `
      <div class="container footer-grid">
        <div>
          <a class="logo" href="index.php"><span class="mark"><span></span></span>LARK</a>
          <p>Everyday objects, edited slowly. Furniture, light, textiles, and goods for the table.</p>
        </div>
        <div>
          <h3>Shop</h3>
          <a href="shop.php">All goods</a>
          <a href="categories.php">Categories</a>
          <a href="cart.php">Cart</a>
        </div>
        <div>
          <h3>Account</h3>
          <a href="${accountHref}">${user ? "Dashboard" : "Sign in"}</a>
          <a href="orders.php">Orders</a>
          <a href="wishlist.php">Wishlist</a>
        </div>
        <div>
          <h3>Studio</h3>
          <a href="about.php">About</a>
          <a href="contact.php">Contact</a>
          <a href="register.php">Create account</a>
        </div>
      </div>
      <div class="container legal">© 2026 Lark Studio. Secure account and order management.</div>`;
  }
  updateCounts();
}

function accountNav(active) {
  const user = currentUser();
  if (!user) return "";
  const items = [
    ["dashboard", "dashboard.php", "Overview"],
    ["orders", "orders.php", "Orders"],
    ["wishlist", "wishlist.php", "Wishlist"],
    ["profile", "profile.php", "Profile"],
  ];
  return `
    <aside class="sidecard">
      <div class="who"><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span></div>
      ${items.map(([id, href, label]) => `<a class="${active === id ? "on" : ""}" href="${href}">${label}</a>`).join("")}
      <button class="navlink" data-action="logout">Sign out</button>
    </aside>`;
}

function summaryHtml(buttonLabel, buttonHref) {
  const bill = totals();
  return `
    <aside class="panel summary">
      <h2>Summary</h2>
      <div class="row-between"><span>Subtotal</span><span>${money(bill.sub)}</span></div>
      <div class="row-between"><span>Shipping</span><span>${bill.ship === 0 ? "Free" : money(bill.ship)}</span></div>
      <div class="row-between"><span>Estimated tax</span><span>${money(bill.tax)}</span></div>
      <div class="row-between total"><span>Total</span><span>${money(bill.total)}</span></div>
      <p class="fine" style="margin:10px 0 16px">Free shipping begins at $150. Tax shown is an estimate.</p>
      ${buttonHref ? `<a class="btn full" href="${buttonHref}">${buttonLabel}</a>` : `<button class="btn full" type="submit">${buttonLabel}</button>`}
    </aside>`;
}

function lineHtml(item) {
  const tone = toneFor(item.product);
  return `
    <div class="line">
      <a class="thumb" href="product.php?id=${item.product.id}" style="background:${tone.tone};color:${tone.ink}">${item.product.image ? `<img src="${escapeHtml(item.product.image)}" alt="${escapeHtml(item.product.name)}" loading="lazy">` : icon(item.product.shape)}</a>
      <div>
        <strong>${escapeHtml(item.product.name)}</strong>
        <div class="fine">${money(item.product.price)}</div>
        <div class="qty" style="margin-top:8px">
          <button data-action="qty" data-id="${item.product.id}" data-qty="${item.qty - 1}" aria-label="Decrease">−</button>
          <input value="${item.qty}" aria-label="Quantity" readonly />
          <button data-action="qty" data-id="${item.product.id}" data-qty="${item.qty + 1}" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="line-end" style="text-align:right">
        <strong>${money(item.product.price * item.qty)}</strong>
        <div><button class="linkish" data-action="qty" data-id="${item.product.id}" data-qty="0">Remove</button></div>
      </div>
    </div>`;
}

function pageHome() {
  const stage = document.getElementById("hero-stage");
  const featured = document.getElementById("featured");
  const cats = document.getElementById("cat-row");
  const picks = [PRODUCTS[0], PRODUCTS[3], PRODUCTS[2]];
  if (stage) {
    stage.innerHTML = picks.map((product, index) => {
      const tone = toneFor(product);
      return `<a class="hero-card ${index === 0 ? "tall" : ""}" href="product.php?id=${product.id}" style="background:${tone.tone};color:${tone.ink}">
        ${product.image ? `<img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">` : icon(product.shape)}
        <div><span>${escapeHtml(tone.name)}</span><strong>${escapeHtml(product.name)}</strong></div>
      </a>`;
    }).join("");
  }
  if (cats) {
    cats.innerHTML = CATEGORIES.map((category) => `
      <a class="cat-card" href="shop.php?cat=${category.slug}" style="background:${category.tone};color:${category.ink}">
        <h3>${category.name}</h3>
        <p>${category.blurb}</p>
      </a>`).join("");
  }
  if (featured) featured.innerHTML = PRODUCTS.slice(0, 4).map(productCard).join("");
  const also = document.getElementById("also");
  if (also) also.innerHTML = PRODUCTS.slice(4, 8).map(productCard).join("");
}

function pageShop() {
  const query = (params().get("q") || "").trim().toLowerCase();
  const cat = params().get("cat") || "all";
  const sort = params().get("sort") || "featured";
  const paginationData = PRODUCT_PAGINATION || { page: 1, pageSize: 9, total: PRODUCTS.length, pageCount: 1 };
  const page = paginationData.page;
  const pageSize = paginationData.pageSize;
  const pageCount = paginationData.pageCount;
  const total = paginationData.total;
  const filters = document.getElementById("filters");
  const grid = document.getElementById("product-grid");
  const toolbar = document.getElementById("toolbar");
  const pagination = document.getElementById("pagination");
  const title = document.getElementById("shop-title");
  const category = categoryBySlug(cat);
  if (title) {
    title.textContent = query ? `Results for “${query}”` : category ? category.name : "All goods";
  }
  if (filters) {
    const options = [{ slug: "all", name: "All goods" }, ...CATEGORIES];
    filters.innerHTML = options.map((option) => {
      const search = new URLSearchParams();
      if (option.slug !== "all") search.set("cat", option.slug);
      if (query) search.set("q", query);
      if (sort !== "featured") search.set("sort", sort);
      const href = `shop.php${search.toString() ? `?${search}` : ""}`;
      const on = (option.slug === "all" && cat === "all") || option.slug === cat;
      return `<a class="${on ? "on" : ""}" href="${href}">${option.name}</a>`;
    }).join("");
  }
  if (toolbar) {
    toolbar.innerHTML = `
      <p class="fine">Showing ${total ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, total)} of ${total} pieces</p>
      <select id="sort" aria-label="Sort">
        ${[["featured", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name"]].map(([value, label]) => `<option value="${value}" ${value === sort ? "selected" : ""}>${label}</option>`).join("")}
      </select>`;
    document.getElementById("sort").addEventListener("change", (event) => {
      const search = params();
      if (event.target.value === "featured") search.delete("sort");
      else search.set("sort", event.target.value);
      search.delete("page");
      location.search = search.toString();
    });
  }
  if (grid) {
    grid.innerHTML = PRODUCTS.length
      ? PRODUCTS.map(productCard).join("")
      : `<div class="empty" style="grid-column:1/-1"><h2>Nothing in that search.</h2><p>Try another word, or browse the full shop.</p><a class="btn" href="shop.php">Clear filters</a></div>`;
  }
  if (pagination) {
    const pageUrl = (targetPage) => {
      const search = params();
      search.set("page", String(targetPage));
      return `shop.php?${search.toString()}`;
    };
    pagination.hidden = pageCount <= 1;
    pagination.innerHTML = pageCount > 1
      ? `<a class="page-arrow ${page === 1 ? "disabled" : ""}" href="${pageUrl(Math.max(1, page - 1))}" aria-label="Previous products" ${page === 1 ? 'aria-disabled="true" tabindex="-1"' : ""}>←</a>
        <span class="fine">Page ${page} of ${pageCount}</span>
        <a class="page-arrow ${page === pageCount ? "disabled" : ""}" href="${pageUrl(Math.min(pageCount, page + 1))}" aria-label="Next products" ${page === pageCount ? 'aria-disabled="true" tabindex="-1"' : ""}>→</a>`
      : "";
  }
}

function pageCategories() {
  const mount = document.getElementById("category-grid");
  if (!mount) return;
  mount.innerHTML = CATEGORIES.map((category) => {
    const count = PRODUCTS.filter((product) => product.cat === category.slug).length;
    return `<a class="cat-card" href="shop.php?cat=${category.slug}" style="background:${category.tone};color:${category.ink};min-height:220px">
      <p>${count} pieces</p>
      <div><h3>${category.name}</h3><p>${category.blurb}</p></div>
    </a>`;
  }).join("");
}

function pageProduct() {
  const product = productById(params().get("id")) || PRODUCTS[0];
  const tone = toneFor(product);
  const mount = document.getElementById("product-view");
  if (!mount) return;
  const wished = wishlist().includes(product.id);
  mount.innerHTML = `
    <div class="product-layout">
      <div class="stage" style="background:${tone.tone};color:${tone.ink}">
        ${product.badge ? `<span class="badge">${escapeHtml(product.badge)}</span>` : ""}
        ${product.image ? `<img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">` : icon(product.shape)}
      </div>
      <div class="buy-box">
        <p class="crumbs"><a href="index.php">Home</a> / <a href="shop.php?cat=${product.cat}">${escapeHtml(tone.name)}</a> / ${escapeHtml(product.name)}</p>
        <p class="eyebrow">${escapeHtml(tone.name)}</p>
        <h1>${escapeHtml(product.name)}</h1>
        <span class="price">${money(product.price)}</span>
        <p class="desc">${escapeHtml(product.description)}</p>
        <div class="qty-row">
          <div class="qty">
            <button type="button" data-action="local-qty" data-dir="-1" aria-label="Decrease">−</button>
            <input id="qty" value="1" readonly />
            <button type="button" data-action="local-qty" data-dir="1" aria-label="Increase">+</button>
          </div>
          <button class="btn" data-action="add-cart" data-id="${product.id}" data-use-qty="true">Add to cart</button>
          <button class="btn-ghost wish-text ${wished ? "on" : ""}" data-action="wish" data-id="${product.id}">${wished ? "Saved" : "Save"}</button>
        </div>
        <ul class="spec-list">${product.specs.map((spec) => `<li>${escapeHtml(spec)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="section-head"><h2>Also in ${escapeHtml(tone.name)}</h2></div>
    <div class="product-grid three">${PRODUCTS.filter((item) => item.cat === product.cat && item.id !== product.id).slice(0, 3).map(productCard).join("")}</div>`;
}

function pageCart() {
  const mount = document.getElementById("cart-view");
  if (!mount) return;
  const items = cartDetailed();
  if (!items.length) {
    mount.innerHTML = `<div class="empty"><h2>Your cart is empty.</h2><p>The edit is waiting whenever you are.</p><a class="btn" href="shop.php">Browse the shop</a></div>`;
    return;
  }
  mount.innerHTML = `
    <div class="cart-layout">
      <div class="panel" style="padding:8px 18px">${items.map(lineHtml).join("")}</div>
      ${summaryHtml("Checkout", "checkout.php")}
    </div>`;
}

function pageCheckout() {
  if (!requireUser()) return;
  const mount = document.getElementById("checkout-view");
  if (!mount) return;
  if (!cartDetailed().length) {
    mount.innerHTML = `<div class="empty"><h2>Nothing to check out.</h2><p>Add a piece before you place an order.</p><a class="btn" href="shop.php">Back to shop</a></div>`;
    return;
  }
  const user = currentUser();
  const profile = profileFor(user.id);
  mount.innerHTML = `
    <form class="checkout-layout" id="checkout-form">
      <div class="panel" style="padding:20px">
        <h2>Shipping</h2>
        <div class="form-grid" style="margin-top:14px">
          <div class="field"><label for="name">Full name</label><input id="name" name="name" required value="${escapeHtml(user.name)}" /></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required value="${escapeHtml(user.email)}" /></div>
          <div class="field span-2"><label for="address">Address</label><input id="address" name="address" required value="${escapeHtml(profile.address)}" /></div>
          <div class="field"><label for="city">City</label><input id="city" name="city" required value="${escapeHtml(profile.city)}" /></div>
          <div class="field"><label for="zip">Postal code</label><input id="zip" name="zip" required value="${escapeHtml(profile.zip)}" /></div>
        </div>
        <h2 style="margin-top:22px">Payment</h2>
        <p class="fine">Demo only. Card details stay in the browser and are not stored.</p>
        <div class="form-grid" style="margin-top:14px">
          <div class="field span-2"><label for="card">Card number</label><input id="card" inputmode="numeric" placeholder="4242 4242 4242 4242" required /></div>
          <div class="field"><label for="exp">Expiry</label><input id="exp" placeholder="MM/YY" required /></div>
          <div class="field"><label for="cvc">CVC</label><input id="cvc" inputmode="numeric" placeholder="123" required /></div>
        </div>
        <p class="form-error" id="form-error"></p>
      </div>
      ${summaryHtml("Place order")}
    </form>`;
  document.getElementById("checkout-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const card = document.getElementById("card").value.replace(/\s+/g, "");
    const exp = document.getElementById("exp").value.trim();
    const cvc = document.getElementById("cvc").value.trim();
    const error = document.getElementById("form-error");
    if (!/^\d{16}$/.test(card) || !/^\d{2}\/\d{2}$/.test(exp) || !/^\d{3,4}$/.test(cvc)) {
      error.textContent = "Use a 16-digit card, an expiry like 12/28, and a 3-digit CVC.";
      return;
    }
    const submit = event.submitter;
    if (submit) submit.disabled = true;
    try {
      const result = await postApi("checkout", {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        zip: document.getElementById("zip").value.trim(),
      });
      await syncDatabaseState();
      location.href = `order.php?id=${encodeURIComponent(result.order_id)}`;
    } catch (checkoutError) {
      if (submit) submit.disabled = false;
      error.textContent = checkoutError.message;
    }
  });
}

function pageLogin() {
  const form = document.getElementById("login-form");
  const error = document.getElementById("form-error");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    error.textContent = "";
    if (!email) {
      error.textContent = "Email is required.";
      document.getElementById("email").focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = "Enter a valid email address.";
      document.getElementById("email").focus();
      return;
    }
    if (!password) {
      error.textContent = "Password is required.";
      document.getElementById("password").focus();
      return;
    }
    try {
      const result = await postAuth("login", { email, password });
      authUser = result.user;
      const requestedNext = params().get("next") || "dashboard.php";
      const next = /^[a-z0-9_-]+\.php(?:\?[a-z0-9_%&=.+-]*)?$/i.test(requestedNext)
        ? requestedNext
        : "dashboard.php";
      location.href = next;
    } catch (loginError) {
      error.textContent = loginError.message;
    }
  });
}

function orderTotal(order) {
  if (Number.isFinite(Number(order.total))) return Number(order.total);
  return order.items.reduce((sum, item) => {
    const product = productById(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function pageDashboard() {
  if (!requireUser()) return;
  const user = currentUser();
  const orders = ordersFor(user.id);
  const spent = orders.reduce((sum, order) => sum + orderTotal(order), 0);
  const open = orders.filter((order) => order.status !== "Delivered").length;
  const bagItems = cartDetailed();
  const shell = document.getElementById("account-shell");
  const productPages = DASHBOARD_PAGINATION || { page: 1, pageSize: 9, total: DASHBOARD_PRODUCTS.length, pageCount: 1 };
  const productPageUrl = (targetPage) => {
    const search = params();
    search.set("page", String(targetPage));
    return `dashboard.php?${search.toString()}`;
  };
  shell.innerHTML = `
    ${accountNav("dashboard")}
    <div>
      <div class="stat-grid">
        <article class="panel stat"><span>Orders</span><strong>${orders.length}</strong></article>
        <article class="panel stat"><span>Open</span><strong>${open}</strong></article>
        <article class="panel stat"><span>Spent</span><strong>${money(spent)}</strong></article>
        <article class="panel stat"><span>Bag items</span><strong>${cartCount()}</strong></article>
        <article class="panel stat"><span>Saved</span><strong>${wishlist().length}</strong></article>
      </div>
      <section class="panel" style="margin-bottom:14px">
        <div class="section-head"><h3>Your bag</h3><a href="cart.php">View bag</a></div>
        ${bagItems.length
          ? `<div class="dashboard-bag">${bagItems.map((item) => `<div><span>${escapeHtml(item.product.name)} × ${item.qty}</span><strong>${money(item.product.price * item.qty)}</strong></div>`).join("")}</div>`
          : `<div class="empty"><p>Your bag is empty.</p><a class="btn" href="shop.php">Browse the shop</a></div>`}
      </section>
      <section class="panel">
        <div class="section-head"><h3>Recent orders</h3><a href="orders.php">View all</a></div>
        ${orders.length ? orderTable(orders.slice(0, 3)) : `<div class="empty"><h2>No orders yet.</h2><p>When you check out, they will land here.</p></div>`}
      </section>
      <section class="panel" style="margin-top:14px">
        <div class="section-head"><h3>Product data</h3><a href="shop.php">View shop</a></div>
        <div class="product-grid three" id="dashboard-products">${DASHBOARD_PRODUCTS.map(productCard).join("")}</div>
        <nav class="pagination" id="dashboard-pagination" aria-label="Dashboard product pages" ${productPages.pageCount <= 1 ? "hidden" : ""}>
          ${productPages.pageCount > 1
            ? `<a class="page-arrow ${productPages.page === 1 ? "disabled" : ""}" href="${productPageUrl(Math.max(1, productPages.page - 1))}" aria-label="Previous products" ${productPages.page === 1 ? 'aria-disabled="true" tabindex="-1"' : ""}>←</a>
              <span class="fine">Page ${productPages.page} of ${productPages.pageCount}</span>
              <a class="page-arrow ${productPages.page === productPages.pageCount ? "disabled" : ""}" href="${productPageUrl(Math.min(productPages.page + 1, productPages.pageCount))}" aria-label="Next products" ${productPages.page === productPages.pageCount ? 'aria-disabled="true" tabindex="-1"' : ""}>→</a>`
            : ""}
        </nav>
      </section>
    </div>`;
}

function orderTable(orders) {
  return `<table>
    <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th></tr></thead>
    <tbody>
      ${orders.map((order) => `<tr>
        <td><a href="order.php?id=${order.id}"><strong>${order.id}</strong></a></td>
        <td>${formatDate(order.date)}</td>
        <td><span class="status ${order.status.toLowerCase()}">${order.status}</span></td>
        <td>${money(orderTotal(order))}</td>
      </tr>`).join("")}
    </tbody>
  </table>`;
}

function pageOrders() {
  if (!requireUser()) return;
  const orders = ordersFor(currentUser().id);
  document.getElementById("account-shell").innerHTML = `
    ${accountNav("orders")}
    <section class="panel">
      <h3>Orders</h3>
      ${orders.length ? orderTable(orders) : `<div class="empty"><h2>No orders yet.</h2><a class="btn" href="shop.php">Start shopping</a></div>`}
    </section>`;
}

function pageOrder() {
  if (!requireUser()) return;
  const order = read(KEYS.orders, []).find((item) => item.id === params().get("id") && item.userId === currentUser().id);
  const shell = document.getElementById("account-shell");
  if (!order) {
    shell.innerHTML = `${accountNav("orders")}<div class="empty"><h2>Order not found.</h2><a class="btn" href="orders.php">Back to orders</a></div>`;
    return;
  }
  const steps = ["Processing", "Shipped", "Delivered"];
  const active = steps.indexOf(order.status);
  shell.innerHTML = `
    ${accountNav("orders")}
    <div>
      <section class="panel" style="margin-bottom:14px">
        <p class="crumbs"><a href="orders.php">Orders</a> / ${order.id}</p>
        <div class="section-head"><h3>${order.id}</h3><span class="status ${order.status.toLowerCase()}">${order.status}</span></div>
        <p class="fine">Placed ${formatDateTime(order.datetime || order.date)}</p>
        <ol class="timeline">
          ${steps.map((step, index) => `<li class="${index <= active ? "on" : ""}"><div class="dotwrap"><span class="dot"></span><span class="stem"></span></div><div><strong>${step}</strong><div class="fine">${index <= active ? "Complete" : "Waiting"}</div></div></li>`).join("")}
        </ol>
      </section>
      <section class="panel">
        ${order.items.map((item) => {
          const product = productById(item.id);
          if (!product) return "";
          const tone = toneFor(product);
          return `<div class="line">
            <a class="thumb" href="product.php?id=${product.id}" style="background:${tone.tone};color:${tone.ink}">${icon(product.shape)}</a>
            <div><strong>${escapeHtml(product.name)}</strong><div class="fine">Qty ${item.qty}</div></div>
            <strong>${money(product.price * item.qty)}</strong>
          </div>`;
        }).join("")}
        <div class="row-between total"><span>Total</span><span>${money(orderTotal(order))}</span></div>
      </section>
    </div>`;
}

function pageWishlist() {
  const saved = wishlist().map(productById).filter(Boolean);
  const grid = saved.length
    ? `<div class="product-grid three">${saved.map(productCard).join("")}</div>`
    : `<div class="empty"><h2>Nothing saved yet.</h2><p>Tap the heart on a piece to keep it here.</p><a class="btn" href="shop.php">Browse the shop</a></div>`;
  document.getElementById("account-shell").innerHTML = `${accountNav("wishlist")}<section><div class="section-head"><h2>Wishlist</h2></div>${grid}</section>`;
}

function pageProfile() {
  if (!requireUser()) return;
  const user = currentUser();
  const profile = profileFor(user.id);
  document.getElementById("account-shell").innerHTML = `
    ${accountNav("profile")}
    <section class="panel" style="padding:20px">
      <h3>Profile</h3>
      <form id="profile-form" class="stack">
        <div class="form-grid">
          <div class="field"><label for="name">Name</label><input id="name" required value="${escapeHtml(user.name)}" /></div>
          <div class="field"><label for="email">Email</label><input id="email" type="email" required value="${escapeHtml(user.email)}" /></div>
          <div class="field"><label for="phone">Phone</label><input id="phone" value="${escapeHtml(profile.phone)}" /></div>
          <div class="field"><label for="zip">Postal code</label><input id="zip" value="${escapeHtml(profile.zip)}" /></div>
          <div class="field span-2"><label for="address">Address</label><input id="address" value="${escapeHtml(profile.address)}" /></div>
          <div class="field"><label for="city">City</label><input id="city" value="${escapeHtml(profile.city)}" /></div>
          <div class="field"><label for="region">Region</label><input id="region" value="${escapeHtml(profile.region || "")}" /></div>
        </div>
        <p class="form-error" id="form-error"></p>
        <button class="btn" type="submit" style="justify-self:start">Save profile</button>
      </form>
    </section>`;
  document.getElementById("profile-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("form-error");
    error.textContent = "";
    try {
      const result = await postAuth("profile", {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim().toLowerCase(),
      });
      authUser = result.user;
      const profiles = read(KEYS.profiles, {});
      profiles[user.id] = {
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        region: document.getElementById("region").value.trim(),
        zip: document.getElementById("zip").value.trim(),
      };
      write(KEYS.profiles, profiles);
      await postApi("profile_extra", profiles[user.id]);
      await syncDatabaseState();
      showToast("Profile saved");
      pageProfile();
    } catch (profileError) {
      error.textContent = profileError.message;
    }
  });
}

function pageContact() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  if (nameInput && currentUser()) nameInput.value = currentUser().name;
  if (emailInput && currentUser()) emailInput.value = currentUser().email;

  document.getElementById("contact-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("form-error");
    const submit = event.submitter;
    error.textContent = "";
    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim().toLowerCase() || "";
    const topic = document.getElementById("topic")?.value || "";
    const message = document.getElementById("message")?.value.trim() || "";

    if (!name || !email || !message) {
      error.textContent = "Name, email, and message are required.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = "Enter a valid email address.";
      return;
    }
    if (submit) submit.disabled = true;
    try {
      await postApi("contact", { name, email, topic, message });
      event.target.reset();
      if (nameInput && currentUser()) nameInput.value = currentUser().name;
      if (emailInput && currentUser()) emailInput.value = currentUser().email;
      showToast("Message sent. We will write back.");
    } catch (contactError) {
      error.textContent = contactError.message;
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}

const PAGES = {
  home: pageHome,
  shop: pageShop,
  categories: pageCategories,
  product: pageProduct,
  cart: pageCart,
  checkout: pageCheckout,
  login: pageLogin,
  dashboard: pageDashboard,
  orders: pageOrders,
  order: pageOrder,
  wishlist: pageWishlist,
  profile: pageProfile,
  contact: pageContact,
};

const PAGES_WITH_PRODUCTS = new Set(["home", "shop", "categories", "product", "cart", "checkout", "dashboard", "order", "wishlist"]);

document.addEventListener("click", async (event) => {
  const dashboardPageLink = event.target.closest("#dashboard-pagination .page-arrow:not(.disabled)");
  if (dashboardPageLink) {
    event.preventDefault();
    if (dashboardPageLink.getAttribute("aria-busy") === "true") return;
    dashboardPageLink.setAttribute("aria-busy", "true");
    try {
      await loadDashboardProducts(dashboardPageLink.href);
      pageDashboard();
    } catch (error) {
      console.error(error);
      showToast(error.message || "Unable to load dashboard products.");
    } finally {
      dashboardPageLink.removeAttribute("aria-busy");
    }
    return;
  }

  const pageLink = event.target.closest("#pagination .page-arrow:not(.disabled)");
  if (pageLink) {
    event.preventDefault();
    if (pageLink.getAttribute("aria-busy") === "true") return;
    pageLink.setAttribute("aria-busy", "true");
    try {
      await loadShopPage(pageLink.href);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Unable to load products.");
    } finally {
      pageLink.removeAttribute("aria-busy");
    }
    return;
  }

  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "menu") {
    document.getElementById("site-nav")?.classList.toggle("open");
    return;
  }
  if (action === "add-cart") {
    event.preventDefault();
    const qty = button.dataset.useQty ? Number(document.getElementById("qty")?.value || 1) : 1;
    addToCart(button.dataset.id, qty);
    showToast("Added to cart");
    return;
  }
  if (action === "wish") {
    event.preventDefault();
    event.stopPropagation();
    const saved = toggleWish(button.dataset.id);
    showToast(saved ? "Saved to wishlist" : "Removed from wishlist");
    PAGES[document.body.dataset.page]?.();
    return;
  }
  if (action === "qty") {
    const next = Math.max(0, Math.min(9, Number(button.dataset.qty)));
    setQty(button.dataset.id, next);
    pageCart();
    return;
  }
  if (action === "local-qty") {
    const input = document.getElementById("qty");
    if (!input) return;
    input.value = String(Math.max(1, Math.min(9, Number(input.value) + Number(button.dataset.dir))));
    return;
  }
  if (action === "logout") {
    button.disabled = true;
    try {
      await postAuth("logout", {});
      authUser = null;
      location.href = "login.php";
    } catch (logoutError) {
      button.disabled = false;
      showToast(logoutError.message);
    }
  }
});

window.addEventListener("popstate", () => {
  if (document.body.dataset.page === "shop") {
    loadShopPage(location.href, false).catch((error) => {
      console.error(error);
      showToast(error.message || "Unable to load products.");
    });
  }
  if (document.body.dataset.page === "dashboard") {
    loadDashboardProducts(location.href, false)
      .then(() => pageDashboard())
      .catch((error) => {
        console.error(error);
        showToast(error.message || "Unable to load dashboard products.");
      });
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  seed();
  try {
    const response = await fetch("auth.php", { credentials: "same-origin", cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to verify your sign-in.");
    authUser = result.user;

    const page = document.body.dataset.page;
    if (!authUser && page !== "login" && page !== "register") {
      const next = encodeURIComponent(location.pathname.split("/").pop() + location.search);
      location.replace(`login.php?next=${next}`);
      return;
    }
    if (authUser) await syncDatabaseState();
    if (PAGES_WITH_PRODUCTS.has(page)) await loadProducts();
    if (page === "dashboard") await loadDashboardProducts(location.href, false);
    renderChrome();
    PAGES[page]?.();
  } catch (sessionError) {
    console.error(sessionError);
    showToast(sessionError.message || "Unable to verify your session. Please refresh the page.");
  }
});

window.addEventListener("focus", () => {
  const page = document.body.dataset.page;
  if (page === "shop") {
    loadShopPage(location.href, false).catch(() => {});
  } else if (PAGES_WITH_PRODUCTS.has(page) && page !== "checkout") {
    loadProducts().then(() => PAGES[page]?.()).catch(() => {});
  }
});

setInterval(() => {
  const page = document.body.dataset.page;
  if (document.hidden) return;
  if (page === "shop") {
    loadShopPage(location.href, false).catch(() => {});
  } else if (PAGES_WITH_PRODUCTS.has(page) && page !== "checkout" && page !== "cart") {
    loadProducts().then(() => PAGES[page]?.()).catch(() => {});
  }
}, 30000);
