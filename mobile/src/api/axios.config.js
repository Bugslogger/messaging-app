const axios = require("axios");
module.exports = axios.create({ baseURL: "http://localhost:4000", timeout: 10000, headers: { "Content-Type": "application/json" } });
