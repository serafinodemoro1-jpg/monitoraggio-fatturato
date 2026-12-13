export default async function handler(req, res) {
  const base = 'https://' + 'fqvndhmrzfdwoefzkbrp' + '.supabase.co';
  const cleanPath = req.url.replace(/^\/(api\/)?supabase/, '');
  const targetUrl = `${base}${cleanPath}`;

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string' && !['host', 'connection', 'content-length'].includes(k.toLowerCase())) {
      headers[k] = v;
    }
  }

  const init = { method: req.method, headers };
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
    init.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  }

  try {
    const response = await fetch(targetUrl, init);
    res.status(response.status);
    response.headers.forEach((v, k) => {
      if (!['content-encoding', 'transfer-encoding'].includes(k.toLowerCase())) res.setHeader(k, v);
    });
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
