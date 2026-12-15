# P0 compatibility evidence and required proofs

Updated 14 December 2026 (Asia/Calcutta). This records source inspection, not security approval or native build results.

| Area | Evidence | Outstanding acceptance |
|---|---|---|
| React Native | Existing template pins React Native 0.76.9 and React 18.3.1. JavaScript navigation/provider bundle generated successfully. | Native compilation and execution on Android and iOS; evaluate supported release before production. |
| Navigation | react-native-screens 4.4.0 and safe-area-context 4.14.1 are explicit pins. The screens 4.4.0 README documents Fabric support and Android activity restoration setup. The former peer resolution selected screens 4.31.0, beyond the 0.76 Fabric compatibility range. | Native startup, navigation, activity recreation and screen-reader checks. |
| Device secrets | No Keychain/Keystore integration selected or installed. Redux contains only transient session/UI state. | Reviewed library/version/license, platform builds, key persistence, sign-out/deletion behavior and backup exclusions. |
| Message database | No encrypted SQLite implementation is installed. Database and service boundary documents reserve local message history, outbox and sync cursors for SQLite. | Reviewed encrypted SQLite binding/version/license, native builds, restart/outbox proofs and failure with an incorrect database key. |
| Message encryption | Upstream libsignal exposes Java, Swift and TypeScript/Rust interfaces and explicitly describes outside use as unsupported. Its AGPL license and the missing binding decision remain unresolved. No fallback crypto is implemented. | Confirm the product's library/license decision, select reviewed native bindings, build both platforms, run upstream known-answer/interoperability tests, and test key persistence, prekey consumption and identity changes. |
| Calls | Local LiveKit infrastructure exists. The upstream React Native SDK requires react-native-webrtc and platform setup. | Exact reviewed version/license matrix, both native builds, two-device connection, TURN/network checks and separately verified media encryption/key management. |

Sources inspected:

- [React Native environment prerequisites](https://reactnative.dev/docs/set-up-your-environment).
- [react-native-screens 4.4.0 installation](https://github.com/software-mansion/react-native-screens/blob/4.4.0/README.md) and [current compatibility matrix](https://github.com/software-mansion/react-native-screens#supported-react-native-version).
- [libsignal upstream README](https://github.com/signalapp/libsignal/blob/main/README.md) and [license](https://github.com/signalapp/libsignal/blob/main/LICENSE).
- [LiveKit React Native installation](https://github.com/livekit/client-sdk-react-native/blob/main/README.md).

No dependency's README, mock test, JavaScript bundle, CI configuration or server container establishes native interoperability. P1 must remain gated until the recorded native and cryptographic prerequisites have passing evidence.
