CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_e164 varchar(20) UNIQUE NOT NULL,
  display_name varchar(120),
  avatar_ref text,
  privacy_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  public_identity_key text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  refresh_hash text NOT NULL,
  token_family uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS otp_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_e164 varchar(20) NOT NULL,
  protected_verifier text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prekeys (
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  key_id integer NOT NULL,
  kind varchar(20) NOT NULL CHECK (kind IN ('signed', 'one_time')),
  public_key text NOT NULL,
  signature text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, key_id, kind)
);

CREATE TABLE IF NOT EXISTS contacts (
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, target_id),
  CHECK (owner_id <> target_id)
);

CREATE TABLE IF NOT EXISTS blocks (
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, target_id),
  CHECK (owner_id <> target_id)
);

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type varchar(20) NOT NULL CHECK (type IN ('direct', 'group')),
  creator_id uuid REFERENCES users(id) ON DELETE SET NULL,
  next_sequence bigint NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversation_members (
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role varchar(20) NOT NULL DEFAULT 'member',
  joined_seq bigint NOT NULL DEFAULT 0,
  left_seq bigint,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_device_id uuid NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,
  client_message_id uuid NOT NULL,
  seq bigint NOT NULL,
  kind varchar(30) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  UNIQUE (sender_device_id, client_message_id),
  UNIQUE (conversation_id, seq)
);

CREATE TABLE IF NOT EXISTS message_envelopes (
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  recipient_device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  ciphertext bytea NOT NULL,
  protocol_header jsonb NOT NULL,
  PRIMARY KEY (message_id, recipient_device_id)
);

CREATE TABLE IF NOT EXISTS message_receipts (
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  delivered_at timestamptz,
  read_at timestamptz,
  PRIMARY KEY (message_id, device_id)
);

CREATE TABLE IF NOT EXISTS outbox_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type varchar(80) NOT NULL,
  aggregate_id uuid NOT NULL,
  payload jsonb NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS conversation_members_user_idx ON conversation_members (user_id);
CREATE INDEX IF NOT EXISTS messages_conversation_seq_idx ON messages (conversation_id, seq DESC);
CREATE INDEX IF NOT EXISTS message_envelopes_recipient_idx ON message_envelopes (recipient_device_id);
CREATE INDEX IF NOT EXISTS outbox_pending_idx ON outbox_events (created_at) WHERE published_at IS NULL;
