module.exports = (connection, types) => connection.define("Device", {
  id: { type: types.UUID, primaryKey: true, defaultValue: types.UUIDV4 },
  user_id: { type: types.UUID, allowNull: false },
  public_identity_key: { type: types.TEXT, allowNull: false },
  label: types.STRING(80),
  status: { type: types.STRING(20), allowNull: false, defaultValue: "active" },
  last_seen_at: types.DATE,
  created_at: { type: types.DATE, allowNull: false, defaultValue: types.NOW },
}, { tableName: "devices", timestamps: false });
