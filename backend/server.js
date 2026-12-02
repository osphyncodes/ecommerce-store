require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const app = require("./app");
const { sequelize } = require("./models");
const runMigrations = require("./migrations/run");
const port = Number(process.env.PORT || 3000);

async function start() {
  await sequelize.authenticate();
  await sequelize.sync();
  await runMigrations(sequelize);
  app.listen(port, () => console.log(`ShopEase is running at http://localhost:${port}`));
}
start().catch((error) => {
  console.error("Unable to start ShopEase:", error.message);
  process.exit(1);
});
