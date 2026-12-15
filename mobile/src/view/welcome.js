const React = require("react");
const { Text, View } = require("react-native");

module.exports = () => React.createElement(View, { style: { flex: 1, padding: 24, justifyContent: "center" } },
  React.createElement(Text, { accessibilityRole: "header", style: { fontSize: 24 } }, "Messaging Platform"),
  React.createElement(Text, null, "Private messaging is being prepared."));
