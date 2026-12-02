const deliveryDetails = require("./20261202-add-user-delivery-details");

async function runMigrations(sequelize) {
  await deliveryDetails.up(sequelize.getQueryInterface());
}

module.exports = runMigrations;
