/* ===== Products catalog ===== */
const PRODUCTS = [
  {
    id: "hosting-basic",
    name: "Hosting Basic",
    desc: "5 GB SSD, 1 domena, certyfikat SSL, backup tygodniowy. Idealny na blog lub wizytówkę.",
    price: 14.99,
    icon: "🌐",
    featured: false,
  },
  {
    id: "hosting-pro",
    name: "Hosting Pro",
    desc: "25 GB SSD, 5 domen, SSL, backup dzienny, CDN. Dla rozwijających się projektów.",
    price: 29.99,
    icon: "⚡",
    featured: true,
  },
  {
    id: "hosting-business",
    name: "Hosting Business",
    desc: "100 GB SSD, domeny bez limitu, priorytetowe wsparcie, staging, monitoring 24/7.",
    price: 59.99,
    icon: "🏢",
    featured: false,
  },
  {
    id: "vps-basic",
    name: "VPS Basic",
    desc: "2 vCPU, 4 GB RAM, 80 GB NVMe, root access. Pełna kontrola nad serwerem.",
    price: 79.99,
    icon: "🖥️",
    featured: false,
  },
  {
    id: "domain-pl",
    name: "Domena .pl",
    desc: "Rejestracja domeny .pl na 12 miesięcy. DNS w zestawie, ochrona WHOIS.",
    price: 39.99,
    icon: "🇵🇱",
    featured: false,
  },
  {
    id: "domain-com",
    name: "Domena .com",
    desc: "Rejestracja domeny .com na 12 miesięcy. Globalna rozpoznawalność marki.",
    price: 49.99,
    icon: "🌍",
    featured: false,
  },
];

const STORAGE_KEY = "gohost_cart";
const THEME_KEY = "gohost_theme";

/* ===== DOM refs ===== */
const productsGrid = document.getElementById("productsGrid");
const cartList = document.getElementById("cartList");
const cartEmpty = document.getElementById("cartEmpty");
const cartSummary = document.getElementById("cartSummary");
const cartTotal = document.getElementById("cartTotal");
const cartBadge = document.getElementById("cartBadge");
const checkoutForm = document.getElementById("checkoutForm");
const formError = document.getElementById("formError");
const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const modalOk = document.getElementById("modalOk");
const themeToggle = document.getElementById("themeToggle");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

/* ===== Helpers ===== */
function formatPrice(amount) {
  return (
    amount.toLocaleString("pl-PL", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " zł"
  );
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

/* ===== Render products ===== */
function renderProducts() {
  productsGrid.innerHTML = PRODUCTS.map(
    (p) => `
    <article class="product-card${p.featured ? " product-card--featured" : ""}" data-id="${p.id}">
      ${p.featured ? '<span class="product-card__badge">Najpopularniejszy</span>' : ""}
      <div class="product-card__icon">${p.icon}</div>
      <h3>${p.name}</h3>
      <p class="product-card__desc">${p.desc}</p>
      <p class="product-card__price">${formatPrice(p.price)} <span>/ mies.</span></p>
      <button type="button" class="btn btn--primary" data-add="${p.id}">Dodaj do koszyka</button>
    </article>
  `
  ).join("");

  productsGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

/* ===== Cart logic ===== */
let cart = loadCart();

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCart(cart);
  renderCart();

  const btn = document.querySelector(`[data-add="${productId}"]`);
  if (btn) {
    const original = btn.textContent;
    btn.textContent = "Dodano ✓";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 1200);
  }
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart(cart);
  renderCart();
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderCart() {
  const count = getCartCount();
  cartBadge.textContent = count;

  if (cart.length === 0) {
    cartEmpty.hidden = false;
    cartSummary.hidden = true;
    cartList.querySelectorAll(".cart-item").forEach((el) => el.remove());
    return;
  }

  cartEmpty.hidden = true;
  cartSummary.hidden = false;

  cartList.querySelectorAll(".cart-item").forEach((el) => el.remove());

  cart.forEach((item) => {
    const product = getProduct(item.id);
    if (!product) return;

    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div class="cart-item__info">
        <h4>${product.name}${item.qty > 1 ? ` × ${item.qty}` : ""}</h4>
        <p>${product.desc.slice(0, 60)}…</p>
      </div>
      <span class="cart-item__price">${formatPrice(product.price * item.qty)}</span>
      <button type="button" class="btn btn--danger" data-remove="${item.id}" aria-label="Usuń">Usuń</button>
    `;
    cartList.appendChild(li);
  });

  cartList.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(btn.dataset.remove));
  });

  cartTotal.textContent = formatPrice(getCartTotal());
}

/* ===== Checkout ===== */
function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
  formError.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideError() {
  formError.hidden = true;
  formError.textContent = "";
}

function validateCheckout() {
  hideError();

  if (cart.length === 0) {
    showError("Koszyk jest pusty. Dodaj produkty przed zakupem.");
    document.getElementById("koszyk").scrollIntoView({ behavior: "smooth" });
    return false;
  }

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!fullName) {
    showError("Podaj imię i nazwisko.");
    return false;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Podaj prawidłowy adres e-mail.");
    return false;
  }

  const acceptTerms = document.getElementById("acceptTerms").checked;
  const acceptRodo = document.getElementById("acceptRodo").checked;
  const acceptPurchase = document.getElementById("acceptPurchase").checked;

  if (!acceptTerms || !acceptRodo || !acceptPurchase) {
    showError(
      "Zaznacz wszystkie wymagane zgody: Regulamin, RODO oraz warunki zakupu."
    );
    return false;
  }

  return true;
}

function openModal() {
  modalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalOverlay.hidden = true;
  document.body.style.overflow = "";
}

function completePurchase() {
  cart = [];
  saveCart(cart);
  renderCart();
  checkoutForm.reset();
  hideError();
  openModal();
}

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (validateCheckout()) {
    completePurchase();
  }
});

modalClose.addEventListener("click", closeModal);
modalOk.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.hidden) closeModal();
});

/* ===== Theme ===== */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

/* ===== Mobile nav ===== */
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", open);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* ===== Init ===== */
initTheme();
renderProducts();
renderCart();
