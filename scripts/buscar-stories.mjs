
import {writeFile} from 'node:fs/promises';
const token=process.env.INSTAGRAM_ACCESS_TOKEN;
if(!token) throw new Error('Configure o segredo INSTAGRAM_ACCESS_TOKEN.');
const version=process.env.INSTAGRAM_API_VERSION||'v27.0';
if(!/^v\d+\.\d+$/.test(version)) throw new Error('Versão inválida.');
async function consultar(path,params={}){
  const url=new URL('https://graph.instagram.com/'+version+'/'+path);
  for(const [k,v] of Object.entries(params)) url.searchParams.set(k,v);
  url.searchParams.set('access_token',token);
  let response;
  try{response=await fetch(url,{signal:AbortSignal.timeout(30000)})}
  catch{throw new Error('Falha de conexão com a Meta.')}
  if(!response.ok) throw new Error('A Meta recusou a consulta (HTTP '+response.status+'). Confira o token e as permissões.');
  const data=await response.json();
  if(data.error) throw new Error('A Meta retornou um erro de autorização ou consulta.');
  return data;
}
const perfil=await consultar('me',{fields:'user_id,username'});
if(perfil.username?.toLowerCase()!=='harcanjoink_tattoo'||!/^\d+$/.test(String(perfil.user_id)))
  throw new Error('O token deve pertencer à conta @harcanjoink_tattoo.');
let stories=[],after, paginas=0;
do{
  const page=await consultar(perfil.user_id+'/stories',{fields:'id,media_type,media_url,thumbnail_url,timestamp',...(after?{after}:{})});
  for(const s of page.data||[]){
    if(!['IMAGE','VIDEO'].includes(s.media_type)||!/^https:\/\//.test(s.media_url||'')||!Number.isFinite(Date.parse(s.timestamp)))continue;
    stories.push({id:s.id,tipo:s.media_type,url:s.media_url,thumbnail:/^https:\/\//.test(s.thumbnail_url||'')?s.thumbnail_url:null,timestamp:s.timestamp});
  }
  after=page.paging?.next&&page.paging?.cursors?.after; paginas++;
}while(after&&stories.length<100&&paginas<20);
stories.sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
await writeFile(process.argv[2]||'_site/stories.json',JSON.stringify({checkedAt:new Date().toISOString(),stories}));
console.log('Stories publicados no artefato:',stories.length);
