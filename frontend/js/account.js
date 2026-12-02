document.addEventListener("DOMContentLoaded", async () => {
  ShopEase.shell();
  ShopEase.footer();
  if (!ShopEase.getToken()) {
    location.href = "/login.html?next=/account.html";
    return;
  }
  document.querySelector("#logout").onclick = () => ShopEase.logout();
  try {
    const [profile, orders] = await Promise.all([
      ShopEase.request("/users/profile"),
      ShopEase.request("/orders/my-orders")
    ]);
    document.querySelector("[name=fullName]").value = profile.fullName;
    document.querySelector("[name=email]").value = profile.email;
    ShopEase.populatePhoneCountryCodes(
      document.querySelector("#profile-country-code"),
      profile.phoneCountryCode || ""
    );
    document.querySelector("[name=phoneNumber]").value = profile.phoneNumber || "";
    document.querySelector("[name=deliveryAddress]").value = profile.deliveryAddress || "";
    document.querySelector("[name=city]").value = profile.city || "";
    document.querySelector("#orders").innerHTML = orders.length
      ? orders
          .map(
            (o) =>
              `<div style="border-bottom:1px solid var(--line);padding:10px 0"><strong>${o.orderNumber}</strong><br><span>${ShopEase.money(o.totalAmount)} · ${o.orderStatus}</span><br><a href="/order-success.html" style="color:var(--blue)">View details</a></div>`
          )
          .join("")
      : "<p>No previous orders.</p>";
    document.querySelector("#profile-form").onsubmit = async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      try {
        const data = Object.fromEntries(new FormData(form));
        const updated = await ShopEase.request("/users/profile", {
          method: "PUT",
          body: JSON.stringify(data)
        });
        const auth = ShopEase.getUser();
        ShopEase.saveAuth({ token: ShopEase.getToken(), user: { ...auth, ...updated } });
        ShopEase.toast("Profile updated");
      } catch (err) {
        form.querySelector(".error").textContent = err.message;
      }
    };
  } catch (e) {
    if (e.message.includes("Authentication")) ShopEase.logout();
    else ShopEase.toast(e.message);
  }
});
