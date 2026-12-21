
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const destino=process.argv[2]||'_site';
const token=process.env.INSTAGRAM_ACCESS_TOKEN;
if(!token)throw Error('Configure INSTAGRAM_ACCESS_TOKEN no GitHub.');
const versao=process.env.INSTAGRAM_API_VERSION||'v27.0';
if(!/^v\d+\.\d+$/.test(versao))throw Error('Versão inválida.');
async function consultar(caminho,parametros={}){
  const url=new URL('https://graph.instagram.com/'+versao+'/'+caminho);
  for(const [k,v] of Object.entries(parametros))url.searchParams.set(k,v);
  url.searchParams.set('access_token',token);
  try{
    const r=await fetch(url,{signal:AbortSignal.timeout(30000)});
    if(!r.ok)throw Error();
    const dados=await r.json();
    if(dados.error)throw Error();
    return dados;
  }catch{throw Error('Consulta à Meta falhou. Confira token, versão e permissões.')}
}
let perfil=await consultar('me',{fields:'user_id,username,profile_picture_url'});
if(Array.isArray(perfil.data))perfil=perfil.data[0];
if(perfil?.username?.toLowerCase()!=='harcanjoink_tattoo'||!/^\d+$/.test(String(perfil.user_id)))
  throw Error('O token precisa pertencer a @harcanjoink_tattoo.');
let stories=[],after;
for(let pagina=0;pagina<20;pagina++){
  const dados=await consultar(perfil.user_id+'/stories',{fields:'id,timestamp',...(after?{after}:{})});
  for(const s of dados.data||[]){
    if(/^\d+$/.test(String(s.id))&&Number.isFinite(Date.parse(s.timestamp)))
      stories.push({id:String(s.id),timestamp:s.timestamp});
  }
  after=dados.paging?.next&&dados.paging?.cursors?.after;
  if(!after)break;
}
stories=[...new Map(stories.map(s=>[s.id,s])).values()];
let profilePicture=null;
try{
  const url=new URL(perfil.profile_picture_url);
  if(url.protocol==='https:'&&/(^|\.)(cdninstagram\.com|fbcdn\.net|instagram\.com)$/.test(url.hostname)){
    const r=await fetch(url,{signal:AbortSignal.timeout(30000)});
    const tipo=r.headers.get('content-type')?.split(';')[0];
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[tipo];
    if(r.ok&&ext&&Number(r.headers.get('content-length')||0)<=5000000){
      const bytes=Buffer.from(await r.arrayBuffer());
      if(bytes.length<=5000000){
        profilePicture='instagram-perfil.'+ext;
        await writeFile(join(destino,profilePicture),bytes);
      }
    }
  }
}catch{console.warn('Foto de perfil indisponível nesta atualização.')}
await writeFile(join(destino,'instagram-status.json'),JSON.stringify({checkedAt:new Date().toISOString(),profilePicture,stories}));
console.log('Dados do Instagram atualizados. Stories:',stories.length);
