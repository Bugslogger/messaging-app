module.exports = (connection, types) => connection.define("Session", {
  id: { type: types.UUID, primaryKey: true, defaultValue: types.UUIDV4 },
  device_id: { type: types.UUID, allowNull: false },
  refresh_hash: { type: types.TEXT, allowNull: false },
  token_family: { type: types.UUID, allowNull: false },
  expires_at: { type: types.DATE, allowNull: false },
  revoked_at: types.DATE,
  rotated_at: types.DATE,
  replaced_by_id: types.UUID,
  created_at: { type: types.DATE, allowNull: false, defaultValue: types.NOW },
}, { tableName: "sessions", timestamps: false });
