module.exports = [
  { ignores: ["node_modules/**", "android/**", "ios/**", "coverage/**"] },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: { console: "readonly", process: "readonly", __dirname: "readonly", __DEV__: "readonly", setTimeout: "readonly", clearTimeout: "readonly", fetch: "readonly", jest: "readonly", test: "readonly", expect: "readonly", describe: "readonly", afterEach: "readonly", beforeEach: "readonly" },
    },
    rules: { "no-undef": "error", "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], "no-unreachable": "error" },
  },
];
