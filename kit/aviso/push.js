/* Avisos do celular no Padrão HR (o que aparece com o aplicativo fechado). Usar no sw.js: importScripts('../kit/aviso/push.js?v=1')
   O Android desenha a caixa e escolhe a cor. Daqui saem: o selo da esquerda (símbolo simples do assunto, só o formato em branco),
   a logo inteira na direita, o texto e os botões. Nada de letras no selo: em 20 px elas viram borrão (pedido do Hangel, 26/12).
   Título curto e que já diz o que é: fechado, o celular mostra umas 8 letras dele. O nome da pessoa vai no texto. */
(() => {
  const no = x => new URL((self.HR_KIT || '../kit/') + x, self.location.href).href,   // sistema em pasta mais funda: self.HR_KIT = '../../kit/' antes do importScripts
     BOTAO = { cadastro: 'Decidir agora', mensagem: 'Ver mensagem', pedido: 'Ver pedido', ligado: '', lembrete: 'Ver mensagens', dinheiro: 'Conferir', visita: 'Ver visita', nota: 'Ver a nota', dia: 'Ver meu dia' }, SELO = { lembrete: 'mensagem', dia: 'aviso' };
  self.HRPush = {
    // com a logo e o nome da loja, guardados neste aparelho por HRAviso.marca({ sistema, nome, logo })
    daLoja(d, sistema, padrao, mais) {
      return caches.open('hr-marca-' + sistema).then(c => c.match('./__marca')).then(r => r ? r.json() : {}).catch(() => ({})).then(m => this.mostra(d, m.nome || padrao, { ...mais, ...(m.logo ? { icon: m.logo } : {}) }));
    },
    mostra(d, padrao, mais) {   // mais: troca qualquer opção; o sistema do cliente passa { icon: logo dele }
      const tipo = Object.hasOwn(BOTAO, d.tipo || '') ? d.tipo : 'aviso', botao = BOTAO[tipo];
      return self.registration.showNotification(d.titulo || padrao || 'HR Smart', {
        body: d.texto || '', badge: no(`aviso/icones/selo-${SELO[tipo] || tipo}.png`), icon: no('marca/hr-icone-192.png'), tag: d.tag || undefined, renotify: !!d.tag, vibrate: [180, 80, 180], timestamp: Date.now(), lang: 'pt-BR',
        actions: botao ? [{ action: 'abrir', title: botao }, { action: 'depois', title: 'Depois' }] : [], data: { url: d.url || './' }, ...mais
      });
    }
  };
})();
