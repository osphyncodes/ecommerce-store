document.addEventListener("DOMContentLoaded", async () => {
  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return entities[character];
    });
  const user = ShopEase.getUser();
  if (!ShopEase.getToken() || user?.role !== "admin") {
    location.href = "/login.html";
    return;
  }

  document.querySelector("#admin-logout")?.addEventListener("click", (event) => {
    event.preventDefault();
    ShopEase.logout();
  });

  const path = location.pathname;
  try {
    if (path.includes("dashboard")) {
      const data = await ShopEase.request("/admin/dashboard");
      document.querySelector("#stats").innerHTML = [
        ["Customers", data.customers],
        ["Products", data.products],
        ["Categories", data.categories],
        ["Orders", data.orders]
      ]
        .map(
          ([label, value]) =>
            `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`
        )
        .join("");
    } else if (path.includes("categories")) {
      async function loadCategories() {
        const categories = await ShopEase.request("/categories");
        document.querySelector("#admin-content").innerHTML = `
          <div class="table-wrap"><table><thead><tr><th>Name</th><th>Description</th><th></th></tr></thead>
          <tbody>${categories
            .map(
              (category) => `<tr><td>${category.name}</td><td>${category.description || ""}</td>
          <td><button class="icon-btn" data-delete-category="${category.id}" style="color:#b42318">Delete</button></td></tr>`
            )
            .join("")}</tbody></table></div>`;
        document.querySelectorAll("[data-delete-category]").forEach((button) => {
          button.onclick = async () => {
            if (confirm("Delete this category?")) {
              await ShopEase.request("/admin/categories/" + button.dataset.deleteCategory, {
                method: "DELETE"
              });
              await loadCategories();
            }
          };
        });
      }
      document.querySelector("#category-form").onsubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        await ShopEase.request("/admin/categories", { method: "POST", body: JSON.stringify(data) });
        event.currentTarget.reset();
        await loadCategories();
      };
      await loadCategories();
    } else if (path.includes("order-details")) {
      const orderId = new URLSearchParams(location.search).get("id");
      const content = document.querySelector("#admin-content");
      if (!orderId) {
        content.innerHTML = '<div class="empty">Order reference is missing.</div>';
      } else {
        const order = await ShopEase.request(`/admin/orders/${encodeURIComponent(orderId)}`);
        const subtotal = order.items.reduce(
          (sum, item) => sum + Number(item.unitPrice) * item.quantity,
          0
        );
        const delivery = Math.max(0, Number(order.totalAmount) - subtotal);
        content.innerHTML = `
          <p><a href="/admin/orders.html">← Back to orders</a></p>
          <div class="order-detail-layout">
            <section>
              <div class="section-heading">
                <div><span class="eyebrow">Order ${escapeHtml(order.orderNumber)}</span><h2>Items to pack</h2></div>
                <span>${new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <div class="summary">
                ${
                  order.items
                    .map(
                      (item) => `
                      <article class="order-item">
                        <img src="${escapeHtml(item.Product?.image || "")}" alt="${escapeHtml(item.Product?.name || "Product")}">
                        <div><strong>${escapeHtml(item.Product?.name || "Product")}</strong><p>Quantity: ${item.quantity}</p></div>
                        <strong>${ShopEase.money(item.subtotal)}</strong>
                      </article>`
                    )
                    .join("") || '<div class="empty">This order has no items.</div>'
                }
                <div class="summary-row"><span>Items subtotal</span><strong>${ShopEase.money(subtotal)}</strong></div>
                <div class="summary-row"><span>Delivery</span><strong>${delivery ? ShopEase.money(delivery) : "Free"}</strong></div>
                <div class="summary-row summary-total"><span>Order total</span><strong>${ShopEase.money(order.totalAmount)}</strong></div>
              </div>
            </section>
            <aside class="summary order-customer">
              <span class="eyebrow">Customer delivery</span>
              <h2>${escapeHtml(order.User?.fullName || "Customer")}</h2>
              <p><strong>Email</strong><br>${escapeHtml(order.User?.email || "Not available")}</p>
              <p><strong>Phone</strong><br>${escapeHtml(order.phoneNumber)}</p>
              <p><strong>Delivery address</strong><br>${escapeHtml(order.deliveryAddress)}</p>
              <hr>
              <p><strong>Order status</strong><br>${escapeHtml(order.orderStatus)}</p>
              <p><strong>Payment</strong><br>${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</p>
            </aside>
          </div>`;
      }
    } else if (path.includes("orders")) {
      const orders = await ShopEase.request("/admin/orders");
      document.querySelector("#admin-content").innerHTML = `
        <div class="table-wrap"><table><thead><tr><th>Reference</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>${orders
          .map(
            (
              order
            ) => `<tr><td>${escapeHtml(order.orderNumber)}</td><td>${escapeHtml(order.User?.fullName || "Customer")}</td>
        <td>${ShopEase.money(order.totalAmount)}</td><td><select data-status="${order.id}">
        ${["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => `<option ${order.orderStatus === status ? "selected" : ""}>${status}</option>`).join("")}
        </select></td><td><a class="btn btn-outline" href="/admin/order-details.html?id=${encodeURIComponent(order.id)}">View</a></td></tr>`
          )
          .join("")}</tbody></table></div>`;
      document.querySelectorAll("[data-status]").forEach((select) => {
        select.onchange = async () => {
          await ShopEase.request("/admin/orders/" + select.dataset.status + "/status", {
            method: "PATCH",
            body: JSON.stringify({ orderStatus: select.value })
          });
          ShopEase.toast("Order status updated");
        };
      });
    } else if (path.includes("products")) {
      async function loadProducts() {
        const data = await ShopEase.request("/products?limit=50");
        document.querySelector("#admin-content").innerHTML = `
          <div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Category</th><th></th></tr></thead>
          <tbody>${data.products
            .map(
              (
                product
              ) => `<tr><td>${product.name}</td><td>${ShopEase.money(product.price)}</td><td>${product.stockQuantity}</td>
          <td>${product.Category?.name || ""}</td><td><button class="icon-btn" data-delete="${product.id}" style="color:#b42318">Delete</button></td></tr>`
            )
            .join("")}</tbody></table></div>`;
        document.querySelectorAll("[data-delete]").forEach((button) => {
          button.onclick = async () => {
            if (confirm("Delete this product?")) {
              await ShopEase.request("/admin/products/" + button.dataset.delete, {
                method: "DELETE"
              });
              await loadProducts();
            }
          };
        });
      }

      document.querySelector("#new-product").onclick = async () => {
        const categories = await ShopEase.request("/categories");
        const modal = document.createElement("dialog");
        modal.style.cssText =
          "border:0;border-radius:12px;padding:24px;width:min(520px,calc(100% - 30px))";
        modal.innerHTML = `<form id="product-form"><h2>Add product</h2>
          <div class="form-group"><label>Name</label><input class="form-control" name="name" required></div>
          <div class="checkout-grid"><div class="form-group"><label>Price</label><input class="form-control" name="price" type="number" step=".01" required></div>
          <div class="form-group"><label>Stock</label><input class="form-control" name="stockQuantity" type="number" required></div></div>
          <div class="form-group"><label>Category</label><select class="form-control" name="categoryId" required>${categories.map((category) => `<option value="${category.id}">${category.name}</option>`).join("")}</select></div>
          <div class="form-group"><label>Product image (JPEG, PNG or WebP, max 5 MB)</label><input class="form-control" name="image" type="file" accept="image/jpeg,image/png,image/webp" required></div>
          <div class="form-group"><label>Description</label><textarea class="form-control" name="description" required></textarea></div>
          <div class="form-group"><label><input type="checkbox" name="isFeatured"> Featured</label></div>
          <button class="btn btn-primary" type="submit">Create product</button></form>`;
        document.body.appendChild(modal);
        modal.showModal();
        modal.querySelector("form").onsubmit = async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const button = form.querySelector('button[type="submit"]');
          const formData = new FormData(form);
          formData.set("isFeatured", String(formData.has("isFeatured")));
          button.disabled = true;
          button.textContent = "Uploading...";
          try {
            await ShopEase.request("/admin/products", { method: "POST", body: formData });
            modal.close();
            modal.remove();
            await loadProducts();
          } catch (error) {
            ShopEase.toast(error.message);
            button.disabled = false;
            button.textContent = "Create product";
          }
        };
      };
      await loadProducts();
    }
  } catch (error) {
    const content = document.querySelector("#admin-content");
    if (content) content.innerHTML = `<div class="empty">${error.message}</div>`;
    ShopEase.toast(error.message);
  }
});
