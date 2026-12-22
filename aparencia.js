(() => {
  const raiz = document.documentElement;
  const chave = 'harcanjo-aparencia-v1';
  const modos = ['claro', 'escuro', 'sistema'];
  const paletas = ['esmeralda', 'dourado', 'jade'];
  const sistema = matchMedia('(prefers-color-scheme: dark)');
  let escolhas = { modo: 'escuro', paleta: 'esmeralda' };
  let ultimaAparenciaRemota = '';

  function ler() {
    try {
      const salvo = JSON.parse(localStorage.getItem(chave) || '{}');
      return {
        modo: modos.includes(salvo.modo) ? salvo.modo : 'escuro',
        paleta: paletas.includes(salvo.paleta) ? salvo.paleta : 'esmeralda'
      };
    } catch { return { modo: 'escuro', paleta: 'esmeralda' }; }
  }

  function aplicar() {
    raiz.dataset.modo = escolhas.modo;
    raiz.dataset.aparencia = escolhas.modo === 'sistema' ? (sistema.matches ? 'escuro' : 'claro') : escolhas.modo;
    raiz.dataset.paleta = escolhas.paleta;
    document.querySelectorAll('button[data-modo]').forEach(botao =>
      botao.setAttribute('aria-pressed', String(botao.dataset.modo === escolhas.modo)));
    document.querySelectorAll('button[data-paleta]').forEach(botao =>
      botao.setAttribute('aria-pressed', String(botao.dataset.paleta === escolhas.paleta)));
  }

  escolhas = ler();
  aplicar();
  addEventListener('harcanjo-aparencia', evento => {
    const dados = evento.detail || {};
    const modosRemotos = {light:'claro', dark:'escuro', system:'sistema'};
    const paletasRemotas = {emerald:'esmeralda', gold:'dourado', jade:'jade'};
    if (!Object.hasOwn(modosRemotos, dados.mode) || !Object.hasOwn(paletasRemotas, dados.palette)) return;
    const assinatura = dados.mode + ':' + dados.palette;
    if (assinatura === ultimaAparenciaRemota) return;
    ultimaAparenciaRemota = assinatura;
    escolhas = {modo:modosRemotos[dados.mode], paleta:paletasRemotas[dados.palette]};
    aplicar();
    try { localStorage.setItem(chave, JSON.stringify(escolhas)); } catch {}
  });
  sistema.addEventListener('change', () => { if (escolhas.modo === 'sistema') aplicar(); });
  addEventListener('storage', evento => {
    if (evento.key === chave || evento.key === null) { escolhas = ler(); aplicar(); }
  });

  addEventListener('DOMContentLoaded', () => {
    const dialogo = document.getElementById('painel-aparencia');
    const abrir = document.getElementById('abrir-aparencia');
    if (!dialogo || !abrir) return;
    aplicar();
    const fechar=(retornar=false)=>{
      dialogo.hidden=true;abrir.setAttribute('aria-expanded','false');
      if(retornar)abrir.focus({preventScroll:true});
    };
    abrir.addEventListener('click', () => {
      if(!dialogo.hidden){fechar();return;}
      const menu=document.getElementById('abrir');
      if(menu?.getAttribute('aria-expanded')==='true')menu.click();
      dialogo.hidden=false;abrir.setAttribute('aria-expanded','true');
    });
    document.addEventListener('pointerdown',e=>{if(!dialogo.hidden&&!dialogo.contains(e.target)&&!abrir.contains(e.target))fechar();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialogo.hidden)fechar(true);});
    document.getElementById('fechar-aparencia').addEventListener('click', () => fechar(true));
    dialogo.addEventListener('click', evento => {
      const botao = evento.target.closest('button[data-modo], button[data-paleta]');
      if (!botao) return;
      if (botao.dataset.modo) escolhas.modo = botao.dataset.modo;
      if (botao.dataset.paleta) escolhas.paleta = botao.dataset.paleta;
      aplicar();
      try { localStorage.setItem(chave, JSON.stringify(escolhas)); } catch {}
    });
  });
})();
