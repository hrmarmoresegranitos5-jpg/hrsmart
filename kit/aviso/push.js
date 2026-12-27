/* Avisos do celular no Padrão HR (o que aparece com o aplicativo fechado). Usar no sw.js: importScripts('../kit/aviso/push.js?v=1')
   O Android desenha a caixa e escolhe a cor; daqui saem o selo pequeno (só o formato, branco), a imagem da direita, o texto e os botões.
   Imagem da direita: iniciais de quem mandou (d.nome) com o selinho do assunto (d.tipo). É desenhada no próprio aparelho; se não der, entra o desenho pronto.
   Título curto e que já diz o que é: fechado, o celular mostra umas 8 letras dele. O nome da pessoa vai no texto. */
(() => {
  const BASE = new URL('../kit/aviso/icones/', self.location.href).href, LOGO = new URL('../kit/marca/hr-icone-192.png', self.location.href).href, LETRA = new URL('../kit/fontes/archivo.woff2', self.location.href).href;
  const depois = { action: 'depois', title: 'Depois' };
  const TIPOS = {
    cadastro: { cor: '#4a55d8', risco: 'M12 5v14M5 12h14', botao: 'Decidir agora' },
    mensagem: { cor: '#0f7f64', risco: 'M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z', botao: 'Ver mensagem' },
    pedido: { cor: '#ab4d16', risco: 'M4 20l1-4.500L15.800 4.700a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z', botao: 'Ver pedido' },
    ligado: { cor: '#1f7a45' }
  };
  const iniciais = n => { const p = String(n || '').normalize('NFC').split(/\s+/).filter(x => /^[\p{L}\p{N}]/u.test(x) && !/^(d[aeo]s?|e)$/i.test(x)); return ((p[0] ? [...p[0]][0] : '') + (p.length > 1 ? [...p[p.length - 1]][0] : '')).toUpperCase(); };
  async function rosto(nome, t) {
    const x = iniciais(nome); if (!x || !t.risco || typeof OffscreenCanvas === 'undefined') return '';
    try { const f = new FontFace('Archivo', `url(${LETRA})`, { weight: '100 900' }); await Promise.race([f.load().then(() => self.fonts.add(f)), new Promise(k => setTimeout(k, 1200))]); } catch { /* sem a letra, usa a do aparelho */ }
    const N = 256, c = new OffscreenCanvas(N, N), g = c.getContext('2d'), bola = (a, b, r) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); };
    g.fillStyle = t.cor; bola(122, 122, 120);
    g.fillStyle = '#fff'; g.font = `700 ${x.length > 1 ? 86 : 112}px Archivo, Roboto, sans-serif`; g.textAlign = 'center'; const m = g.measureText(x); g.fillText(x, 118, 112 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    g.globalCompositeOperation = 'destination-out'; bola(210, 210, 52); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fff'; bola(210, 210, 43);
    g.translate(210 - 26, 210 - 26); g.scale(52 / 24, 52 / 24); g.strokeStyle = t.cor; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(t.risco));
    const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return 'data:image/png;base64,' + btoa(s);
  }
  self.HRPush = {
    rosto: (nome, tipo) => rosto(nome, TIPOS[tipo]),
    async mostra(d, padrao) {
      const t = Object.hasOwn(TIPOS, d.tipo || '') ? TIPOS[d.tipo] : null;
      const icon = t ? await rosto(d.nome, t).catch(() => '') || BASE + d.tipo + '.png' : LOGO;
      return self.registration.showNotification(d.titulo || padrao || 'HR Smart', {
        body: d.texto || '', badge: BASE + 'selo-hr.png', icon, tag: d.tag || undefined, renotify: !!d.tag, vibrate: [180, 80, 180], timestamp: Date.now(), lang: 'pt-BR',
        actions: t?.botao ? [{ action: 'abrir', title: t.botao }, depois] : [], data: { url: d.url || './' }
      });
    }
  };
})();
