module.exports = (connection, DataTypes) => connection.define("User", {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  phone_e164: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  display_name: { type: DataTypes.STRING(120) },
  avatar_ref: { type: DataTypes.TEXT },
  privacy_settings: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  deleted_at: { type: DataTypes.DATE },
}, { tableName: "users", timestamps: false });
