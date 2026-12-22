import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Publica cópias locais das capas para que a galeria não dependa de URLs temporárias da Meta.
const destino = process.argv[2] || '_site';
const token = process.env.INSTAGRAM_ACCESS_TOKEN;
const versao = process.env.INSTAGRAM_API_VERSION || 'v27.0';
if (!token || !/^v\d+\.\d+$/.test(versao)) throw Error('Configure o token e a versão da API.');
async function consultar(caminho, campos) {
  const url = new URL(`https://graph.instagram.com/${versao}/${caminho}`);
  url.searchParams.set('fields', campos);
  url.searchParams.set('access_token', token);
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!resposta.ok) throw Error();
    const dados = await resposta.json();
    if (dados.error) throw Error();
    return dados;
  } catch { throw Error('Falha na consulta à Meta. Confira token e permissões.'); }
}
let perfil = await consultar('me', 'user_id,username');
if (Array.isArray(perfil.data)) perfil = perfil.data[0];
if (perfil?.username?.toLowerCase() !== 'harcanjoink_tattoo' || !/^\d+$/.test(String(perfil.user_id))) {
  throw Error('O token precisa pertencer a @harcanjoink_tattoo.');
}
const url = new URL(`https://graph.instagram.com/${versao}/${perfil.user_id}/media`);
url.searchParams.set('fields', 'id,media_type,media_url,thumbnail_url,permalink,timestamp,caption');
url.searchParams.set('limit', '24');
url.searchParams.set('access_token', token);
let dados;
try {
  const resposta = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!resposta.ok) throw Error();
  dados = await resposta.json();
  if (!Array.isArray(dados.data)) throw Error();
} catch { throw Error('Não foi possível consultar as publicações.'); }
const pasta = join(destino, 'instagram-media');
await mkdir(pasta, { recursive: true });
const publicacoes = [];
for (const item of dados.data.slice(0, 24)) {
  if (!/^\d+$/.test(String(item.id))) continue;
  let link, origem;
  try { link = new URL(item.permalink); origem = new URL(item.thumbnail_url || item.media_url); } catch { continue; }
  if (link.protocol !== 'https:' || !['www.instagram.com', 'instagram.com'].includes(link.hostname) ||
      !/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(link.pathname) || origem.protocol !== 'https:' ||
      !/(^|\.)(cdninstagram\.com|fbcdn\.net|instagram\.com)$/.test(origem.hostname)) continue;
  try {
    const resposta = await fetch(origem, { signal: AbortSignal.timeout(30000), redirect: 'error' });
    const tipo = resposta.headers.get('content-type')?.split(';')[0];
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[tipo];
    if (!resposta.ok || !ext || Number(resposta.headers.get('content-length') || 0) > 8000000) continue;
    const bytes = Buffer.from(await resposta.arrayBuffer());
    if (bytes.length > 8000000) continue;
    const arquivo = `instagram-media/${item.id}.${ext}`;
    await writeFile(join(destino, arquivo), bytes);
    publicacoes.push({ id: String(item.id), arquivo, link: link.href, timestamp: item.timestamp,
      legenda: String(item.caption || '').replace(/\s+/g, ' ').trim().slice(0, 160), tipo: item.media_type });
  } catch { console.warn('Uma capa do Instagram ficou indisponível.'); }
}
if (dados.data.length && !publicacoes.length) throw Error('Nenhuma capa válida foi obtida.');
const manifesto = join(destino, 'instagram-publicacoes.json');
let anterior;
try { anterior = JSON.parse(await readFile(manifesto, 'utf8')); } catch {}
if (JSON.stringify(anterior?.publicacoes) !== JSON.stringify(publicacoes)) {
  await writeFile(manifesto, JSON.stringify({ atualizadoEm: new Date().toISOString(), publicacoes }));
}
console.log('Publicações sincronizadas:', publicacoes.length);
