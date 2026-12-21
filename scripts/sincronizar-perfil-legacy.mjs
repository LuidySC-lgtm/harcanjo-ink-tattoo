import {readFile, writeFile, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const executar = promisify(execFile);

// A imagem pública permanece disponível mesmo sem a API de Stories.
try {
  const resposta = await fetch('https://www.instagram.com/harcanjoink_tattoo/', {
    signal:AbortSignal.timeout(30000),
    headers:{'User-Agent':'Mozilla/5.0 (compatible; HarcanjoSite/1.0)'}
  });
  if (!resposta.ok) throw Error();
  const html = await resposta.text();
  const urlTexto = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');
  const url = new URL(urlTexto);
  if (url.protocol !== 'https:' || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(url.hostname)) throw Error();
  const imagem = await fetch(url, {signal:AbortSignal.timeout(30000)});
  if (!imagem.ok || !imagem.headers.get('content-type')?.startsWith('image/jpeg')) throw Error();
  const bytes = Buffer.from(await imagem.arrayBuffer());
  if (bytes.length > 5000000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw Error();
  await writeFile('instagram-perfil-publico.jpg', bytes);
} catch { console.log('Foto pública indisponível; mantendo a última foto.'); }

if (process.env.INSTAGRAM_ACCESS_TOKEN) {
  const pasta = await mkdtemp(join(tmpdir(), 'harcanjo-instagram-'));
  try {
    await executar(process.execPath, ['scripts/atualizar-instagram.mjs', pasta], {timeout:120000});
    const novo = JSON.parse(await readFile(join(pasta,'instagram-status.json'), 'utf8'));
    const antigo = JSON.parse(await readFile('instagram-status.json','utf8').catch(()=>'{}'));
    const fotoNova = novo.profilePicture ? await readFile(join(pasta,novo.profilePicture)).catch(()=>null) : null;
    const fotoAntiga = antigo.profilePicture && /^instagram-perfil\.(jpg|png|webp)$/.test(antigo.profilePicture)
      ? await readFile(antigo.profilePicture).catch(()=>null) : null;
    const mudouFoto = Boolean(fotoNova) !== Boolean(fotoAntiga) || (fotoNova && fotoAntiga && !fotoNova.equals(fotoAntiga));
    const mudouStories = JSON.stringify(novo.stories) !== JSON.stringify(antigo.stories);
    if (mudouFoto || mudouStories || Date.now() - (Date.parse(antigo.checkedAt) || 0) > 45*60000) {
      if (fotoNova) await writeFile(novo.profilePicture, fotoNova);
      await writeFile('instagram-status.json', JSON.stringify(novo, null, 2) + '\n');
    }
  } catch { console.log('API de Stories indisponível; mantendo os dados anteriores.'); }
  finally { await rm(pasta, {recursive:true, force:true}); }
}
