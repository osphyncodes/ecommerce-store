document.addEventListener("DOMContentLoaded", async () => {
  ShopEase.shell();
  ShopEase.footer();
  let page = 1;
  const params = new URLSearchParams(location.search);
  document.querySelector("#search").value = params.get("q") || "";
  document.querySelector("#category").value = params.get("category") || "";
  async function load() {
    const q = new URLSearchParams({
      page,
      limit: 12,
      search: document.querySelector("#search").value,
      category: document.querySelector("#category").value,
      sort: document.querySelector("#sort").value,
      maxPrice: document.querySelector("#maxPrice").value
    });
    try {
      const [data, cats] = await Promise.all([
        ShopEase.request("/products?" + q),
        ShopEase.request("/categories")
      ]);
      const select = document.querySelector("#category");
      if (!select.options.length || select.options.length === 1)
        select.insertAdjacentHTML(
          "beforeend",
          cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")
        );
      if (params.get("category")) select.value = params.get("category");
      document.querySelector("#product-list").innerHTML =
        data.products.map(ShopEase.productCard).join("") ||
        '<div class="empty">No products match these filters.</div>';
      ShopEase.bindAddButtons(document.querySelector("#product-list"));
      document.querySelector("#pagination").innerHTML = Array.from(
        { length: data.pagination.pages },
        (_, i) =>
          `<button class="${i + 1 === page ? "active" : ""}" data-page="${i + 1}">${i + 1}</button>`
      ).join("");
      document.querySelectorAll("[data-page]").forEach(
        (b) =>
          (b.onclick = () => {
            page = Number(b.dataset.page);
            load();
            scrollTo({ top: 0, behavior: "smooth" });
          })
      );
    } catch (e) {
      ShopEase.toast(e.message);
    }
  }
  ["search", "category", "sort", "maxPrice"].forEach((id) =>
    document.querySelector("#" + id).addEventListener(id === "search" ? "input" : "change", () => {
      page = 1;
      load();
    })
  );
  load();
});
