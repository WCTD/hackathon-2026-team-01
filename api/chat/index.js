const { MAX_BODY_BYTES, clientKey, handleAdapterRequest, isJson } = require('./guarded.cjs');

const refuse = (status, error) => ({
  status,
  headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' },
  body: { error },
});

module.exports = async function (context, req) {
  try {
    const method = String(req.method || 'GET').toUpperCase();
    const headers = req.headers || {};
    const declared = Number(headers['content-length'] || 0);
    const raw = req.rawBody;
    const size = typeof raw === 'string' ? Buffer.byteLength(raw) : Buffer.isBuffer(raw) ? raw.length : 0;
    if (declared > MAX_BODY_BYTES || size > MAX_BODY_BYTES) {
      context.res = refuse(413, 'payload_too_large');
      return;
    }
    if (method === 'POST' && !isJson(headers['content-type'])) {
      context.res = refuse(415, 'unsupported_media_type');
      return;
    }
    const response = await handleAdapterRequest(method, req.body, clientKey(headers));
    context.res = { status: response.status, headers: Object.fromEntries(response.headers), body: await response.json() };
  } catch {
    context.res = refuse(503, 'trained_adapter_unavailable');
  }
};
