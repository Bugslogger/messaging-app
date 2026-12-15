const React = require("react");
const { Provider } = require("react-redux");
const { SafeAreaProvider } = require("react-native-safe-area-context");
const { QueryClient, QueryClientProvider } = require("@tanstack/react-query");
const store = require("./redux/store").default;
const AppRouter = require("./routes/app-router");

const queryClient = new QueryClient();

const App = () => React.createElement(Provider, { store },
  React.createElement(QueryClientProvider, { client: queryClient },
    React.createElement(SafeAreaProvider, null, React.createElement(AppRouter))));
module.exports = { default: App };
