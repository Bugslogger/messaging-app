const { Sequelize, DataTypes } = require("sequelize");
const { url, options } = require("../config/db.config");

// Migrations own the schema. Never call sync() here or during startup.
const connection = new Sequelize(url, options);

module.exports = {
  connection,
  Sequelize,
  user: require("./user.model")(connection, DataTypes),
  device: require("./device.model")(connection, DataTypes),
  session: require("./session.model")(connection, DataTypes),
  otpChallenge: require("./otp-challenge.model")(connection, DataTypes),
};
