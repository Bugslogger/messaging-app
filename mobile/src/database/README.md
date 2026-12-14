# Mobile database boundary

SQLite migrations and repositories belong here. The database will contain local conversation/message projections, outbox entries, sync cursors and receipt state. Private keys and refresh secrets must use native Keychain/Keystore integrations and must not be stored in Redux or AsyncStorage.
