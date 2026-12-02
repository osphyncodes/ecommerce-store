require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const bcrypt = require("bcryptjs");
const { sequelize, User, Category, Product } = require("./models");

const categories = [
  ["Electronics", "Phones, computers and everyday tech"],
  ["Home & Kitchen", "Useful products for every room"],
  ["Fashion", "Clothing and accessories"],
  ["Sports & Outdoors", "Fitness and outdoor essentials"],
  ["Books & Stationery", "Reading and office supplies"]
];
const products = [
  [
    "Wireless Headphones",
    "Premium over-ear headphones with active noise cancellation.",
    89.99,
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    35,
    1,
    true
  ],
  [
    "Smart Watch",
    "A stylish fitness watch with heart-rate and sleep tracking.",
    129.99,
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    24,
    1,
    true
  ],
  [
    "Bluetooth Speaker",
    "Portable speaker with rich sound and 12-hour battery.",
    49.99,
    "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700",
    40,
    1,
    false
  ],
  [
    "Laptop Stand",
    "Adjustable ergonomic aluminum stand for laptops.",
    39.99,
    "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=700",
    28,
    1,
    false
  ],
  [
    "Coffee Maker",
    "Compact programmable coffee maker for fresh mornings.",
    69.99,
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700",
    18,
    2,
    true
  ],
  [
    "Air Fryer",
    "Healthy oil-free cooking with digital controls.",
    99.99,
    "https://images.unsplash.com/photo-1585515320310-259814833e62?w=700",
    20,
    2,
    true
  ],
  [
    "Table Lamp",
    "Modern warm-light desk lamp with dimmer control.",
    34.99,
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",
    32,
    2,
    false
  ],
  [
    "Classic Sneakers",
    "Comfortable everyday sneakers with cushioned soles.",
    59.99,
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    45,
    3,
    true
  ],
  [
    "Leather Backpack",
    "Durable city backpack with padded laptop compartment.",
    79.99,
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
    22,
    3,
    false
  ],
  [
    "Minimal Watch",
    "Elegant analogue watch with a stainless-steel finish.",
    74.99,
    "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=700",
    16,
    3,
    false
  ],
  [
    "Yoga Mat",
    "Non-slip exercise mat with generous cushioning.",
    29.99,
    "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=700",
    50,
    4,
    true
  ],
  [
    "Running Shoes",
    "Lightweight breathable shoes built for daily runs.",
    84.99,
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    30,
    4,
    true
  ],
  [
    "Water Bottle",
    "Insulated reusable bottle that keeps drinks cold.",
    24.99,
    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    60,
    4,
    false
  ],
  [
    "Productivity Journal",
    "A guided 12-week journal for goals and reflection.",
    19.99,
    "https://images.unsplash.com/photo-1544816155-12df9643f363?w=700",
    55,
    5,
    false
  ],
  [
    "Desk Organizer",
    "Modern organizer for pens, notes and devices.",
    27.99,
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=700",
    38,
    5,
    false
  ]
];

async function seed() {
  await sequelize.sync({ force: true });
  for (const [name, description] of categories) await Category.create({ name, description });
  for (const [name, description, price, image, stockQuantity, categoryId, isFeatured] of products) {
    await Product.create({
      name,
      description,
      price,
      image,
      stockQuantity,
      categoryId,
      isFeatured
    });
  }
  await User.create({
    fullName: "Store Administrator",
    email: "admin@shopease.com",
    password: await bcrypt.hash("Admin123!", 12),
    role: "admin"
  });
  await User.create({
    fullName: "Demo Customer",
    email: "customer@shopease.com",
    password: await bcrypt.hash("Customer123!", 12),
    role: "customer"
  });
  console.log("Seeded categories, 15 products and demo accounts");
  await sequelize.close();
}
seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
