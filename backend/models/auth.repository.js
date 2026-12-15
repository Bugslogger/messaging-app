module.exports = (connection) => ({
  lockSubject(transaction, key) {
    return connection.query("SELECT pg_advisory_xact_lock(hashtextextended(:key, 17))", { replacements: { key }, transaction });
  },
  async revokeUserDevices(transaction, userId, now) {
    // Namespace is already validated and fixed on every pooled connection.
    await connection.query("UPDATE sessions SET revoked_at = :now WHERE device_id IN (SELECT id FROM devices WHERE user_id = :userId) AND revoked_at IS NULL", { replacements: { userId, now }, transaction });
    await connection.query("UPDATE devices SET status = 'revoked' WHERE user_id = :userId", { replacements: { userId }, transaction });
    await connection.query("DELETE FROM prekeys WHERE device_id IN (SELECT id FROM devices WHERE user_id = :userId)", { replacements: { userId }, transaction });
  },
});
