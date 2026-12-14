const response = (data, meta = {}) => ({ data, meta });
const error = (code, message, requestId) => ({ error: { code, message, requestId } });

module.exports = { response, error };
