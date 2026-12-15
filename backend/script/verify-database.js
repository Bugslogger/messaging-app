// Use only a dedicated test database. All fixture rows are rolled back.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { run } = require("./migrate");
const { connection, user } = require("../models/db.connect");

const verify = async () => {
  if (process.env.ALLOW_DATABASE_TESTS !== "1") throw new Error("Set ALLOW_DATABASE_TESTS=1 for a dedicated test database");
  // Includes repeat and concurrent deploy verification on real PostgreSQL.
  await Promise.all([run(), run()]);
  const transaction = await connection.transaction();
  try {
    const account = await user.create({ phone_e164: "+1555" + Date.now().toString().slice(-7), display_name: "P0 verification" }, { transaction });
    assert.match(account.id, /^[0-9a-f-]{36}$/);
    const loaded = await user.findByPk(account.id, { transaction });
    assert.equal(loaded.display_name, "P0 verification");
    const [rows] = await connection.query("SELECT filename FROM schema_migrations", { transaction });
    assert.ok(rows.some((row) => row.filename === "001_initial_schema.sql"));

    const [devices] = await connection.query("INSERT INTO devices (user_id, public_identity_key) VALUES (:userId, 'verification-public-key') RETURNING id", { replacements: { userId: account.id }, transaction });
    const [conversations] = await connection.query("INSERT INTO conversations (type, creator_id) VALUES ('direct', :userId) RETURNING id", { replacements: { userId: account.id }, transaction });
    const replacements = { conversation: conversations[0].id, device: devices[0].id, clientMessage: randomUUID() };
    const insert = "INSERT INTO messages (conversation_id, sender_device_id, client_message_id, seq, kind) VALUES (:conversation, :device, :clientMessage, 1, 'text')";
    await connection.query(insert, { replacements, transaction });
    await connection.query("SAVEPOINT duplicate_check", { transaction });
    await assert.rejects(connection.query(insert, { replacements, transaction }), (error) => error.original.code === "23505");
    await connection.query("ROLLBACK TO SAVEPOINT duplicate_check", { transaction });
    console.log("Database verification passed: concurrent/repeat migrations, model round-trip, message uniqueness, fixture rollback.");
  } finally {
    await transaction.rollback();
  }
};

verify().catch(() => { console.error("Database verification failed; use a dedicated reachable test database."); process.exitCode = 1; }).finally(() => connection.close());
