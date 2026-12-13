export default async function handler(req, res) {
  const base = 'https://' + 'fqvndhmrzfdwoefzkbrp' + '.supabase.co';
  const url = new URL(req.url, 'http://localhost');
  const path = url.searchParams.get('p') || '';
  url.searchParams.delete('p');
  const qs = url.searchParams.toString();
  const target = `${base}/${path}${qs ? '?' + qs : ''}`;

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (!['host', 'connection', 'content-length'].includes(k.toLowerCase())) {
      headers[k] = v;
    }
  }

  const r = await fetch(target, {
    method: req.method,
    headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : body
  });
  res.status(r.status);
  r.headers.forEach((v, k) => {
    if (!['content-encoding', 'transfer-encoding'].includes(k.toLowerCase())) res.setHeader(k, v);
  });
  res.send(Buffer.from(await r.arrayBuffer()));
}
