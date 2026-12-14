const { createSlice } = require("@reduxjs/toolkit");
const slice = createSlice({ name: "session", initialState: { accessToken: null, deviceId: null }, reducers: { signedOut: () => ({ accessToken: null, deviceId: null }) } });
module.exports = { default: slice.reducer, actions: slice.actions };
