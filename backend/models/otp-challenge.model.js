module.exports = (connection, types) => connection.define("OtpChallenge", {
  id: { type: types.UUID, primaryKey: true, defaultValue: types.UUIDV4 },
  phone_e164: { type: types.STRING(20), allowNull: false },
  protected_verifier: { type: types.TEXT, allowNull: false },
  request_ip_hash: types.TEXT,
  attempts: { type: types.INTEGER, allowNull: false, defaultValue: 0 },
  delivered_at: types.DATE,
  expires_at: { type: types.DATE, allowNull: false },
  consumed_at: types.DATE,
  created_at: { type: types.DATE, allowNull: false, defaultValue: types.NOW },
}, { tableName: "otp_challenges", timestamps: false });
