// versão 1. No celular, só a máquina escolhida é baixada em alta; as outras da categoria chegam quando forem escolhidas.
// Carregar por ÚLTIMO entre os liga_*, logo ANTES de nuvem.js e de jogo.js. Não muda desenho, física nem carreira. No computador não faz nada.
// Motos: quem cuida é o liga_r4.js. Máquina nova em alta: pôr o número em ALTA.
if(window.POUCO){const ALTA={pickup:{303:'r303',301:'r303',315:'r303',304:'r304'},buggy:{373:'r373'},utv:{277:'n277',225:'n225',201:'n201',206:'n206',205:'n205',278:'n278'},quad:{100:'nq100',101:'nq101',107:'nq107'}},falta={};
 const daVez=m=>{try{const k=window.MOD0()==m&&ALTA[m][window.SELN()],f=falta[k];return k&&!(f>performance.now())&&localStorage.getItem('poeira_fraco')!=='1'?[k]:[]}catch(e){return[]}};
 // a lista da categoria passa a responder na hora: o que é comum mais a máquina da vez
 const todas=[...new Set(Object.values(ALTA).flatMap(Object.values))];
 for(const m in ALTA){const base=GRUPO[m].filter(k=>!todas.includes(k));Object.defineProperty(GRUPO,m,{configurable:true,enumerable:true,get:()=>[...base,...daVez(m)]})}
 GRUPO.alta_=todas;
 // sem internet, corre na versão leve e tenta de novo depois de 20 segundos
 const pede0=Glb.pede;Glb.pede=m=>Promise.resolve(pede0(m)).then(r=>{for(const k of ALTA[m]?daVez(m):[])if(!Glb.tem(k))falta[k]=performance.now()+2e4;return r})}
