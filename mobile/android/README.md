# Android native project

The project uses the React Native 0.76.9 template. Application code is JavaScript; generated native host files remain Kotlin.

Prerequisites: Node.js 22, JDK 17, Android SDK Platform 35/build tools 35.0.0 and NDK 26.1.10909125. Configure JAVA_HOME and ANDROID_HOME (or an ignored android/local.properties). This checkout's host currently resolves Java 8 and has no detected Android SDK at the standard location.

Install mobile dependencies with `npm ci` from mobile/. From mobile/android/, generate a local debug signing key if app/debug.keystore does not exist:

```text
keytool -genkeypair -keystore app/debug.keystore -storepass android -alias androiddebugkey -keypass android -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10000
```

Run `gradlew.bat assembleDebug --no-daemon -PreactNativeArchitectures=x86_64` on Windows, or `./gradlew assembleDebug --no-daemon -PreactNativeArchitectures=x86_64` on Linux/macOS. The disposable debug key is ignored; release signing must be configured separately outside source control.

The development API defaults to http://10.0.2.2:4000 for the Android emulator; this aliases the host loopback interface. Physical phones require their own development endpoint. Release API requests fail until an HTTPS deployment endpoint is configured. See [Android emulator networking](https://developer.android.com/studio/run/emulator-networking-address).

react-native-screens is pinned to 4.4.0 for the existing 0.76 Fabric template. Passing JavaScript bundling does not establish native runtime compatibility. Native build evidence and blockers are tracked in ../../docs/IMPLEMENTATION_STATUS.md.
