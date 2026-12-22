// Datas civis no horário de Brasília. A Páscoa segue o calendário gregoriano.
(() => {
  const dia = 86400000;
  const dataUTC = (ano, mes, d) => new Date(Date.UTC(ano, mes-1, d));
  function pascoa(ano) {
    const a=ano%19,b=Math.floor(ano/100),c=ano%100,d=Math.floor(b/4),e=b%4,
      f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
      n=h+l-7*m+114;
    return dataUTC(ano,Math.floor(n/31),n%31+1);
  }
  function domingo(ano,mes,ordem) {
    const primeiro=dataUTC(ano,mes,1);
    return dataUTC(ano,mes,1+(7-primeiro.getUTCDay())%7+7*(ordem-1));
  }
  function calendario(ano) {
    const p=pascoa(ano);
    return [
      {id:'carnaval',nome:'Carnaval',data:new Date(+p-47*dia),antes:7,depois:1,arte:'carnaval-tattoo.svg'},
      {id:'pascoa',nome:'Páscoa',data:p,antes:14,depois:0,arte:'pascoa-tattoo.svg'},
      {id:'maes',nome:'Dia das Mães',data:domingo(ano,5,2),antes:7,depois:0,arte:'maes-tattoo.svg'},
      {id:'namorados',nome:'Dia dos Namorados',data:dataUTC(ano,6,12),antes:7,depois:0,arte:'namorados-tattoo.svg'},
      {id:'sao-joao',nome:'São João',data:dataUTC(ano,6,24),antes:7,depois:0,arte:'sao-joao-tattoo.svg'},
      {id:'tatuador',nome:'Dia do Tatuador e da Amizade',data:dataUTC(ano,7,20),antes:7,depois:0,arte:'tatuador-tattoo.svg'},
      {id:'pais',nome:'Dia dos Pais',data:domingo(ano,8,2),antes:7,depois:0,arte:'pais-tattoo.svg'},
      {id:'halloween',nome:'Halloween',data:dataUTC(ano,10,31),antes:14,depois:0,arte:'halloween-tattoo.svg'},
      {id:'natal',nome:'Natal',data:dataUTC(ano,12,25),antes:24,depois:0,arte:'papai-noel-tattoo.png'},
      {id:'ano-novo',nome:'Ano Novo',data:dataUTC(ano,1,1),antes:6,depois:4,arte:'ano-novo-tattoo.png'}
    ];
  }
  function atual(agora=new Date()) {
    const partes=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(agora);
    const valor=t=>Number(partes.find(p=>p.type===t).value);
    const hoje=dataUTC(valor('year'),valor('month'),valor('day'));
    for(const ano of [valor('year'),valor('year')+1])for(const festa of calendario(ano)) {
      const diferenca=Math.round((+festa.data-+hoje)/dia);
      if(diferenca<=festa.antes&&diferenca>=-festa.depois) {
        const iso=festa.data.toISOString().slice(0,10);
        return {...festa,ano,diferenca,destino:new Date(iso+'T00:00:00-03:00')};
      }
    }
    return null;
  }
  const api={atual,calendario,pascoa};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else globalThis.HarcanjoFestas=api;
})();
