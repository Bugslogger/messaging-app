# ADR 0002: React Native native project foundation

The Android and iOS projects were generated using the React Native Community CLI 15.1.3 with `@react-native-community/template` 0.76.9 (MIT licensed). React Native and React are pinned to 0.76.9 and 18.3.1 to match that template. The generated native code is a starting point, not evidence of a successful native build or proof that the selected version is supported for a production release.

The current release and library compatibility must be re-evaluated before shipping. Signal's upstream [libsignal](https://github.com/signalapp/libsignal) is AGPL-3.0 and states that use outside Signal is unsupported; it is not selected or integrated. Legal review, native binding compatibility, known-answer tests, encrypted SQLite, and LiveKit proof remain open.
