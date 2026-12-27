/* Avisos do celular no Padrão HR (o que aparece com o aplicativo fechado). Usar no sw.js: importScripts('../kit/aviso/push.js?v=1')
   O Android desenha a caixa e escolhe a cor; daqui saem o selo pequeno (só o formato, branco), a imagem da direita, o texto e os botões.
   Título curto e que já diz o que é: fechado, o celular mostra umas 8 letras dele. O nome da pessoa vai no texto. */
(() => {
  const BASE = new URL('../kit/aviso/icones/', self.location.href).href, LOGO = new URL('../kit/marca/hr-icone-192.png', self.location.href).href;
  const TIPOS = {
    cadastro: { icon: 'cadastro.png', actions: [{ action: 'abrir', title: 'Decidir agora' }, { action: 'depois', title: 'Depois' }] },
    mensagem: { icon: 'mensagem.png', actions: [{ action: 'abrir', title: 'Ver mensagem' }, { action: 'depois', title: 'Depois' }] },
    pedido: { icon: 'pedido.png', actions: [{ action: 'abrir', title: 'Ver pedido' }, { action: 'depois', title: 'Depois' }] },
    ligado: { icon: 'ligado.png' }
  };
  self.HRPush = {
    selo: BASE + 'selo-hr.png',
    mostra(d, padrao) {
      const t = Object.hasOwn(TIPOS, d.tipo || '') ? TIPOS[d.tipo] : null;
      return self.registration.showNotification(d.titulo || padrao || 'HR Smart', {
        body: d.texto || '', badge: BASE + 'selo-hr.png', icon: t ? BASE + t.icon : LOGO,
        tag: d.tag || undefined, renotify: !!d.tag, vibrate: [180, 80, 180], timestamp: Date.now(), lang: 'pt-BR',
        actions: t?.actions || [], data: { url: d.url || './' }
      });
    }
  };
})();
