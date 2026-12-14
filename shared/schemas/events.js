const EVENTS = Object.freeze({
  MESSAGE_SEND: "message:send",
  MESSAGE_NEW: "message:new",
  MESSAGE_DELIVERED: "message:delivered",
  MESSAGE_READ: "message:read",
  MESSAGE_RECEIPT: "message:receipt",
  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
  PRESENCE_UPDATE: "presence:update",
  SYNC_REQUIRED: "sync:required",
  DEVICE_REVOKED: "device:revoked",
});

const isUuid = (value) => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const isMessageSend = (value) => Boolean(value && isUuid(value.conversationId) && isUuid(value.clientMessageId) && typeof value.kind === "string" && Array.isArray(value.recipientEnvelopes));

module.exports = { EVENTS, isUuid, isMessageSend };
