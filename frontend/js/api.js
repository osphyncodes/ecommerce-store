window.ShopEase = (() => {
  const API = "/api";
  const phoneCountryCodes = [
    ["Malawi", "+265"],
    ["United States", "+1"],
    ["Canada", "+1"],
    ["United Kingdom", "+44"],
    ["Australia", "+61"],
    ["New Zealand", "+64"],
    ["Ireland", "+353"],
    ["South Africa", "+27"],
    ["Zambia", "+260"],
    ["Tanzania", "+255"],
    ["Mozambique", "+258"],
    ["Zimbabwe", "+263"],
    ["Kenya", "+254"],
    ["Uganda", "+256"],
    ["Rwanda", "+250"],
    ["Burundi", "+257"],
    ["Democratic Republic of the Congo", "+243"],
    ["Angola", "+244"],
    ["Botswana", "+267"],
    ["Lesotho", "+266"],
    ["Namibia", "+264"],
    ["Eswatini", "+268"],
    ["Nigeria", "+234"],
    ["Ghana", "+233"],
    ["Ethiopia", "+251"],
    ["Egypt", "+20"],
    ["Morocco", "+212"],
    ["India", "+91"],
    ["Pakistan", "+92"],
    ["Bangladesh", "+880"],
    ["China", "+86"],
    ["Japan", "+81"],
    ["South Korea", "+82"],
    ["Singapore", "+65"],
    ["Malaysia", "+60"],
    ["Indonesia", "+62"],
    ["Philippines", "+63"],
    ["Thailand", "+66"],
    ["United Arab Emirates", "+971"],
    ["Saudi Arabia", "+966"],
    ["Germany", "+49"],
    ["France", "+33"],
    ["Italy", "+39"],
    ["Spain", "+34"],
    ["Portugal", "+351"],
    ["Netherlands", "+31"],
    ["Belgium", "+32"],
    ["Switzerland", "+41"],
    ["Sweden", "+46"],
    ["Norway", "+47"],
    ["Denmark", "+45"],
    ["Finland", "+358"],
    ["Brazil", "+55"],
    ["Mexico", "+52"],
    ["Argentina", "+54"],
    ["Chile", "+56"],
    ["Turkey", "+90"]
  ];

  function populatePhoneCountryCodes(select, selectedCode = "") {
    const options = phoneCountryCodes
      .map(([country, code]) => `<option value="${code}">${country} (${code})</option>`)
      .join("");
    const savedOption =
      selectedCode && !phoneCountryCodes.some(([, code]) => code === selectedCode)
        ? `<option value="${selectedCode}">Saved country code (${selectedCode})</option>`
        : "";
    select.innerHTML = `<option value="">Select country code</option>${savedOption}${options}`;
    select.value = selectedCode;
  }

  function getToken() {
    return localStorage.getItem("shopease_token");
  }
  function getUser() {
    try {
      return JSON.parse(localStorage.getItem("shopease_user"));
    } catch (_) {
      return null;
    }
  }
  async function request(path, options = {}) {
    const isFormData = options.body instanceof FormData;
    const headers = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {})
    };
    if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
    const response = await fetch(API + path, { ...options, headers });
    let data;
    try {
      data = await response.json();
    } catch (_) {
      data = {};
    }
    if (!response.ok) throw new Error(data.message || "The request could not be completed");
    return data;
  }
  function logout() {
    localStorage.removeItem("shopease_token");
    localStorage.removeItem("shopease_user");
    location.href = "/login.html";
  }
  function saveAuth(data) {
    localStorage.setItem("shopease_token", data.token);
    localStorage.setItem("shopease_user", JSON.stringify(data.user));
  }
  function toast(message) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2600);
  }
  function money(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
      Number(value)
    );
  }
  function cart() {
    try {
      return JSON.parse(localStorage.getItem("shopease_cart")) || [];
    } catch (_) {
      return [];
    }
  }
  function saveCart(items) {
    localStorage.setItem("shopease_cart", JSON.stringify(items));
    updateCartCount();
  }
  function updateCartCount() {
    document
      .querySelectorAll("[data-cart-count]")
      .forEach((el) => (el.textContent = cart().reduce((n, i) => n + Number(i.quantity), 0)));
  }
  function addToCart(product, quantity = 1) {
    const items = cart();
    const found = items.find((i) => i.productId === product.id);
    const next = found
      ? Math.min(Number(found.quantity) + quantity, product.stockQuantity)
      : quantity;
    if (found) found.quantity = next;
    else
      items.push({
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        stockQuantity: product.stockQuantity,
        quantity
      });
    saveCart(items);
    toast(`${product.name} added to cart`);
  }
  function shell(active = "") {
    const user = getUser();
    document.querySelector("#navbar").innerHTML = `
      <div class="topbar"><div class="container"><span>Free delivery on orders over $100</span><span>Cash on Delivery available</span></div></div>
      <div class="navbar"><div class="container nav-inner">
        <a class="brand" href="/"><span class="brand-mark">S</span><span>ShopEase</span></a>
        <form class="nav-search" id="nav-search"><input name="q" placeholder="Search products..." aria-label="Search"><button>Search</button></form>
        <div class="nav-actions">
          <a class="icon-btn" href="/cart.html">Cart <span class="badge" data-cart-count>0</span></a>
          ${user ? `<a class="icon-btn" href="${user.role === "admin" ? "/admin/dashboard.html" : "/account.html"}"><span class="label">${user.fullName.split(" ")[0]}</span></a>` : `<a class="icon-btn" href="/login.html">Account</a>`}
        </div>
      </div></div>`;
    document.querySelector("#nav-search")?.addEventListener("submit", (e) => {
      e.preventEvent?.();
      e.preventDefault();
      location.href = `/products.html?q=${encodeURIComponent(new FormData(e.currentTarget).get("q") || "")}`;
    });
    updateCartCount();
  }
  function footer() {
    const el = document.querySelector("#footer");
    if (el)
      el.innerHTML = `<div class="container"><div class="footer-grid"><div><h3>ShopEase</h3><p>Your reliable destination for everyday essentials and modern favorites.</p></div><div><h3>Shop</h3><p><a href="/products.html">All Products</a></p><p><a href="/cart.html">Shopping Cart</a></p></div><div><h3>Account</h3><p><a href="/account.html">My Account</a></p><p><a href="/login.html">Sign In</a></p></div><div><h3>Contact</h3><p>hello@shopease.com</p><p>+1 555 010 2026</p></div></div><div class="footer-bottom">© 2026 ShopEase. All rights reserved.</div></div>`;
  }
  function productCard(p) {
    return `<article class="product-card"><a href="/product-details.html?id=${p.id}"><div class="product-image"><img src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=700'"></div></a><div class="product-info"><span class="product-category">${p.Category?.name || "Featured"}</span><h3 class="product-name"><a href="/product-details.html?id=${p.id}">${p.name}</a></h3><div class="price-row"><span class="price">${money(p.price)}</span><span class="stock">${p.stockQuantity > 0 ? "In stock" : "Out of stock"}</span></div><div class="card-actions"><a class="btn btn-outline" href="/product-details.html?id=${p.id}">Details</a><button class="btn btn-primary" data-add="${p.id}" ${p.stockQuantity < 1 ? "disabled" : ""}>Add to Cart</button></div></div></article>`;
  }
  function bindAddButtons(container = document) {
    container.querySelectorAll("[data-add]").forEach((button) =>
      button.addEventListener("click", async () => {
        try {
          const product = await request(`/products/${button.dataset.add}`);
          addToCart(product);
        } catch (e) {
          toast(e.message);
        }
      })
    );
  }
  return {
    API,
    request,
    getToken,
    getUser,
    logout,
    saveAuth,
    toast,
    money,
    cart,
    saveCart,
    updateCartCount,
    addToCart,
    shell,
    footer,
    populatePhoneCountryCodes,
    productCard,
    bindAddButtons
  };
})();
