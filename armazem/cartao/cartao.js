/* Cartão digital (abre pela plaquinha NFC). Lê o que o dono salva em Painel › Plaquinha. */
import { getFirestore, doc, onSnapshot } from '../demo/fb.js?v=3';
const C = window.STORE_CONFIG, db = getFirestore(), $ = i => document.getElementById(i), url = u => /^(https?:\/\/|tel:|mailto:)/i.test(u || '');
let zap = C.defaults.whatsapp;
const links = () => { $('wa').href = `https://wa.me/${zap}?text=${encodeURIComponent('Olá! Vim pelo cartão digital da ' + C.name + '.')}`; };
$('ig').href = C.defaults.instagram; $('msg').textContent = C.defaults.nfcMessage; links();
onSnapshot(doc(db, 'settings', 'store'), s => { const d = s.data() || {}; if (d.whatsapp) zap = d.whatsapp; if (url(d.instagram)) $('ig').href = d.instagram; links(); });
onSnapshot(doc(db, 'settings', 'nfcPublic'), s => {
  const d = s.data() || {}; $('msg').textContent = d.nfcMessage || C.defaults.nfcMessage;
  $('capa').querySelector('.minha')?.remove(); $('capa').classList.toggle('foto', !!d.nfcPhoto);
  if (d.nfcPhoto) { const i = new Image(); i.className = 'minha'; i.alt = C.name; i.src = d.nfcPhoto; $('capa').append(i); }
  document.querySelectorAll('[data-extra]').forEach(e => e.remove());
  (d.nfcLinks || []).filter(l => url(l.url)).forEach(l => { const a = document.createElement('a'); a.dataset.extra = 1; a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.label; $('gr').append(a); });
  $('wf').hidden = !(d.wifiPublic && d.wifiName); $('wn').textContent = d.wifiName || ''; $('wc').onclick = async () => { try { await navigator.clipboard.writeText(d.wifiPassword || ''); $('wc').textContent = 'Copiada'; } catch (e) { $('wc').textContent = d.wifiPassword || ''; } };
});
$('ct').onclick = () => { const v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + C.name, 'ORG:' + C.name, 'TEL;TYPE=CELL:+' + zap, 'URL:' + C.urls.loja, 'END:VCARD'].join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'armazem-da-grife.vcf'; a.click(); };
$('cp').onclick = async () => { const t = $('cp').querySelector('span'); try { if (navigator.share) await navigator.share({ title: C.name, url: location.href }); else { await navigator.clipboard.writeText(location.href); t.textContent = 'Link copiado'; } } catch (e) { /* desistiu */ } };
