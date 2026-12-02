const request = require("supertest");
const bcrypt = require("bcryptjs");
const fs = require("fs/promises");
const path = require("path");
const app = require("../app");
const { sequelize, User, Category, Product, Order, OrderItem } = require("../models");

beforeAll(async () => {
  await sequelize.sync({ force: true });
  await User.create({
    fullName: "Test Customer",
    email: "customer@test.com",
    password: await bcrypt.hash("Password123", 12),
    role: "customer"
  });
  await User.create({
    fullName: "Test Admin",
    email: "admin@test.com",
    password: await bcrypt.hash("Admin123!", 12),
    role: "admin"
  });
  await Category.create({ id: 1, name: "Electronics", description: "Test category" });
  await Product.bulkCreate([
    {
      name: "Phone",
      description: "Test phone",
      price: 500,
      image: "phone.jpg",
      stockQuantity: 5,
      categoryId: 1,
      isFeatured: true
    },
    {
      name: "Laptop",
      description: "Test laptop",
      price: 1000,
      image: "laptop.jpg",
      stockQuantity: 1,
      categoryId: 1,
      isFeatured: false
    }
  ]);
});
afterAll(() => sequelize.close());

test("registers a customer", async () => {
  const res = await request(app).post("/api/auth/register").send({
    fullName: "New Customer",
    email: "new@test.com",
    password: "Password123",
    confirmPassword: "Password123"
  });
  expect(res.status).toBe(201);
  expect(res.body.token).toBeTruthy();
  expect(res.body.user.password).toBeUndefined();
});

test("rejects duplicate registration", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ fullName: "Other", email: "customer@test.com", password: "Password123" });
  expect(res.status).toBe(409);
});

test("logs in and returns JWT", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
});

test("retrieves and filters products", async () => {
  const all = await request(app).get("/api/products");
  expect(all.status).toBe(200);
  expect(all.body.products.length).toBe(2);
  const filtered = await request(app).get("/api/products?search=Phone&sort=price-asc");
  expect(filtered.body.products[0].name).toBe("Phone");
});

test("customers can save phone and delivery details to their profile", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  const res = await request(app)
    .put("/api/users/profile")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({
      fullName: "Test Customer",
      email: "customer@test.com",
      phoneCountryCode: "+265",
      phoneNumber: "0888 123 456",
      deliveryAddress: "1 Test Street",
      city: "Test City"
    });

  expect(res.status).toBe(200);
  expect(res.body.phoneCountryCode).toBe("+265");
  expect(res.body.phoneNumber).toBe("0888123456");
  expect(res.body.deliveryAddress).toBe("1 Test Street");
  expect(res.body.city).toBe("Test City");
});

test("creates an order and reduces stock", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  await request(app)
    .put("/api/users/profile")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({
      fullName: "Test Customer",
      email: "customer@test.com",
      phoneCountryCode: "+265",
      phoneNumber: "0888 123 456",
      deliveryAddress: "1 Test Street",
      city: "Test City"
    });
  const res = await request(app)
    .post("/api/orders")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({
      items: [{ productId: 1, quantity: 2 }]
    });
  expect(res.status).toBe(201);
  expect(Number(res.body.totalAmount)).toBe(1000);
  expect(res.body.phoneNumber).toBe("+265 888123456");
  expect(res.body.deliveryAddress).toBe("1 Test Street, Test City");
  const phone = await Product.findByPk(1);
  expect(phone.stockQuantity).toBe(3);
});

test("rejects insufficient stock", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  const res = await request(app)
    .post("/api/orders")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({
      phoneNumber: "5551234",
      phoneCountryCode: "+1",
      deliveryAddress: "1 Test Street",
      city: "Test City",
      items: [{ productId: 2, quantity: 5 }]
    });
  expect(res.status).toBe(409);
});

test("requires admin authorization", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  const res = await request(app)
    .get("/api/admin/dashboard")
    .set("Authorization", `Bearer ${login.body.token}`);
  expect(res.status).toBe(403);
});

test("allows an admin to upload and serve a product image", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@test.com", password: "Admin123!" });
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const res = await request(app)
    .post("/api/admin/products")
    .set("Authorization", `Bearer ${login.body.token}`)
    .field("name", "Uploaded product")
    .field("description", "A product with an uploaded image")
    .field("price", "25.50")
    .field("stockQuantity", "4")
    .field("categoryId", "1")
    .field("isFeatured", "false")
    .attach("image", png, { filename: "product.png", contentType: "image/png" });

  expect(res.status).toBe(201);
  expect(res.body.image).toMatch(/^\/uploads\/[a-f0-9]+\.png$/);
  const image = await request(app).get(res.body.image);
  expect(image.status).toBe(200);
  expect(image.headers["content-type"]).toContain("image/png");
  await fs.unlink(path.join(__dirname, "..", "uploads", path.basename(res.body.image)));
});

test("rejects unsupported product image types", async () => {
  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@test.com", password: "Admin123!" });
  const res = await request(app)
    .post("/api/admin/products")
    .set("Authorization", `Bearer ${login.body.token}`)
    .attach("image", Buffer.from("not an image"), {
      filename: "product.txt",
      contentType: "text/plain"
    });

  expect(res.status).toBe(400);
  expect(res.body.message).toMatch(/JPEG, PNG or WebP/);
});

test("admin can view order items and customer delivery details", async () => {
  const order = await Order.create({
    userId: 1,
    orderNumber: "SE-DETAILS",
    totalAmount: 29.99,
    deliveryAddress: "1 Test Street, Test City",
    phoneNumber: "5559876",
    paymentMethod: "Cash on Delivery",
    paymentStatus: "pending",
    orderStatus: "processing"
  });
  await OrderItem.create({
    orderId: order.id,
    productId: 1,
    quantity: 2,
    unitPrice: 10,
    subtotal: 20
  });
  const admin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@test.com", password: "Admin123!" });
  const res = await request(app)
    .get(`/api/admin/orders/${order.id}`)
    .set("Authorization", `Bearer ${admin.body.token}`);

  expect(res.status).toBe(200);
  expect(res.body.User.fullName).toBe("Test Customer");
  expect(res.body.phoneNumber).toBe("5559876");
  expect(res.body.deliveryAddress).toBe("1 Test Street, Test City");
  expect(res.body.items[0].quantity).toBe(2);
  expect(res.body.items[0].Product.name).toBe("Phone");
});

test("prevents a customer from accessing another customer's order", async () => {
  const admin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@test.com", password: "Admin123!" });
  const customer = await request(app)
    .post("/api/auth/login")
    .send({ email: "customer@test.com", password: "Password123" });
  const order = await Order.create({
    userId: 2,
    orderNumber: "SE-OTHER",
    totalAmount: 10,
    deliveryAddress: "Secret address",
    phoneNumber: "123",
    paymentMethod: "Cash on Delivery",
    paymentStatus: "pending",
    orderStatus: "pending"
  });
  const res = await request(app)
    .get(`/api/orders/${order.id}`)
    .set("Authorization", `Bearer ${customer.body.token}`);
  expect(res.status).toBe(403);
});
