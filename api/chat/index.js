const { handleAdapterRequest } = require('./guarded.cjs');

module.exports = async function (context, req) {
  try {
    const raw = req.rawBody;
    if (typeof raw === 'string' && Buffer.byteLength(raw) > 147456) {
      context.res = { status: 413, headers: { 'Cache-Control': 'no-store' } };
      return;
    }
    const response = await handleAdapterRequest(req.method.toUpperCase(), req.body);
    context.res = { status: response.status, headers: Object.fromEntries(response.headers), body: await response.json() };
  } catch {
    context.res = { status: 503, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' }, body: { error: 'trained_adapter_unavailable' } };
  }
};
