const { configureStore } = require("@reduxjs/toolkit");
const session = require("./slices/session").default;
module.exports = { default: configureStore({ reducer: { session } }) };
