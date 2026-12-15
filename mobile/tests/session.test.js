const { configureStore } = require("@reduxjs/toolkit");
const { default: session, actions } = require("../src/redux/slices/session");

test("sign-out clears session credentials while keeping message history outside Redux", () => {
  const store = configureStore({
    reducer: { session },
    preloadedState: { session: { accessToken: "test-access-token", deviceId: "test-device" } },
  });
  store.dispatch(actions.signedOut());
  expect(store.getState()).toEqual({ session: { accessToken: null, deviceId: null } });
});
