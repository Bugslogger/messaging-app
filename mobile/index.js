const { AppRegistry } = require("react-native");
const App = require("./src/app").default;
const { name } = require("./app.json");
AppRegistry.registerComponent(name, () => App);
