const getApiUrl = (platform, development) => {
  // The Android emulator reaches the development host through this alias.
  if (development) return platform === "android" ? "http://10.0.2.2:4000" : "http://localhost:4000";
  // Deployment must supply an HTTPS endpoint; never ship loopback HTTP.
  return null;
};

module.exports = { getApiUrl };
