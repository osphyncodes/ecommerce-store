document.addEventListener("DOMContentLoaded", () => {
  ShopEase.shell();
  ShopEase.footer();
  function render() {
    const items = ShopEase.cart();
    const list = document.querySelector("#cart-items");
    if (!items.length) {
      list.innerHTML =
        '<div class="empty"><h3>Your cart is empty</h3><p>Add a few favorites before checkout.</p><br><a class="btn btn-primary" href="/products.html">Continue Shopping</a></div>';
      document.querySelector("#cart-summary").innerHTML =
        '<h3>Order summary</h3><div class="summary-row"><span>Items</span><strong>0</strong></div><div class="summary-row summary-total"><span>Total</span><strong>$0.00</strong></div>';
      return;
    }
    list.innerHTML = items
      .map(
        (i) =>
          `<article class="cart-item"><img src="${i.image}" alt="${i.name}"><div><strong>${i.name}</strong><p>${ShopEase.money(i.price)} each</p></div><div><div class="qty"><button data-minus="${i.productId}">−</button><span>${i.quantity}</span><button data-plus="${i.productId}">+</button></div><p><strong>${ShopEase.money(i.price * i.quantity)}</strong></p><button class="icon-btn" style="color:#b42318" data-remove="${i.productId}">Remove</button></div></article>`
      )
      .join("");
    const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
    const fee = subtotal >= 100 || subtotal === 0 ? 0 : 9.99;
    document.querySelector("#cart-summary").innerHTML =
      `<h3>Order summary</h3><div class="summary-row"><span>Items (${items.reduce((n, i) => n + i.quantity, 0)})</span><strong>${ShopEase.money(subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${fee ? ShopEase.money(fee) : "Free"}</strong></div><div class="summary-row summary-total"><span>Total</span><strong>${ShopEase.money(subtotal + fee)}</strong></div><br><a class="btn btn-primary" style="width:100%" href="/checkout.html">Proceed to Checkout</a><br><br><a class="btn btn-outline" style="width:100%" href="/products.html">Continue Shopping</a>`;
    document
      .querySelectorAll("[data-minus]")
      .forEach((b) => (b.onclick = () => change(Number(b.dataset.minus), -1)));
    document
      .querySelectorAll("[data-plus]")
      .forEach((b) => (b.onclick = () => change(Number(b.dataset.plus), 1)));
    document.querySelectorAll("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          ShopEase.saveCart(items.filter((i) => i.productId !== Number(b.dataset.remove)));
          render();
        })
    );
  }
  function change(id, delta) {
    const items = ShopEase.cart();
    const i = items.find((x) => x.productId === id);
    if (i) {
      i.quantity = Math.max(1, Math.min(i.stockQuantity, i.quantity + delta));
      ShopEase.saveCart(items);
      render();
    }
  }
  render();
});
