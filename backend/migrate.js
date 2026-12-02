const { sequelize } = require("./models");
const runMigrations = require("./migrations/run");
async function migrate() {
  await sequelize.sync({ force: process.argv.includes("--reset") });
  await runMigrations(sequelize);
  console.log("Database schema is ready");
  await sequelize.close();
}
migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
