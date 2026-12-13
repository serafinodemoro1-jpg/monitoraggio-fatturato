export default async function handler(req, res) {
  try {
    const base = 'https://' + 'fqvndhmrzfdwoefzkbrp' + '.supabase.co';
    const url = new URL(req.url, 'http://localhost');
    const path = url.searchParams.get('p') || '';
    url.searchParams.delete('p');
    const qs = url.searchParams.toString();
    const target = `${base}/${path}${qs ? '?' + qs : ''}`;

    const headers = { 'content-type': 'application/json' };
    if (req.headers['apikey']) headers['apikey'] = req.headers['apikey'];
    if (req.headers['authorization']) headers['authorization'] = req.headers['authorization'];
    if (req.headers['x-client-info']) headers['x-client-info'] = req.headers['x-client-info'];

    const body = ['GET', 'HEAD'].includes(req.method) ? undefined
      : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));

    const r = await fetch(target, { method: req.method, headers, body });
    const text = await r.text();
    res.status(r.status).send(text);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}
