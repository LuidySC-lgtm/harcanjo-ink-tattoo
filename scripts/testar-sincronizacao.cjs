const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
const browser=process.env.HT_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome'
].find(p=>fs.existsSync(p));
if(!browser)throw Error('Informe HT_BROWSER.');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
  });
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'ht-site-sync-'));
  const chrome=spawn(browser,['--headless=new','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let ws;
  try{
    const portFile=path.join(profile,'DevToolsActivePort');
    for(let i=0;i<150&&!fs.existsSync(portFile);i++)await delay(100);
    const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
    const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
    let id=0;const pending=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
    const evaluate=async expression=>{
      const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
      return result.result.value;
    };
    const url='http://127.0.0.1:'+server.address().port;
    await send('Page.enable');
    await send('Page.addScriptToEvaluateOnNewDocument',{source:
      "const originalFetch=window.fetch.bind(window);window.fetch=(input,options)=>String(input).startsWith('http')?Promise.reject(Error('Rede desativada no teste')):originalFetch(input,options);"});
    await send('Page.navigate',{url:url+'/index.html'});
    for(let i=0;i<150;i++){if(await evaluate("!!document.querySelector('#restaurar-aparencia-site') && typeof setTheme==='function' && document.readyState==='complete'"))break;await delay(100);}
    const remote=(mode,palette)=>evaluate("dispatchEvent(new CustomEvent('harcanjo-aparencia',{detail:"+JSON.stringify({mode,palette})+"}))");
    for(const [mode,expected] of [['light','claro'],['dark','escuro']]){
      for(const [palette,theme] of [['emerald','esmeralda'],['gold','dourado'],['jade','jade']]){
        await evaluate("document.querySelector('button[data-mode="+expected+"]').click();document.querySelector('button[data-theme="+theme+"]').click()");
        assert.deepEqual(await evaluate('({mode:document.documentElement.dataset.mode,theme:document.documentElement.dataset.theme})'),{mode:expected,theme});
        assert.ok(await evaluate("document.querySelector('#brand-logo').src.endsWith('logo-"+theme+".png')"));
        await remote(mode==='light'?'dark':'light',palette==='gold'?'jade':'gold');
        assert.deepEqual(await evaluate('({mode:document.documentElement.dataset.mode,theme:document.documentElement.dataset.theme})'),{mode:expected,theme});
      }
    }
    await evaluate("document.querySelector('button[data-theme=dourado]').click()");
    await remote('light','emerald');
    assert.equal(await evaluate('document.documentElement.dataset.theme'),'dourado');
    await evaluate("document.querySelector('#restaurar-aparencia-site').click()");
    assert.deepEqual(await evaluate('({mode:document.documentElement.dataset.mode,theme:document.documentElement.dataset.theme})'),{mode:'escuro',theme:'jade'});
    for(const [old,section] of [['#titulo-avaliacoes','#titulo-avaliacoes'],['#estudio','#videos-processo'],['#servicos','#servicos'],['#redes','#contato']]){
      await send('Page.navigate',{url:url+'/estudio.html'+old});
      let location='';
      for(let i=0;i<100;i++){location=await evaluate('location.pathname+location.hash');if(location==='/index.html'+section)break;await delay(100);}
      assert.equal(location,'/index.html'+section);
    }
    console.log('OK: seis aparências independentes, restauração e links antigos');
  }finally{ws?.close();chrome.kill();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
