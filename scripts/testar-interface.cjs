const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'ht-aparencia-'));
const browser=process.env.HT_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome'
].find(p=>fs.existsSync(p));
if(!browser)throw Error('Informe o executável do Chrome ou Chromium em HT_BROWSER.');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);});
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const chrome=spawn(browser,[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',
    '--user-data-dir='+profile,'about:blank'
  ],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let errors='';chrome.stderr.on('data',b=>errors+=b.toString());
  let ws;
  try{
    const portFile=path.join(profile,'DevToolsActivePort');
    for(let i=0;i<100&&!fs.existsSync(portFile);i++)await delay(100);
    if(!fs.existsSync(portFile))throw Error('Chrome não iniciou: '+errors.slice(-1500));
    const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
    const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
    let id=0;const pending=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result);}};
    const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,[r,j]);ws.send(JSON.stringify({id:n,method,params}));});
    const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
    await send('Page.enable');
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/estudio.html'});
    for(let i=0;i<100;i++){if(await evaluate("document.readyState==='complete' && !!document.querySelector('.contato-direct-flutuante') && !document.documentElement.classList.contains('intro-ativa')"))break;await delay(100);}
    await delay(2000);
    for(const [width,height] of [[1440,900],[768,1024],[390,844]]){
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
      await evaluate("window.scrollTo(0,1200);document.querySelector('#abrir-aparencia').click()");
      await delay(150);
      if(process.env.HT_CAPTURAS){
        const shot=await send('Page.captureScreenshot',{format:'png'});
        fs.mkdirSync(process.env.HT_CAPTURAS,{recursive:true});
        fs.writeFileSync(path.join(process.env.HT_CAPTURAS,'aparencia-'+width+'.png'),Buffer.from(shot.data,'base64'));
      }
      const result=await evaluate(`(()=>{const h=document.querySelector('body>header'),p=document.querySelector('#painel-aparencia'),r=p.getBoundingClientRect();return {
        sticky:getComputedStyle(h).position,top:h.getBoundingClientRect().top,visible:!p.hidden,
        panelLeft:r.left,panelRight:r.right,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
        direct:document.querySelector('.contato-direct-flutuante')?.href,wa:document.querySelector('.wa-flutuante')?.href,
        directIcons:document.querySelectorAll('.contato-direct-flutuante svg').length,
        directX:document.querySelector('.contato-direct-flutuante').getBoundingClientRect().left,
        waX:document.querySelector('.wa-flutuante').getBoundingClientRect().left,
        profile:document.querySelector('.stories-flutuante')?.href
      }})()`);
      if(process.env.HT_DIAGNOSTICO)console.log(await evaluate(`[...document.querySelectorAll('.contato-direct-flutuante,.contato-direct-flutuante svg,.stories-flutuante,.wa-flutuante')].map(e=>({class:e.className.baseVal||e.className,rect:e.getBoundingClientRect().toJSON(),html:e.outerHTML.slice(0,120)}))`));
      assert.equal(result.sticky,'sticky');assert.ok(Math.abs(result.top)<2);assert.ok(result.visible);
      assert.ok(result.panelLeft>=0&&result.panelRight<=result.viewport+1);
      assert.match(result.direct,/ig\.me\/m\/harcanjoink_tattoo/);assert.match(result.wa,/wa\.me/);
      assert.equal(result.directIcons,1);assert.ok(Math.abs(result.directX-result.waX)<2);
      assert.match(result.profile,/instagram\.com\/harcanjoink_tattoo\//);
      await evaluate("document.querySelector('[data-paleta=jade]').click();document.querySelector('[data-modo=claro]').click()");
      assert.equal(await evaluate("document.documentElement.dataset.paleta"),'jade');
      assert.equal(await evaluate("document.documentElement.dataset.aparencia"),'claro');
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
      await evaluate("document.querySelector('[data-modo=sistema]').click()");
      assert.equal(await evaluate("document.documentElement.dataset.aparencia"),'escuro');
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});
      await delay(100);
      assert.equal(await evaluate("document.documentElement.dataset.aparencia"),'claro');
      await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
      assert.equal(await evaluate("document.querySelector('#painel-aparencia').hidden"),true);
      await evaluate("document.querySelector('#abrir-aparencia').click()");
      await evaluate("document.querySelector('#fechar-aparencia').click()");
      assert.equal(await evaluate("document.querySelector('#painel-aparencia').hidden"),true);
      console.log(width+'px OK');
    }
  }finally{
    ws?.close();chrome.kill();server.close();
    await delay(600);
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:300});}catch{}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
