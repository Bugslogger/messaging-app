const axios = require("axios");
const { Platform } = require("react-native");
const { getApiUrl } = require("../utils/api-url");
const api = axios.create({ baseURL: getApiUrl(Platform.OS, __DEV__), timeout: 10000, headers: { "Content-Type": "application/json" } });
api.interceptors.request.use((config) => {
  if (!config.baseURL) throw new Error("Configure the production HTTPS API endpoint before release");
  return config;
});
module.exports = api;
