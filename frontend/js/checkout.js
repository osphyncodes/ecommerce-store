document.addEventListener("DOMContentLoaded", async () => {
  ShopEase.shell();
  ShopEase.footer();
  if (!ShopEase.getUser()) {
    location.href = "/login.html?next=/checkout.html";
    return;
  }
  const form = document.querySelector("#checkout-form");
  if (!ShopEase.cart().length) {
    form.innerHTML =
      '<div class="empty"><h3>No items to checkout</h3><a class="btn btn-primary" href="/products.html">Continue Shopping</a></div>';
    return;
  }

  const error = form.querySelector(".error");
  let profile;
  try {
    profile = await ShopEase.request("/users/profile");
  } catch (requestError) {
    if (requestError.message.includes("Authentication")) {
      ShopEase.logout();
      return;
    }
    error.textContent = requestError.message;
    return;
  }

  document.querySelector("[name=fullName]").value = profile.fullName || "";
  document.querySelector("[name=email]").value = profile.email || "";
  ShopEase.populatePhoneCountryCodes(
    document.querySelector("#checkout-country-code"),
    profile.phoneCountryCode || ""
  );
  document.querySelector("[name=phoneNumber]").value = profile.phoneNumber || "";
  document.querySelector("[name=deliveryAddress]").value = profile.deliveryAddress || "";
  document.querySelector("[name=city]").value = profile.city || "";

  const items = ShopEase.cart();
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 100 ? 0 : 9.99;
  document.querySelector("#checkout-summary").innerHTML =
    `<h3>Order summary</h3>${items.map((item) => `<div class="summary-row"><span>${item.quantity} × ${item.name}</span><strong>${ShopEase.money(item.price * item.quantity)}</strong></div>`).join("")}<div class="summary-row"><span>Subtotal</span><strong>${ShopEase.money(subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${deliveryFee ? ShopEase.money(deliveryFee) : "Free"}</strong></div><div class="summary-row summary-total"><span>Grand total</span><strong>${ShopEase.money(subtotal + deliveryFee)}</strong></div><p>Payment: <strong>Cash on Delivery</strong></p>`;

  form.onsubmit = async (event) => {
    event.preventDefault();
    error.textContent = "";
    const data = Object.fromEntries(new FormData(form));
    data.items = ShopEase.cart().map((item) => ({
      productId: item.productId,
      quantity: item.quantity
    }));
    const button = form.querySelector("button");
    button.disabled = true;
    button.textContent = "Placing order...";
    try {
      const order = await ShopEase.request("/orders", {
        method: "POST",
        body: JSON.stringify(data)
      });
      ShopEase.saveCart([]);
      localStorage.setItem("shopease_last_order", JSON.stringify(order));
      location.href = "/order-success.html";
    } catch (requestError) {
      error.textContent = requestError.message;
      button.disabled = false;
      button.textContent = "Place Order";
    }
  };
});
