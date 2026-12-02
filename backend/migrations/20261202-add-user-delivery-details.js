const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  const columns = await queryInterface.describeTable("users");
  const additions = {
    phoneCountryCode: { type: DataTypes.STRING(5), allowNull: true },
    phoneNumber: { type: DataTypes.STRING(20), allowNull: true },
    deliveryAddress: { type: DataTypes.TEXT, allowNull: true },
    city: { type: DataTypes.STRING, allowNull: true }
  };

  for (const [name, definition] of Object.entries(additions)) {
    if (!columns[name]) await queryInterface.addColumn("users", name, definition);
  }
}

module.exports = { up };
