require("dotenv").config({
  path: process.env.ENV_FILE || require("path").join(__dirname, "..", ".env")
});
const path = require("path");
const { Sequelize } = require("sequelize");

const dialect = process.env.DB_DIALECT || "sqlite";
let sequelize;

if (dialect === "mysql") {
  sequelize = new Sequelize(
    process.env.DB_NAME || "shopease",
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 3306),
      dialect: "mysql",
      logging: false
    }
  );
} else {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: process.env.DB_STORAGE || path.join(__dirname, "..", "database.sqlite"),
    logging: false
  });
}

module.exports = { sequelize };
