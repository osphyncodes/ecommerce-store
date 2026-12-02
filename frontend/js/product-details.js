document.addEventListener("DOMContentLoaded", async () => {
  ShopEase.shell();
  ShopEase.footer();
  const id = new URLSearchParams(location.search).get("id");
  if (!id) {
    document.querySelector("#product-detail").innerHTML =
      '<div class="empty">Product not found.</div>';
    return;
  }
  try {
    const p = await ShopEase.request("/products/" + id);
    document.querySelector("#product-detail").innerHTML =
      `<div class="detail-image"><img src="${p.image}" alt="${p.name}"></div><div class="detail-copy"><span class="eyebrow">${p.Category?.name || "ShopEase"}</span><h1>${p.name}</h1><div class="price">${ShopEase.money(p.price)}</div><p>${p.description}</p><p><strong>Availability:</strong> ${p.stockQuantity > 0 ? p.stockQuantity + " in stock" : "Out of stock"}</p><div class="qty"><button id="minus">−</button><span id="quantity">1</span><button id="plus">+</button></div><br><button class="btn btn-primary" id="add-detail" ${p.stockQuantity < 1 ? "disabled" : ""}>Add to Cart</button></div>`;
    let quantity = 1;
    const quantityEl = document.querySelector("#quantity");
    document.querySelector("#minus").onclick = () => {
      quantity = Math.max(1, quantity - 1);
      quantityEl.textContent = quantity;
    };
    document.querySelector("#plus").onclick = () => {
      quantity = Math.min(p.stockQuantity, quantity + 1);
      quantityEl.textContent = quantity;
    };
    document.querySelector("#add-detail").onclick = () => ShopEase.addToCart(p, quantity);
    const related = await ShopEase.request(
      "/products?limit=4" + (p.Category ? `&category=${p.categoryId}` : "")
    );
    document.querySelector("#related").innerHTML =
      related.products
        .filter((x) => x.id !== p.id)
        .slice(0, 4)
        .map(ShopEase.productCard)
        .join("") || '<div class="empty">No related products</div>';
    ShopEase.bindAddButtons(document.querySelector("#related"));
  } catch (e) {
    document.querySelector("#product-detail").innerHTML = `<div class="empty">${e.message}</div>`;
  }
});
