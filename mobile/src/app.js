const React = require("react");
const { SafeAreaView, Text } = require("react-native");
const { Provider } = require("react-redux");
const store = require("./redux/store").default;

const App = () => React.createElement(Provider, { store }, React.createElement(SafeAreaView, null, React.createElement(Text, { accessibilityLabel: "P0 status" }, "Messaging Platform")));
module.exports = { default: App };
