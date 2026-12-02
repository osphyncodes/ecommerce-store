document.addEventListener("DOMContentLoaded", () => {
  ShopEase.footer();
  const register = document.querySelector("#register-form");
  if (register)
    register.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const error = form.querySelector(".error");
      const data = Object.fromEntries(new FormData(form));
      error.textContent = "";
      try {
        const result = await ShopEase.request("/auth/register", {
          method: "POST",
          body: JSON.stringify(data)
        });
        ShopEase.saveAuth(result);
        location.href = "/account.html";
      } catch (err) {
        error.textContent = err.message;
      }
    });
  const login = document.querySelector("#login-form");
  if (login)
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const error = form.querySelector(".error");
      error.textContent = "";
      try {
        const data = Object.fromEntries(new FormData(form));
        const result = await ShopEase.request("/auth/login", {
          method: "POST",
          body: JSON.stringify(data)
        });
        ShopEase.saveAuth(result);
        location.href = result.user.role === "admin" ? "/admin/dashboard.html" : "/account.html";
      } catch (err) {
        error.textContent = err.message;
      }
    });
});
