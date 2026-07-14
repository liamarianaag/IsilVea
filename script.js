/* ==========================================================
   IsilVea — Lógica de la aplicación (Vanilla JS)
   ========================================================== */
// URL base de nuestro backend seguro en Flask
const API_BASE_URL = "https://isilvea-backend.onrender.com"; // reemplaza con TU URL real de Render

const CATEGORIES = [
  { id: "todos", label: "Todos" },
  { id: "frutas", label: "Frutas y Verduras" },
  { id: "lacteos", label: "Lácteos" },
  { id: "despensa", label: "Despensa" },
  { id: "carnes", label: "Carnes" },
];

const PRODUCTS = [
  { id: 1, name: "Manzana Verde x kg", category: "frutas", price: 4.9, unit: "kg", img: "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=500&q=80" },
  { id: 2, name: "Zanahoria x kg", category: "frutas", price: 2.5, unit: "kg", img: "https://images.unsplash.com/photo-1447175008436-054170c2e979?w=500&q=80" },
  { id: 3, name: "Palta Hass x unidad", category: "frutas", price: 2.3, unit: "un", img: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=500&q=80" },
  { id: 4, name: "Pimiento Verde x kg", category: "frutas", price: 5.5, unit: "kg", img: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500&q=80" },
  { id: 5, name: "Leche Entera 1L", category: "lacteos", price: 5.2, unit: "un", img: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80" },
  { id: 6, name: "Yogurt Natural 1L", category: "lacteos", price: 7.5, unit: "un", img: "https://images.unsplash.com/photo-1571212515416-fca988083b70?w=500&q=80" },
  { id: 7, name: "Queso Fresco 500g", category: "lacteos", price: 12.9, unit: "un", img: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&q=80" },
  { id: 8, name: "Arroz Extra 5kg", category: "despensa", price: 21.9, unit: "un", img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&q=80" },
  { id: 9, name: "Aceite Vegetal 1L", category: "despensa", price: 9.9, unit: "un", img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&q=80" },
  { id: 10, name: "Pechuga de Pollo x kg", category: "carnes", price: 15.9, unit: "kg", img: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&q=80" },
  { id: 11, name: "Carne Molida 500g", category: "carnes", price: 18.5, unit: "un", img: "https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?w=500&q=80" },
  { id: 12, name: "Lomo de Cerdo x kg", category: "carnes", price: 22.9, unit: "kg", img: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&q=80" },
];


const SHIPPING_COST = 9.9;
const FREE_SHIPPING_THRESHOLD = 100;

const LS_KEYS = {
  cart: "isilvea_cart",
  user: "isilvea_user",
  address: "isilvea_address",
  orders: "isilvea_orders",
};

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function soles(n) { return `S/ ${n.toFixed(2)}`; }
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ---------------- STATE ---------------- */
const state = {
  cart: loadLS(LS_KEYS.cart, []),
  user: loadLS(LS_KEYS.user, null),
  address: loadLS(LS_KEYS.address, null),
  search: "",
  category: "todos",
  payMethod: "tarjeta",
  loginMode: "login",
  orderResult: null,
};


function persist() {
  saveLS(LS_KEYS.cart, state.cart);
  saveLS(LS_KEYS.user, state.user);
  saveLS(LS_KEYS.address, state.address);
}

/* ---------------- DOM refs ---------------- */
const $ = (id) => document.getElementById(id);

const el = {
  searchInput: $("searchInput"),
  searchInputMobile: $("searchInputMobile"),
  categories: $("categories"),
  productGrid: $("productGrid"),
  emptyState: $("emptyState"),

  cartBadge: $("cartBadge"),
  cartOverlay: $("cartOverlay"),
  cartDrawer: $("cartDrawer"),
  cartBody: $("cartBody"),
  cartFooter: $("cartFooter"),
  cartSubtotal: $("cartSubtotal"),
  cartShipping: $("cartShipping"),
  cartTotal: $("cartTotal"),
  freeShippingHint: $("freeShippingHint"),

  userChip: $("btnUserChip"),
  userLabel: $("userLabel"),
  userIcon: $("userIcon"),
  userAvatar: $("userAvatar"),

  loginOverlay: $("loginOverlay"),
  loginForm: $("loginForm"),
  loginEmail: $("loginEmail"),
  loginPassword: $("loginPassword"),
  loginError: $("loginError"),
  loginTitle: $("loginTitle"),
  loginSubtitle: $("loginSubtitle"),
  loginSubmitBtn: $("loginSubmitBtn"),
  loginSwitchLabel: $("loginSwitchLabel"),
  btnSwitchMode: $("btnSwitchMode"),

  profileOverlay: $("profileOverlay"),
  profileAvatar: $("profileAvatar"),
  profileName: $("profileName"),
  profileEmail: $("profileEmail"),
  addressForm: $("addressForm"),
  addrCalle: $("addrCalle"),
  addrDistrito: $("addrDistrito"),
  addrReferencia: $("addrReferencia"),
  addrSaveBtn: $("addrSaveBtn"),

  checkoutOverlay: $("checkoutOverlay"),
  checkoutForm: $("checkoutForm"),
  checkoutSuccess: $("checkoutSuccess"),
  checkoutAddressText: $("checkoutAddressText"),
  checkoutAddressError: $("checkoutAddressError"),
  cardFields: $("cardFields"),
  codHint: $("codHint"),
  cardName: $("cardName"),
  cardNumber: $("cardNumber"),
  cardExpiry: $("cardExpiry"),
  cardCvv: $("cardCvv"),
  errName: $("errName"),
  errNumber: $("errNumber"),
  errExpiry: $("errExpiry"),
  errCvv: $("errCvv"),
  checkoutItems: $("checkoutItems"),
  checkoutSubtotal: $("checkoutSubtotal"),
  checkoutShipping: $("checkoutShipping"),
  checkoutTotal: $("checkoutTotal"),
  btnConfirmOrder: $("btnConfirmOrder"),
  orderId: $("orderId"),
  orderEta: $("orderEta"),
  orderTotal: $("orderTotal"),

  toast: $("toast"),
};


/* ---------------- BACKEND API CALLS (CONEXIONES) ---------------- */

// 1. Cargar productos desde el Backend (Utiliza almacenamiento optimizado en memoria de Flask)
async function loadProductsFromBackend() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/products`);
    if (response.ok) {
      const data = await response.json();
      // Mapeamos imágenes de calidad a los productos devueltos por el backend
      PRODUCTS = data.map(p => {
        const fallbackProd = LOCAL_PRODUCTS_FALLBACK.find(lf => lf.id === p.id);
        return {
          ...p,
          img: fallbackProd ? fallbackProd.img : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80"
        };
      });
    } else {
      throw new Error("Respuesta no exitosa del servidor");
    }
  } catch (error) {
    console.warn("Backend no disponible. Cargando productos de respaldo locales...", error);
    PRODUCTS = LOCAL_PRODUCTS_FALLBACK;
  }
  renderProducts();
}

// 2. Procesar Login o Registro (Criptografía bcrypt y JWT en Python)
async function handleAuthSubmit(e) {
  e.preventDefault();
  const username = el.txtUsername.value.trim();
  const password = el.txtPassword.value;

  if (!username || !password) return;

  if (state.loginMode === "register") {
    // REGISTRO (Cifra contraseñas en Python usando bcrypt con Salt)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok) {
        showToast("¡Registro exitoso! Ya puedes iniciar sesión.");
        setLoginMode("login");
      } else {
        showToast(data.message || "Error al registrarse.", true);
      }
    } catch (error) {
      showToast("Error de conexión con el servidor backend.", true);
    }
  } else {
    // LOGIN (Genera un Token JWT de Autorización en Python)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("isilvea_token", data.token);
        localStorage.setItem("isilvea_user", data.username);
        localStorage.setItem("isilvea_address", data.address || "");
        
        state.currentUser = data.username;
        state.userAddress = data.address || "";
        
        updateUserUI();
        closeLogin();
        showToast(`¡Bienvenido de vuelta, ${data.username}!`);
      } else {
        showToast(data.message || "Credenciales incorrectas.", true);
      }
    } catch (error) {
      showToast("Error de conexión con el servidor backend.", true);
    }
  }
}

// 3. Guardar dirección (Requiere Token JWT de Autorización)
async function handleAddressSubmit(e) {
  e.preventDefault();
  const address = el.txtAddress.value.trim();
  const token = localStorage.getItem("isilvea_token");

  if (!token) {
    showToast("Debes iniciar sesión.", true);
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/user/address`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ address })
    });
    const data = await response.json();
    if (response.ok) {
      state.userAddress = data.address;
      localStorage.setItem("isilvea_address", data.address);
      showToast("Dirección de despacho guardada con éxito.");
      closeProfile();
    } else {
      showToast(data.message || "Error al actualizar la dirección.", true);
    }
  } catch (error) {
    showToast("Error de red al actualizar dirección.", true);
  }
}

// 4. Confirmar Compra (Protegido por JWT. Simula Pasarela de Pago sobre túnel IPsec)
async function confirmOrder() {
  const token = localStorage.getItem("isilvea_token");

  if (!state.currentUser || !token) {
    closeCheckout();
    openLogin();
    showToast("Por favor, inicia sesión para realizar tu compra.", true);
    return;
  }

  if (!state.userAddress) {
    showToast("Por favor, ingresa una dirección de envío en tu perfil.", true);
    openProfile();
    return;
  }

  if (state.payMethod === "card") {
    if (!el.cardNumber.value || !el.cardExpiry.value || !el.cardCvv.value) {
      showToast("Por favor, completa los datos de tu tarjeta de pago.", true);
      return;
    }
  }

  const subtotal = calculateSubtotal();
  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;

  try {
    const response = await fetch(`${API_BASE_URL}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        items: state.cart,
        total: total
      })
    });

    const data = await response.json();

    if (response.ok) {
      // Limpiamos el carrito localmente
      state.cart = [];
      updateCartBadge();
      
      // Llenamos el modal de éxito con los datos que nos entregó Flask de manera segura
      $("orderId").textContent = data.order_id;
      $("orderEta").textContent = data.estimated_delivery;
      $("orderTotal").textContent = `S/ ${total.toFixed(2)}`;
      
      // Mostrar pantalla de éxito
      $("checkoutSuccess").style.display = "block";
      $("checkoutMain").style.display = "none";
    } else {
      showToast(data.message || "No se pudo procesar el pago.", true);
    }
  } catch (error) {
    showToast("Error de conexión al procesar el pago en línea.", true);
  }
}

/* ---------------- FRONTEND INTERFACE RENDERERS ---------------- */

function renderCategories() {
  el.categoriesNav.innerHTML = CATEGORIES.map(cat => `
    <button class="cat-btn ${state.activeCategory === cat.id ? "active" : ""}" data-id="${cat.id}">
      ${cat.label}
    </button>
  `).join("");

  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.id;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const filtered = PRODUCTS.filter(prod => {
    const matchCat = state.activeCategory === "todos" || prod.category === state.activeCategory;
    const matchSearch = prod.name.toLowerCase().includes(state.searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    el.productsGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-basket-shopping"></i>
        <p>No encontramos productos que coincidan.</p>
      </div>
    `;
    return;
  }

  el.productsGrid.innerHTML = filtered.map(prod => {
    const inCart = state.cart.find(item => item.id === prod.id);
    return `
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="${prod.img}" alt="${prod.name}" class="product-img" loading="lazy"/>
        </div>
        <div class="product-info">
          <div class="product-price">S/ ${prod.price.toFixed(2)} <span class="unit">/ ${prod.unit}</span></div>
          <h3 class="product-title">${prod.name}</h3>
          <div class="product-actions">
            ${inCart ? `
              <div class="qty-selector">
                <button class="qty-btn minus" data-id="${prod.id}"><i class="fa-solid fa-minus"></i></button>
                <span class="qty-val">${inCart.quantity}</span>
                <button class="qty-btn plus" data-id="${prod.id}"><i class="fa-solid fa-plus"></i></button>
              </div>
            ` : `
              <button class="btn-primary full btn-add-to-cart" data-id="${prod.id}">
                <i class="fa-solid fa-cart-plus"></i> Agregar
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join("");

  attachProductEvents();
}

function attachProductEvents() {
  document.querySelectorAll(".btn-add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      addToCart(id);
    });
  });

  document.querySelectorAll(".qty-btn.plus").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      updateQuantity(id, 1);
    });
  });

  document.querySelectorAll(".qty-btn.minus").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      updateQuantity(id, -1);
    });
  });
}

/* ---------------- TOAST ---------------- */
let toastTimer = null;
function showToast(message) {
  el.toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${escapeHtml(message)}`;
  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1800);
}

/* ---------------- CATEGORIES ---------------- */
function renderCategories() {
  el.categories.innerHTML = CATEGORIES.map(
    (c) => `<button class="cat-btn ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`
  ).join("");
  el.categories.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      renderCategories();
      renderProducts();
    });
  });
}

/* ---------------- PRODUCTS ---------------- */
function getFilteredProducts() {
  return PRODUCTS.filter((p) => {
    const matchCat = state.category === "todos" || p.category === state.category;
    const matchSearch = p.name.toLowerCase().includes(state.search.toLowerCase());
    return matchCat && matchSearch;
  });
}

function qtyInCart(id) {
  const item = state.cart.find((i) => i.id === id);
  return item ? item.qty : 0;
}

function renderProducts() {
  const list = getFilteredProducts();
  el.emptyState.style.display = list.length === 0 ? "block" : "none";
  el.productGrid.style.display = list.length === 0 ? "none" : "grid";

  el.productGrid.innerHTML = list.map((p) => {
    const catLabel = CATEGORIES.find((c) => c.id === p.category)?.label;
    const qty = qtyInCart(p.id);
    return `
      <div class="card">
        <div class="card-img-wrap">
          <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />
          <span class="card-tag">${catLabel}</span>
          ${qty > 0 ? `<span class="card-qty">${qty}</span>` : ""}
        </div>
        <div class="card-body">
          <h3>${escapeHtml(p.name)}</h3>
          <div class="card-footer">
            <span class="card-price">${soles(p.price)}</span>
            <button class="add-btn" data-add="${p.id}"><i class="fa-solid fa-plus"></i> Agregar</button>
          </div>
        </div>
      </div>`;
  }).join("");

  el.productGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
  });
}

/* ---------------- CART ---------------- */
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const existing = state.cart.find((i) => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ ...product, qty: 1 });
  }
  persist();
  renderProducts();
  renderCart();
  showToast(`${product.name} agregado al carrito`);
}

function updateQty(id, qty) {
  if (qty <= 0) {
    state.cart = state.cart.filter((i) => i.id !== id);
  } else {
    const item = state.cart.find((i) => i.id === id);
    if (item) item.qty = qty;
  }
  persist();
  renderProducts();
  renderCart();
}

function removeItem(id) {
  state.cart = state.cart.filter((i) => i.id !== id);
  persist();
  renderProducts();
  renderCart();
}

function getTotals() {
  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = state.cart.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}

function renderCart() {
  const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
  el.cartBadge.style.display = count > 0 ? "flex" : "none";
  el.cartBadge.textContent = count;

  if (state.cart.length === 0) {
    el.cartBody.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-cart-shopping"></i>
        <p>Tu carrito está vacío. Agrega productos desde el catálogo.</p>
      </div>`;
    el.cartFooter.style.display = "none";
    return;
  }

  el.cartBody.innerHTML = state.cart.map((item) => `
    <div class="cart-item">
      <img src="${item.img}" alt="${escapeHtml(item.name)}" />
      <div class="cart-item-info">
        <p class="name">${escapeHtml(item.name)}</p>
        <p class="unit">${soles(item.price)} / ${item.unit}</p>
        <div class="cart-item-row">
          <div class="qty-control">
            <button data-qty-down="${item.id}"><i class="fa-solid fa-minus"></i></button>
            <span>${item.qty}</span>
            <button data-qty-up="${item.id}"><i class="fa-solid fa-plus"></i></button>
          </div>
          <span class="item-total">${soles(item.price * item.qty)}</span>
        </div>
      </div>
      <button class="remove-btn" data-remove="${item.id}"><i class="fa-solid fa-trash"></i></button>
    </div>
  `).join("");

  el.cartBody.querySelectorAll("[data-qty-down]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = Number(b.dataset.qtyDown);
      const item = state.cart.find((i) => i.id === id);
      updateQty(id, item.qty - 1);
    })
  );
  el.cartBody.querySelectorAll("[data-qty-up]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = Number(b.dataset.qtyUp);
      const item = state.cart.find((i) => i.id === id);
      updateQty(id, item.qty + 1);
    })
  );
  el.cartBody.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => removeItem(Number(b.dataset.remove)))
  );

  const { subtotal, shipping, total } = getTotals();
  el.cartFooter.style.display = "block";
  el.cartSubtotal.textContent = soles(subtotal);
  el.cartShipping.textContent = shipping === 0 ? "Gratis" : soles(shipping);
  el.freeShippingHint.textContent =
    subtotal < FREE_SHIPPING_THRESHOLD ? `Te faltan ${soles(FREE_SHIPPING_THRESHOLD - subtotal)} para envío gratis` : "";
  el.cartTotal.textContent = soles(total);
}

function openCart() {
  el.cartOverlay.classList.add("show");
  el.cartDrawer.classList.add("open");
}
function closeCart() {
  el.cartOverlay.classList.remove("show");
  el.cartDrawer.classList.remove("open");
}

/* ---------------- USER / HEADER ---------------- */
function renderUserHeader() {
  if (state.user) {
    el.userIcon.style.display = "none";
    el.userAvatar.style.display = "flex";
    el.userAvatar.textContent = state.user.name.charAt(0).toUpperCase();
    el.userLabel.textContent = `Hola, ${state.user.name}`;
  } else {
    el.userIcon.style.display = "inline-block";
    el.userAvatar.style.display = "none";
    el.userLabel.textContent = "Ingresar";
  }
}

/* ---------------- LOGIN MODAL ---------------- */
function openLogin() {
  el.loginOverlay.classList.add("show");
}
function closeLogin() {
  el.loginOverlay.classList.remove("show");
  el.loginError.textContent = "";
  el.loginForm.reset();
}
function setLoginMode(mode) {
  state.loginMode = mode;
  if (mode === "login") {
    el.loginTitle.textContent = "Bienvenido de vuelta";
    el.loginSubtitle.textContent = "Ingresa a tu cuenta IsilVea";
    el.loginSubmitBtn.textContent = "Ingresar";
    el.loginSwitchLabel.textContent = "¿No tienes cuenta?";
    el.btnSwitchMode.textContent = "Regístrate";
  } else {
    el.loginTitle.textContent = "Crea tu cuenta";
    el.loginSubtitle.textContent = "Regístrate para comprar más rápido";
    el.loginSubmitBtn.textContent = "Crear cuenta";
    el.loginSwitchLabel.textContent = "¿Ya tienes cuenta?";
    el.btnSwitchMode.textContent = "Ingresa";
  }
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = el.loginEmail.value.trim();
  const password = el.loginPassword.value;
  if (!email.includes("@") || password.length < 4) {
    el.loginError.textContent = "Ingresa un correo válido y una contraseña de al menos 4 caracteres.";
    return;
  }
  el.loginError.textContent = "";
  const rawName = email.split("@")[0].replace(/[._]/g, " ");
  const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  state.user = { name, email };
  persist();
  renderUserHeader();
  closeLogin();
  showToast(`Bienvenido, ${name}`);
}

/* ---------------- PROFILE / ADDRESS ---------------- */
function openProfile() {
  if (!state.user) { openLogin(); return; }
  el.profileAvatar.textContent = state.user.name.charAt(0).toUpperCase();
  el.profileName.textContent = state.user.name;
  el.profileEmail.textContent = state.user.email;
  el.addrCalle.value = state.address?.calle || "";
  el.addrDistrito.value = state.address?.distrito || "";
  el.addrReferencia.value = state.address?.referencia || "";
  el.addrSaveBtn.innerHTML = "Guardar dirección";
  el.profileOverlay.classList.add("show");
}
function closeProfile() {
  el.profileOverlay.classList.remove("show");
}
function handleAddressSubmit(e) {
  e.preventDefault();
  state.address = {
    calle: el.addrCalle.value.trim(),
    distrito: el.addrDistrito.value.trim(),
    referencia: el.addrReferencia.value.trim(),
  };
  persist();
  el.addrSaveBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Dirección guardada';
  showToast("Dirección guardada");
  setTimeout(() => { el.addrSaveBtn.innerHTML = "Guardar dirección"; }, 2000);
}
function handleLogout() {
  state.user = null;
  persist();
  renderUserHeader();
  closeProfile();
  showToast("Sesión cerrada");
}

/* ---------------- CHECKOUT ---------------- */
function goToCheckout() {
  if (state.cart.length === 0) return;
  if (!state.user) {
    closeCart();
    openLogin();
    return;
  }
  closeCart();
  state.orderResult = null;
  openCheckout();
}

function openCheckout() {
  el.checkoutForm.style.display = "block";
  el.checkoutSuccess.style.display = "none";
  renderCheckout();
  el.checkoutOverlay.classList.add("show");
}
function closeCheckout() {
  el.checkoutOverlay.classList.remove("show");
  state.orderResult = null;
}

function renderCheckout() {
  if (state.address) {
    el.checkoutAddressText.classList.remove("error-text");
    el.checkoutAddressText.style.color = "";
    el.checkoutAddressText.innerHTML = `${escapeHtml(state.address.calle)}, ${escapeHtml(state.address.distrito)}` +
      (state.address.referencia ? `<br><span style="font-size:12px;color:rgba(23,24,28,.4)">${escapeHtml(state.address.referencia)}</span>` : "");
  } else {
    el.checkoutAddressText.style.color = "var(--red)";
    el.checkoutAddressText.textContent = "No has agregado una dirección todavía.";
  }
  el.checkoutAddressError.textContent = "";

  const { subtotal, shipping, total } = getTotals();
  el.checkoutItems.innerHTML = state.cart.map(
    (it) => `<li><span>${it.qty}× ${escapeHtml(it.name)}</span><span>${soles(it.price * it.qty)}</span></li>`
  ).join("");
  el.checkoutSubtotal.textContent = soles(subtotal);
  el.checkoutShipping.textContent = shipping === 0 ? "Gratis" : soles(shipping);
  el.checkoutTotal.textContent = soles(total);

  clearCheckoutErrors();
}

function clearCheckoutErrors() {
  ["checkoutAddressError", "errName", "errNumber", "errExpiry", "errCvv"].forEach((id) => {
    el[id].textContent = "";
  });
}

function setPayMethod(method) {
  state.payMethod = method;
  document.querySelectorAll(".pay-option").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.method === method);
  });
  el.cardFields.style.display = method === "tarjeta" ? "block" : "none";
  el.codHint.style.display = method === "contraentrega" ? "block" : "none";
}

function formatCardNumber(v) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function formatExpiry(v) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function validateCheckout() {
  clearCheckoutErrors();
  let valid = true;
  if (!state.address) {
    el.checkoutAddressError.textContent = "Agrega una dirección de delivery.";
    valid = false;
  }
  if (state.payMethod === "tarjeta") {
    if (el.cardNumber.value.replace(/\s/g, "").length !== 16) {
      el.errNumber.textContent = "Número de tarjeta inválido (16 dígitos).";
      valid = false;
    }
    if (!/^\d{2}\/\d{2}$/.test(el.cardExpiry.value)) {
      el.errExpiry.textContent = "Formato MM/AA.";
      valid = false;
    }
    if (el.cardCvv.value.length < 3) {
      el.errCvv.textContent = "CVV inválido.";
      valid = false;
    }
    if (!el.cardName.value.trim()) {
      el.errName.textContent = "Ingresa el nombre en la tarjeta.";
      valid = false;
    }
  }
  return valid;
}

function confirmOrder() {
  if (!validateCheckout()) return;
  el.btnConfirmOrder.disabled = true;
  el.btnConfirmOrder.textContent = "Procesando pago...";
  setTimeout(() => {
    const { total } = getTotals();
    const id = "IV-" + Math.floor(100000 + Math.random() * 900000);
    const etaMinutes = 45 + Math.floor(Math.random() * 45);
    const result = { id, total, eta: `${etaMinutes} min`, payMethod: state.payMethod, date: new Date().toISOString() };
    const orders = loadLS(LS_KEYS.orders, []);
    saveLS(LS_KEYS.orders, [...orders, result]);

    state.orderResult = result;
    state.cart = [];
    persist();
    renderProducts();
    renderCart();

    el.btnConfirmOrder.disabled = false;
    el.btnConfirmOrder.textContent = "Confirmar compra";

    el.orderId.textContent = result.id;
    el.orderEta.textContent = result.eta;
    el.orderTotal.textContent = soles(result.total);
    el.checkoutForm.style.display = "none";
    el.checkoutSuccess.style.display = "block";
  }, 1100);
}

/* ---------------- EVENTS ---------------- */
function bindEvents() {
  el.searchInput.addEventListener("input", (e) => { state.search = e.target.value; el.searchInputMobile.value = e.target.value; renderProducts(); });
  el.searchInputMobile.addEventListener("input", (e) => { state.search = e.target.value; el.searchInput.value = e.target.value; renderProducts(); });

  $("btnCart").addEventListener("click", openCart);
  $("btnCloseCart").addEventListener("click", closeCart);
  el.cartOverlay.addEventListener("click", closeCart);
  $("btnGoCheckout").addEventListener("click", goToCheckout);

  el.userChip.addEventListener("click", () => state.user ? openProfile() : openLogin());
  $("btnUserMobile").addEventListener("click", () => state.user ? openProfile() : openLogin());
  $("btnMobileMenu").addEventListener("click", openCart);

  $("btnCloseLogin").addEventListener("click", closeLogin);
  el.loginForm.addEventListener("submit", handleLoginSubmit);
  el.btnSwitchMode.addEventListener("click", () => setLoginMode(state.loginMode === "login" ? "register" : "login"));

  $("btnCloseProfile").addEventListener("click", closeProfile);
  el.addressForm.addEventListener("submit", handleAddressSubmit);
  $("btnLogout").addEventListener("click", handleLogout);

  $("btnCloseCheckout").addEventListener("click", closeCheckout);
  $("btnContinueShopping").addEventListener("click", closeCheckout);
  $("btnEditAddress").addEventListener("click", () => { closeCheckout(); openProfile(); });
  $("btnConfirmOrder").addEventListener("click", confirmOrder);

  document.querySelectorAll(".pay-option").forEach((btn) => {
    btn.addEventListener("click", () => setPayMethod(btn.dataset.method));
  });

  el.cardNumber.addEventListener("input", (e) => { e.target.value = formatCardNumber(e.target.value); });
  el.cardExpiry.addEventListener("input", (e) => { e.target.value = formatExpiry(e.target.value); });
  el.cardCvv.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4); });

  // Close modals with Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart(); closeLogin(); closeProfile();
    }
  });
}

/* ---------------- INIT ---------------- */
function init() {
  renderCategories();
  renderProducts();
  renderCart();
  renderUserHeader();
  setPayMethod("tarjeta");
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
