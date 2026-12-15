const React = require("react");
const { NavigationContainer } = require("@react-navigation/native");
const { createNativeStackNavigator } = require("@react-navigation/native-stack");
const Welcome = require("../view/welcome");

const Stack = createNativeStackNavigator();
module.exports = () => React.createElement(NavigationContainer, null,
  React.createElement(Stack.Navigator, null,
    React.createElement(Stack.Screen, { name: "Welcome", component: Welcome, options: { title: "Messaging Platform" } })));
