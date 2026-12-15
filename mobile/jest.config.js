module.exports = {
  preset: "react-native",
  testMatch: ["**/tests/**/*.test.js"],
  transformIgnorePatterns: ["node_modules/(?!((jest-)?react-native|@react-native(-community)?|immer)/)"],
};
