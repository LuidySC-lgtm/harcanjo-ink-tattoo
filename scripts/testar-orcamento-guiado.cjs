const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'ht-orcamento-'));
const browser=process.env.HT_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);});
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const chrome=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let ws;
  try{
    const portFile=path.join(profile,'DevToolsActivePort');
    for(let i=0;i<100&&!fs.existsSync(portFile);i++)await delay(100);
    assert.ok(fs.existsSync(portFile),'Edge iniciou');
    const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
    const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
    let id=0;const pending=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result);}};
    const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,[r,j]);ws.send(JSON.stringify({id:n,method,params}));});
    const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.text);return result.result.value;};
    await send('Page.enable');await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
    for(let i=0;i<120;i++){if(await evaluate("!!document.querySelector('.orcamento-guiado')"))break;await delay(100);}
    const base='http://127.0.0.1:'+server.address().port+'/';
    for(const season of ['natal','ano-novo','carnaval','pascoa','maes','namorados','sao-joao','tatuador','pais','halloween','estudio']) {
      await send('Page.navigate',{url:base+'?previa-festa='+season});
      let ready=false;
      for(let n=0;n<80;n++) {
        const condition=season==='estudio' ? "document.querySelector('#season')?.classList.contains('season--studio')" : "document.documentElement.dataset.season==='"+season+"'";
        ready=await evaluate("location.search==='?previa-festa="+season+"' && !!document.querySelector('#season-art')?.complete && document.querySelector('#season-art').naturalWidth>0 && "+condition);
        if(ready)break;
        await delay(100);
      }
      assert.equal(ready,true,'Arte disponível: '+season);
    }
    await evaluate("document.querySelector('#season-next').click()");
    assert.equal(await evaluate("document.querySelector('#season-count').textContent"),'2 / 3');
    await send('Page.navigate',{url:base});
    for(let n=0;n<120;n++){if(await evaluate("!!document.querySelector('.orcamento-guiado')"))break;await delay(100);}
    assert.equal(await evaluate("document.querySelectorAll('#gallery .work-card').length"),8);
    assert.equal(await evaluate("document.querySelectorAll('.social-dock a[href]').length"),4);
    await evaluate(`window.fetch=async()=>({ok:true,json:async()=>({items:[{id:'123e4567-e89b-42d3-a456-426614174000',title:'Publicado',style:'Blackwork',image:'https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site/portfolio-image/123e4567-e89b-42d3-a456-426614174000'}]})});document.dispatchEvent(new Event('visibilitychange'))`);
    await delay(150);
    assert.equal(await evaluate("document.querySelectorAll('#gallery .work-card').length"),8);
    assert.equal(await evaluate("document.querySelectorAll('#gallery-published .work-card').length"),1);
    await evaluate(`window.testCalls=[];window.testOpened=[];window.fetch=async (url,options)=>{window.testCalls.push({url,body:JSON.parse(options.body)});if(window.testFail){window.testFail=false;throw Error('offline')}return {ok:true,json:async()=>({ok:true,id:'test'})}};window.open=(url)=>{window.testOpened.push(url);return null};document.querySelector('[data-quote]').click()`);
    assert.equal(await evaluate("document.querySelector('.orcamento-guiado').open"),true);
    await evaluate(`(()=>{const f=document.querySelector('.orcamento-guiado form');for(const [name,value] of Object.entries({nome:'Cliente Teste',whatsapp:'47999999999',local:'Antebraço',ideia:'Rosa com folhas',tamanho:'20 cm'}))f.elements.namedItem(name).value=value;f.elements.namedItem('consent').checked=true;window.testFail=true;f.requestSubmit()})()`);
    await delay(100);
    assert.equal(await evaluate('window.testCalls.length'),1);
    assert.match(await evaluate("document.querySelector('.orc-status').textContent"),/Não foi possível/);
    await evaluate("document.querySelector('.orcamento-guiado form').requestSubmit()");await delay(100);
    assert.equal(await evaluate('window.testCalls.length'),2);
    assert.equal(await evaluate('window.testCalls[0].body.idempotencyKey===window.testCalls[1].body.idempotencyKey'),true);
    assert.match(await evaluate("document.querySelector('.orc-status').textContent"),/enviada/);
    assert.equal(await evaluate("document.querySelector('.orcamento-guiado [type=submit]').disabled"),true);
    await evaluate("document.querySelector('.orc-whatsapp').click()");
    const wa=await evaluate('window.testOpened[0]');assert.match(wa,/^https:\/\/wa\.me\//);assert.match(decodeURIComponent(wa),/Rosa com folhas/);
    await evaluate("document.querySelector('.orc-fechar').click();document.querySelector('.work-card').click();document.querySelector('#work-quote').click()");
    assert.equal(await evaluate("document.querySelector('.orcamento-guiado').open"),true);
    assert.match(await evaluate("document.querySelector('.orcamento-guiado [name=ideia]').value"),/inspirada em/);
    for(const width of [1440,768,390]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
      await delay(200);
      const metrics=await evaluate(`({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,8).map(e=>[e.tagName,e.className?.baseVal||e.className,Math.round(e.getBoundingClientRect().right)])})`);
      assert.ok(metrics.scroll<=metrics.width,'Overflow em '+width+': '+JSON.stringify(metrics));
      assert.equal(await evaluate("(()=>{const r=document.querySelector('.social-dock').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"),true);
    }
    assert.equal(await evaluate("!!document.querySelector('#videos-processo .media-card') && !!document.querySelector('#servicos [data-servico=cadastro]')"),true);
    assert.equal(await evaluate("(()=>{const b=document.querySelector('#google-map-toggle');b.click();return b.getAttribute('aria-expanded')==='true' && !!document.querySelector('#google-map iframe')})()"),true);
    assert.equal(await evaluate("!!document.querySelector('footer a[href=\"#videos-processo\"]') && !!document.querySelector('footer a[href=\"#servicos\"]')"),true);
    assert.equal(await evaluate("!!document.querySelector('#nav a[href=\"#mais-do-estudio\"]') && !!document.querySelector('#mais-do-estudio .service-tile') && !!document.querySelector('link[rel=icon]')"),true);
    console.log('OK: formulário, falha, retry idempotente, sucesso e WhatsApp simulados');
  }finally{ws?.close();chrome.kill();server.close();await delay(600);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300});}catch{}}
})().catch(error=>{console.error(error);process.exitCode=1;});
