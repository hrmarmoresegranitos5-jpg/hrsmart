import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, signOut, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, createUserWithEmailAndPassword, sendEmailVerification, GoogleAuthProvider, signInWithPopup } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { terminate, clearIndexedDbPersistence, getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, getDocFromServer, getDocs, setDoc, collection, onSnapshot, addDoc, updateDoc, deleteDoc, deleteField, query, orderBy, limit, startAfter, where, runTransaction, writeBatch } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getStorage, ref as sRef, uploadBytesResumable, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';
import { toast, confirmDialog, setBusy, setInline, icon, openSheet } from './ui.js';
import { geraFaltantes, initCodigos, onLogin as codLogin, onLogout as codLogout, renderFormCodes, setFormCodes, getFormCodes, confereRepetidos, abrirImpressao, achaPorCodigo, beep, codigoDesconhecido } from './codigos.js?v=1';
import { initGestao, gestaoLogin, gestaoLogout } from './gestao.js?v=1';
import { initAtualizar } from './atualizar.js?v=1';
import { initImportar } from './importar.js?v=1';
import { initForma } from './forma.js';
import { initVisual } from './visual.js';
import { initCatalog, loadCatalog, allCategories, getCategory, setCategory, setColors, getColorsString, commitPendingColor, learnColors, onCategoriesChanged, colorHex, norm } from './catalog.js';

let pendingNew = null, hasPending = false;   // produto novo em envio (mesmo id em toda tentativa) / há gravações ainda não confirmadas
function makeDb(a) {
  /* Cache guardado no celular: o que a dona salva fica na fila e sobe sozinho, mesmo se ela fechar o app. */
  try { return initializeFirestore(a, { experimentalAutoDetectLongPolling: true, localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }, window.STORE_CONFIG.firestoreDatabase || '(default)'); }
  catch (e) { console.warn('Sem cache local, usando modo comum', e); return getFirestore(a, window.STORE_CONFIG.firestoreDatabase || '(default)'); }
}
const C = window.STORE_CONFIG, firebaseConfig = C.firebase;
const ADMIN_EMAILS = C.ownerEmails.map(e => String(e).toLowerCase());
/* Acesso guardado em dois lugares do computador (banco do navegador e cópia reserva), pra não cair o login sozinho */
function makeAuth(a) {
  try { return initializeAuth(a, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }); }
  catch (e) { return getAuth(a); }
}
const app = initializeApp(firebaseConfig), auth = makeAuth(app), db = makeDb(app), $ = s => document.querySelector(s);
/* Pede ao navegador pra nunca apagar os dados do painel quando o disco enche (era isso que derrubava o acesso às vezes) */
try { navigator.storage?.persist?.().then(ok => console.info('armazenamento permanente:', ok)); } catch (e) { /* sem suporte */ }
/* Sem internet: aviso claro e volta sozinho quando a conexão voltar */
function avisoRede() {
  if (navigator.onLine) { if (netBanner?.dataset.off) showNet(''); if (auth.currentUser) setTimeout(checkNet, 1500); return; }
  showNet('Sem internet no computador agora. Pode continuar: o que você lançar fica guardado e sobe sozinho quando a internet voltar.');
  if (netBanner) netBanner.dataset.off = '1';
}
addEventListener('online', avisoRede); addEventListener('offline', avisoRede); setTimeout(avisoRede, 2000);
const storage = getStorage(app); storage.maxUploadRetryTime = 20000; storage.maxOperationRetryTime = 20000;

/* Espera a gravação por até 'ms'. Se o servidor demorar, devolve 'lento' e a gravação continua na fila do celular. */
const queued = (write, ms = 10000) => Promise.race([write.then(() => 'ok'), new Promise(r => setTimeout(() => r('lento'), ms))]);

/* Verificação de conexão. Internet lenta/instável NÃO gera aviso para a dona: as gravações ficam na fila do celular e sobem sozinhas,
   e a checagem tenta de novo em silêncio. Só aparece um aviso curto quando o problema é de acesso/configuração (algo que não se resolve sozinho).
   Para diagnosticar, abra o painel com ?debug=1 e o motivo técnico aparece. */
const DEBUG_NET = /[?&]debug=1/.test(location.search);
const NET_FATAL = {
  'permission-denied': 'Sem permissão para salvar. Saia e entre de novo no painel; se continuar, avise o suporte.',
  'unauthenticated': 'Sua sessão expirou. Saia e entre de novo no painel.',
  'not-found': 'Não foi possível acessar o banco da loja. Avise o suporte.',
};
let netBanner = null, netFails = 0, netRetry = null;
function showNet(msg) {
  if (!msg) { if (netBanner) { netBanner.remove(); netBanner = null; } return; }
  if (!netBanner) {
    netBanner = document.createElement('div'); netBanner.setAttribute('role', 'status');
    netBanner.style.cssText = 'position:fixed;left:12px;right:12px;bottom:84px;z-index:9999;background:#292929;color:#fff;padding:11px 14px;border-radius:14px;font:600 14px/1.35 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)';
    document.body.appendChild(netBanner);
  }
  netBanner.textContent = msg;
}
/* Cache do celular travado (acontece no iPhone quando o painel fica aberto em mais de um lugar ou numa versão antiga):
   limpa o cache local e as cópias antigas do painel e abre de novo, sozinho, sem a dona precisar fechar nada. */
async function consertaCache() {
  let n = 0; try { n = +sessionStorage.getItem('bc-reparo') || 0; } catch (e) { /* sem acesso */ }
  if (n >= 2) return;   // já tentou nesta sessão: segue em silêncio, as gravações continuam na fila
  try { sessionStorage.setItem('bc-reparo', n + 1); } catch (e) { /* sem acesso */ }
  try { await terminate(db); } catch (e) { /* já parado */ }
  try { await clearIndexedDbPersistence(db); } catch (e) { console.warn('cache em uso', e); }
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* sem acesso */ }
  try { const rs = await navigator.serviceWorker?.getRegistrations(); for (const r of rs || []) await r.update(); } catch (e) { /* sem acesso */ }
  setTimeout(() => location.reload(), 400);
}
let pinging = false;
async function checkNet() {
  if (pinging || !auth.currentUser) return; pinging = true;
  clearTimeout(netRetry);
  try {
    await Promise.race([getDocFromServer(doc(db, 'settings', 'store')), new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 25000))]);
    netFails = 0; showNet('');
  } catch (e) {
    const code = String((e && e.code) || '').replace('firestore/', '');
    console.warn('Diagnóstico de conexão:', code, e);
    netFails++;
    if (DEBUG_NET) showNet('[debug] ' + code + ' (falhas: ' + netFails + ')');
    else if (code === 'failed-precondition' && netFails >= 2) consertaCache();
    else if (code === 'failed-precondition') showNet('');
    else if (NET_FATAL[code] && netFails >= 2) showNet(NET_FATAL[code]);
    else if (!NET_FATAL[code]) showNet('');   // lento/sem sinal: silencioso, tenta de novo sozinho
    netRetry = setTimeout(checkNet, Math.min(60000, 8000 * netFails));
  } finally { pinging = false; }
}
setInterval(() => { if (document.visibilityState === 'visible' && (hasPending || netBanner)) checkNet(); }, 20000);
addEventListener('online', checkNet);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(checkNet, 1500); });

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const optsList = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 20);

/* ------------------------------------------------------------------ */
/* Estado do formulário de produto                                     */
/* ------------------------------------------------------------------ */
let productImages = [], variantQty = {}, colorPhotos = {}, colorVideos = {}, productVideo = '', productsCache = [];
const PHOTO_MAX = 4, COLOR_MAX = 4, VIDEO_MAX_MB = 100;   // 100 MB é o limite por vídeo do Cloudinary (plano grátis)

/* ------------------------------------------------------------------ */
/* Envio de fotos e vídeos                                             */
/* ------------------------------------------------------------------ */
/* Fotos e vídeos vão para o Cloudinary (se o preset estiver no config.js) ou para o Firebase Storage. O produto guarda só o link. */
const CLD = C.cloudinary || {}, useCloud = !!(CLD.cloudName && CLD.uploadPreset);
function cloudPut(blob, kind, onp) {
  return new Promise((res, rej) => {
    const fd = new FormData(); fd.append('file', blob); fd.append('upload_preset', CLD.uploadPreset); fd.append('folder', 'products');
    const x = new XMLHttpRequest();
    x.open('POST', 'https://api.cloudinary.com/v1_1/' + CLD.cloudName + '/' + kind + '/upload');
    x.upload.onprogress = e => { if (onp && e.lengthComputable) onp(Math.round(100 * e.loaded / e.total)); };
    x.onerror = () => rej(Object.assign(new Error('rede'), { code: 'cloud/rede' }));
    x.onload = () => {
      let j = {}; try { j = JSON.parse(x.responseText); } catch (e) { /* resposta fora do padrão */ }
      if (x.status >= 200 && x.status < 300 && j.secure_url) res(j.secure_url);   // guarda o original; a loja pede a versão certa pra cada aparelho (qualidade máxima, formato que toca em tudo)
      else rej(Object.assign(new Error((j.error && j.error.message) || 'cloud'), { code: 'cloud/' + x.status }));
    };
    x.send(fd);
  });
}
function putFile(blob, ext, type, onp) {
  if (!/^image\/(jpeg|png|webp|gif)$|^video\/(mp4|webm|quicktime)$/.test(type)) throw new Error('tipo');
  if (blob.size > 60 * 1048576) throw new Error('grande');
  if (useCloud) return cloudPut(blob, /^video\//.test(type) ? 'video' : 'image', onp);
  return new Promise((res, rej) => {
    const r = sRef(storage, 'products/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext);
    const t = uploadBytesResumable(r, blob, { contentType: type, cacheControl: 'public,max-age=31536000' });
    t.on('state_changed', s => onp && onp(Math.round(100 * s.bytesTransferred / s.totalBytes)), rej, () => getDownloadURL(r).then(res, rej));
  });
}
/* Se o envio falhar, a foto cai no modo antigo (texto no Firestore); vídeo exige o envio funcionando. */
async function uploadImage(file, kind) {
  if (kind === 'nfc') return shrink(file, 1000, .8, 220000);
  try {
    // Foto do catálogo em qualidade máxima: até 3200 px (dá zoom nos detalhes do tecido) e JPEG 0,93.
    // A loja entrega cada foto em WebP/AVIF no tamanho da tela (Cloudinary), então fica nítida e leve.
    const blob = await shrinkBlob(file, 3200, .93, 9.5 * 1048576);
    return await putFile(blob, 'jpg', 'image/jpeg');
  } catch (e) {
    if (useCloud) throw e; // Cloudinary ligado: mostra o erro em vez de gravar foto pesada no produto
    console.warn('Envio indisponível, usando foto reduzida', e);
    return kind === 'color' ? shrink(file, 700, .8, 65000) : shrink(file, 800, .8, 110000);
  }
}
async function uploadVideo(file, onp) {
  if (!/^video\//.test(file.type)) throw new Error('tipo');
  if (file.size > VIDEO_MAX_MB * 1048576) throw new Error('grande');
  const ext = ((file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4').slice(0, 4);
  return putFile(file, ext, file.type, onp);
}
// Mesma redução nítida do shrink(), mas direto em arquivo (sem o limite de texto do data URL)
function shrinkBlob(file, max, q, maxBytes) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = async () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k);
      let src = img, sw = img.width, sh = img.height;
      while (sw / 2 > w && sh / 2 > h) { const t = document.createElement('canvas'); t.width = Math.round(sw / 2); t.height = Math.round(sh / 2); const tx = t.getContext('2d'); tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high'; tx.drawImage(src, 0, 0, t.width, t.height); src = t; sw = t.width; sh = t.height; }
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(src, 0, 0, w, h);
      URL.revokeObjectURL(u);
      const gera = qq => new Promise(r => c.toBlob(r, 'image/jpeg', qq));
      let quality = q, b = await gera(quality);
      while (b && b.size > maxBytes && quality > .5) { quality -= .06; b = await gera(quality); }
      if (!b || b.size > maxBytes) rej(new Error('grande')); else res(b);
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    img.src = u;
  });
}
function shrink(file, max, q, maxLen) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      let w = img.width, h = img.height;
      const k = Math.min(1, max / Math.max(w, h));
      w = Math.round(w * k); h = Math.round(h * k);
      // Reduz em etapas (metade por vez) com suavização alta: foto nítida, sem serrilhado
      let src = img, sw = img.width, sh = img.height;
      while (sw / 2 > w && sh / 2 > h) {
        const t = document.createElement('canvas'); t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
        const tx = t.getContext('2d'); tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high'; tx.drawImage(src, 0, 0, t.width, t.height);
        src = t; sw = t.width; sh = t.height;
      }
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(src, 0, 0, w, h);
      URL.revokeObjectURL(u);
      let quality = q, out = c.toDataURL('image/jpeg', quality);
      while (out.length > maxLen && quality > .35) { quality -= .07; out = c.toDataURL('image/jpeg', quality); }
      if (out.length > maxLen) rej(new Error('grande')); else res(out);
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    img.src = u;
  });
}

/* ------------------------------------------------------------------ */
/* Fotos: grade com botão "Adicionar" (no lugar do seletor do sistema) */
/* ------------------------------------------------------------------ */
function photoGrid(arr, max, kind, label) {
  const wrap = document.createElement('div'); wrap.className = 'pgrid';
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*'; input.multiple = true; input.hidden = true;
  let pending = 0;
  const draw = () => {
    wrap.replaceChildren(input);   // o seletor escondido fica sempre dentro da grade
    arr.forEach((src, i) => {
      const t = document.createElement('div'); t.className = 'ptile';
      const im = document.createElement('img'); im.src = src; im.alt = '';
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.innerHTML = icon('x', 14);
      x.setAttribute('aria-label', 'Remover foto ' + (i + 1) + (label ? ' de ' + label : ''));
      x.onclick = () => { arr.splice(i, 1); draw(); };
      t.append(im, x);
      if (kind === 'product' && i === 0 && arr.length > 1) { const b = document.createElement('span'); b.className = 'cover'; b.textContent = 'Capa'; t.appendChild(b); }
      wrap.appendChild(t);
    });
    for (let n = 0; n < pending; n++) { const l = document.createElement('div'); l.className = 'ptile load'; l.innerHTML = '<span class="spin" role="status" aria-label="Enviando foto"></span>'; wrap.appendChild(l); }
    if (arr.length + pending < max) {
      const add = document.createElement('button'); add.type = 'button'; add.className = 'ptile add';
      add.setAttribute('aria-label', 'Adicionar fotos' + (label ? ' de ' + label : ''));
      add.innerHTML = icon('camera', 22) + '<span>Adicionar</span><small>' + arr.length + '/' + max + '</small>';
      add.onclick = () => input.click();
      wrap.appendChild(add);
    }
  };
  input.onchange = async () => {
    const files = [...input.files]; input.value = '';
    const room = max - arr.length - pending, take = files.slice(0, Math.max(0, room));
    if (files.length > take.length) toast('Cabem no máximo ' + max + ' fotos aqui.', { type: 'info' });
    if (!take.length) return;
    pending += take.length; draw();
    let failed = 0, lastCode = '';
    for (const f of take) {
      try { arr.push(await uploadImage(f, kind)); } catch (err) { console.error(err); failed++; lastCode = String(err.code || err.message || ''); }
      pending--; draw();
    }
    if (failed) toast(failed === 1 ? 'Não consegui usar uma das fotos. Tente outra.' : 'Não consegui usar ' + failed + ' fotos. Tente outras.' + (lastCode ? ' (código: ' + lastCode.replace('cloud/', '') + ')' : ''), { type: 'error', duration: 9000 });
  };
  draw();
  return wrap;
}
function renderProductPhotos() { const b = $('#productPhotoBox'); if (b) b.replaceChildren(photoGrid(productImages, PHOTO_MAX, 'product', '')); renderVitrine(); }

/* ------------------------------------------------------------------ */
/* Vídeo                                                               */
/* ------------------------------------------------------------------ */
function videoBox(url, set) {
  const w = document.createElement('div'); w.className = 'vbox';
  if (url) {
    const v = document.createElement('video'); v.src = url + '#t=0.1'; v.controls = true; v.preload = 'metadata'; v.playsInline = true;
    const x = document.createElement('button'); x.type = 'button'; x.className = 'btn btn-soft btn-sm'; x.style.justifySelf = 'start';
    x.innerHTML = icon('trash', 17) + '<span>Remover vídeo</span>';
    x.onclick = () => set('');
    w.append(v, x);
    return w;
  }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'vpick';
  const idle = icon('video', 26) + '<span class="vt"><b>Adicionar vídeo</b><small>1 vídeo, até ' + VIDEO_MAX_MB + ' MB</small></span>';
  b.innerHTML = idle;
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'video/*'; i.hidden = true;
  b.onclick = () => i.click();
  i.onchange = async () => {
    const f = i.files[0]; if (!f) return;
    b.disabled = true;
    b.innerHTML = '<span class="spin" style="border-color:color-mix(in srgb,var(--rose) 30%,#fff);border-top-color:var(--vinho)"></span><span class="vt"><b>Enviando vídeo…</b><span class="vbar"><i></i></span></span>';
    try {
      set(await uploadVideo(f, n => { const bar = b.querySelector('.vbar i'); if (bar) bar.style.width = n + '%'; }));
      toast('Vídeo enviado.', { type: 'success' });
    } catch (err) {
      console.error(err);
      toast(err.message === 'grande' ? 'Esse vídeo passa de ' + VIDEO_MAX_MB + ' MB. Corte o vídeo pra uns 30 segundos (em 4K) ou grave em 1080p.'
        : err.message === 'tipo' ? 'Escolha um arquivo de vídeo.'
        : /^cloud\//.test(err.code || '') ? 'O Cloudinary não aceitou o envio. Confira se o preset está como Não assinado (Unsigned). (código: ' + String(err.code).replace('cloud/', '') + ')'
        : err.code === 'storage/unauthorized' ? 'O Firebase não deixou enviar: as regras do Storage não estão publicadas. (código: unauthorized)'
        : /bucket-not-found|project-not-found|unknown|retry-limit/.test(err.code || '') ? 'O Firebase Storage não está ativo neste projeto. (código: ' + String(err.code).replace('storage/', '') + ')'
        : 'Não consegui enviar o vídeo. Confira a internet e o Firebase Storage. (código: ' + String(err.code || err.message).replace('storage/', '') + ')', { type: 'error' });
      b.disabled = false; b.innerHTML = idle;
    }
    i.value = '';
  };
  w.append(b, i);
  return w;
}
function renderProductVideo() { const b = $('#productVideoBox'); if (b) b.replaceChildren(videoBox(productVideo, u => { productVideo = u; renderProductVideo(); })); }

/* Fotos e vídeo de cada cor */
function renderColorPhotos() {
  const box = $('#colorPhotoBox'), list = $('#colorPhotoList'); if (!box || !list) return;
  const cs = optsList($('#productColors').value);
  box.hidden = !cs.length; list.replaceChildren();
  cs.forEach(c => {
    const arr = colorPhotos[c] || (colorPhotos[c] = []);
    const row = document.createElement('div'); row.className = 'cprow';
    const h = document.createElement('b'), hex = colorHex(c);
    h.innerHTML = '<i class="dot"' + (hex ? ' style="background:' + hex + '"' : '') + '></i>'; h.append(document.createTextNode(c));
    row.append(h, photoGrid(arr, COLOR_MAX, 'color', c), videoBox(colorVideos[c] || '', u => { colorVideos[c] = u; renderColorPhotos(); }));
    list.appendChild(row);
  });
}

/* ------------------------------------------------------------------ */
/* Estoque por tamanho e cor                                           */
/* ------------------------------------------------------------------ */
const vKey = (sz, c) => [sz || '', c || ''].join('|');
function variantCombos() {
  const sz = optsList($('#productSizes').value), co = optsList($('#productColors').value);
  if (!sz.length && !co.length) return [];
  const S = sz.length ? sz : [''], K = co.length ? co : [''], out = [];
  S.forEach(a => K.forEach(b => out.push({ key: vKey(a, b), label: [a, b].filter(Boolean).join(' · ') })));
  return out;
}
function captureVariants() { document.querySelectorAll('#variantGrid input').forEach(i => { variantQty[i.dataset.k] = Math.max(0, Math.floor(Number(i.value) || 0)); }); }
function buildVariantGrid(legacyStock) {
  const combos = variantCombos(), box = $('#variantBox'), grid = $('#variantGrid');
  box.hidden = !combos.length; $('#stockLabel').hidden = !!combos.length; $('#productStock').required = !combos.length;
  grid.replaceChildren();
  combos.forEach(c => {
    const r = document.createElement('div'); r.className = 'vrow';
    const sp = document.createElement('span'); sp.textContent = c.label;
    const st = document.createElement('div'); st.className = 'vstep';
    const mk = (d, ic, lbl) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ibtn'; b.dataset.d = d; b.innerHTML = icon(ic, 18); b.setAttribute('aria-label', lbl + ' ' + c.label); return b; };
    const inp = document.createElement('input'); inp.type = 'number'; inp.min = '0'; inp.step = '1'; inp.inputMode = 'numeric'; inp.dataset.k = c.key; inp.value = variantQty[c.key] ?? 0; inp.setAttribute('aria-label', 'Quantidade ' + c.label);
    st.append(mk(-1, 'minus', 'Diminuir'), inp, mk(1, 'plus', 'Aumentar'));
    r.append(sp, st); grid.appendChild(r);
  });
  renderFormCodes(variantCombos());
  const lg = $('#variantLegacy');
  if (legacyStock !== undefined && combos.length) { lg.hidden = false; lg.textContent = 'Estoque antigo desta peça: ' + legacyStock + ' no total. Distribua nas combinações acima.'; }
  else if (legacyStock === undefined && !lg.dataset.keep) lg.hidden = true;
}
$('#variantGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const inp = b.parentElement.querySelector('input'); inp.value = Math.max(0, Math.floor(Number(inp.value) || 0) + Number(b.dataset.d));
});
function currentVariants() {
  const combos = variantCombos(); if (!combos.length) return null;
  captureVariants();
  const out = {}; combos.forEach(c => { out[c.key] = variantQty[c.key] || 0; });
  return out;
}
/* Tamanhos ou cores mudaram */
function onVariantInputs() { captureVariants(); buildVariantGrid(); renderColorPhotos(); renderVitrine(); }
$('#productSizes').addEventListener('input', onVariantInputs);

let lowLimit = 2, listFilter = 'all';
/* Tamanhos em botões (o texto separado por vírgula continua guardado em #productSizes) */
const SIZE_PRESETS = ['P', 'M', 'G', 'GG', '36', '38', '40', '42', 'Único'];
const sameSize = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
function setSizes(str) { $('#productSizes').value = str || ''; renderSizeChips(); }
function renderSizeChips() {
  const box = $('#sizeChips'); if (!box) return;
  const cur = optsList($('#productSizes').value);
  const all = [...SIZE_PRESETS, ...cur.filter(c => !SIZE_PRESETS.some(p => sameSize(p, c)))];
  box.replaceChildren(...all.map(sz => {
    const on = cur.some(c => sameSize(c, sz));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (on ? ' on' : ''); b.dataset.size = sz; b.textContent = sz; b.setAttribute('aria-pressed', on);
    return b;
  }));
}
function writeSizes(list) {
  const rank = s => { const i = SIZE_PRESETS.findIndex(p => sameSize(p, s)); return i < 0 ? 999 : i; };
  const sorted = list.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i).map(x => x.s);
  setSizes(sorted.join(', ')); onVariantInputs();
}
$('#sizeChips').addEventListener('click', e => {
  const b = e.target.closest('[data-size]'); if (!b) return;
  const cur = optsList($('#productSizes').value), sz = b.dataset.size;
  writeSizes(cur.some(c => sameSize(c, sz)) ? cur.filter(c => !sameSize(c, sz)) : [...cur, sz]);
});
function addCustomSize() {
  const inp = $('#sizeInput'), add = inp.value.split(',').map(x => x.trim()).filter(Boolean);
  if (!add.length) return;
  const cur = optsList($('#productSizes').value);
  add.forEach(a => { if (!cur.some(c => sameSize(c, a))) cur.push(a); });
  inp.value = ''; writeSizes(cur);
}
$('#sizeAdd').addEventListener('click', addCustomSize);
$('#sizeInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); } });
renderSizeChips();

/* Prévia: como a peça aparece na vitrine */
let vitKey = '';
function renderVitrine() {
  const ph = $('#vitPh'); if (!ph) return;
  captureVariants();
  const vm = currentVariants(), n = vm ? Object.values(vm).reduce((a, b) => a + b, 0) : Math.max(0, Math.floor(Number($('#productStock').value) || 0));
  const price = Number($('#productPrice').value) || 0, sale = Number($('#productSalePrice').value) || 0;
  const onSale = $('#productOnSale').checked && sale > 0 && sale < price;
  const cp = optsList($('#productColors').value).map(c => (colorPhotos[c] || [])[0]).find(Boolean);
  const img = productImages[0] || cp || '';
  const name = $('#productName').value.trim() || 'Nome da peça';
  const st = n <= 0 ? 'out' : n <= lowLimit ? 'low' : 'ok';
  const stTxt = st === 'out' ? 'Esgotado' : n + ' em estoque' + (st === 'low' ? ' · estoque baixo' : '');
  const key = [img, name, price, sale, onSale, stTxt].join('\u0001'); if (key === vitKey) return; vitKey = key;
  ph.replaceChildren();
  if (img) { const im = document.createElement('img'); im.src = img; im.alt = ''; ph.appendChild(im); } else ph.textContent = 'Foto';
  $('#vitName').textContent = name;
  const pr = $('#vitPrice'); pr.replaceChildren();
  if (onSale) { const o = document.createElement('s'); o.textContent = money(price); pr.append(money(sale) + ' ', o); } else pr.textContent = money(price);
  const sp = $('#vitStock'); sp.textContent = stTxt; sp.className = 'vit-stk ' + st;
}
['input', 'change', 'click'].forEach(t => $('#productForm').addEventListener(t, () => requestAnimationFrame(renderVitrine)));
setInterval(renderVitrine, 800);
renderVitrine();

/* Categorias e cores (catalog.js) */
initCatalog({ db, getProducts: () => productsCache, onColorsChange: onVariantInputs });
onCategoriesChanged(() => renderProductList());

/* ------------------------------------------------------------------ */
/* Formulário de produto                                               */
/* ------------------------------------------------------------------ */
const setSubmitLabel = () => { $('#productSubmit').textContent = $('#productId').value ? 'Atualizar produto' : 'Salvar produto'; };
function clearProduct() {
  setFormCodes({});
  variantQty = {}; colorPhotos = {}; colorVideos = {}; productVideo = '';
  $('#productForm').reset(); productImages = [];
  setCategory(''); setColors(''); renderSizeChips();
  renderProductPhotos(); renderColorPhotos(); renderProductVideo();
  $('#productId').value = ''; $('#productStock').value = 1;
  buildVariantGrid(); setSubmitLabel();
  pendingNew = null; discardDraft(); baseline = snapStr();
}
const formDirty = () => !!($('#productId').value || $('#productName').value.trim() || $('#productModel').value.trim() || $('#productCollection').value.trim() || $('#productPrice').value || $('#productDescription').value.trim() || $('#productSizes').value.trim() || getColorsString() || getCategory() || productImages.length || productVideo);
$('#productCancel').onclick = async () => {
  if (formDirty()) {
    const ok = await confirmDialog({ title: 'Limpar o formulário?', message: 'O que você preencheu e ainda não salvou será descartado.', confirmText: 'Limpar', cancelText: 'Continuar editando' });
    if (!ok) return;
  }
  clearProduct();
};

$('#productForm').onsubmit = async e => {
  e.preventDefault();
  commitPendingColor();
  const price = Number($('#productPrice').value), sale = Number($('#productSalePrice').value || 0);
  const vm = currentVariants(), stock = vm ? Object.values(vm).reduce((a, b) => a + b, 0) : Number($('#productStock').value);
  const fail = msg => toast(msg, { type: 'error' });
  if (!getCategory()) { fail('Escolha a categoria da peça.'); $('#catPicker').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (!(price > 0) || !(stock >= 0)) return fail('Confira preço e estoque.');
  const wantsSale = $('#productOnSale').checked;
  if (wantsSale && !(sale > 0)) return fail('Informe o preço promocional ou desligue a promoção.');
  if (sale > 0 && sale >= price) return fail('O preço promocional precisa ser menor que o preço normal.');
  const precoVista = Number($('#productVista').value || 0);
  if (precoVista > 0 && precoVista >= price) return fail('O preço à vista precisa ser menor que o preço normal.');

  const csNow = optsList($('#productColors').value);
  const cpArr = csNow.filter(c => (colorPhotos[c] || []).length || colorVideos[c]).map(c => ({ color: c, images: (colorPhotos[c] || []).slice(0, COLOR_MAX), video: colorVideos[c] || '' }));
  const data = {
    name: $('#productName').value.trim(), model: $('#productModel').value.trim(), collection: $('#productCollection').value.trim(), category: getCategory(), description: $('#productDescription').value.trim(),
    price, precoVista: precoVista > 0 ? precoVista : 0, salePrice: sale, onSale: wantsSale && sale > 0, featured: $('#productFeatured').checked, matchWith: $('#productMatch').value.trim(), sizes: $('#productSizes').value.trim(), colors: $('#productColors').value.trim(),
    stock, variants: vm || {},
    image: productImages[0] || (cpArr.find(x => x.images.length) || { images: [''] }).images[0],
    images: productImages, colorPhotos: cpArr, video: productVideo, updatedAt: new Date().toISOString()
  };
  await geraFaltantes(variantCombos());
  { const cc = getFormCodes(variantCombos()); data.barcodes = cc.barcodes; data.codes = cc.codes;
    const rep = cc.codes.length ? await confereRepetidos($('#productId').value || (pendingNew && pendingNew.id) || '', cc.codes) : '';
    if (rep) return fail(rep); }
  const kb = Math.round(JSON.stringify(data).length / 1024);
  if (kb > 950) return fail('Fotos demais para esta peça (' + kb + ' KB, o limite é cerca de 950 KB). Tire algumas fotos e salve de novo.');

  const btn = $('#productSubmit'), id = $('#productId').value;
  if (!id && !pendingNew) pendingNew = { id: doc(collection(db, 'products')).id, createdAt: new Date().toISOString() };
  const pn = id ? null : pendingNew, ref = doc(db, 'products', id || pn.id);
  setBusy(btn, true, 'Salvando…');
  try {
    /* setDoc com id fixo: se a dona tocar em Salvar de novo, atualiza o mesmo produto em vez de criar outro. */
    const write = id ? updateDoc(ref, data) : setDoc(ref, { ...data, createdAt: pn.createdAt }, { merge: true });
    const first = await Promise.race([write.then(() => 'ok'), new Promise(r => setTimeout(() => r('lento'), 12000))]);
    if (first === 'ok') {
      await learnColors().catch(() => {});
      toast(id ? 'Produto atualizado e já está na loja.' : 'Produto salvo e já está na vitrine.', { type: 'success', action: { label: 'Ver loja', onClick: () => window.open(C.urls.loja, '_blank', 'noopener') } });
      clearProduct(); if (window.__fechaForm) window.__fechaForm();
    } else {
      /* Internet fraca: o produto já está na fila do celular. O formulário e o rascunho ficam até o servidor confirmar. */
      toast('Salvo neste celular. Está subindo para a loja (internet fraca). Pode continuar usando o app; avisamos quando chegar.', { type: 'info', duration: 9000 }); checkNet();
      write.then(async () => {
        await learnColors().catch(() => {});
        toast('Produto enviado para a loja.', { type: 'success', action: { label: 'Ver loja', onClick: () => window.open(C.urls.loja, '_blank', 'noopener') } });
        if ((id && $('#productId').value === id) || (pn && pendingNew === pn)) clearProduct();
      }).catch(err => { console.error(err); toast('O envio do produto falhou. Toque em Salvar produto de novo (o que você preencheu continua aqui).', { type: 'error', duration: 9000 }); });
    }
  } catch (err) {
    console.error(err);
    toast('Não foi possível salvar. Verifique a conexão e tente de novo (o que você preencheu continua aqui).', { type: 'error', duration: 9000 });
  } finally { setBusy(btn, false); setSubmitLabel(); }
};

/* ------------------------------------------------------------------ */
/* Rascunho automático (fica neste celular, por e-mail)                */
/* ------------------------------------------------------------------ */
let baseline = '', lastSaved = '';
const draftKey = () => 'bc-rascunho:' + String((auth.currentUser && auth.currentUser.email) || '').toLowerCase();
function draftSnapshot() {
  captureVariants();
  return {
    id: $('#productId').value, pid: pendingNew ? pendingNew.id : '', pca: pendingNew ? pendingNew.createdAt : '', name: $('#productName').value, model: $('#productModel').value, collection: $('#productCollection').value, category: getCategory(), description: $('#productDescription').value,
    price: $('#productPrice').value, precoVista: $('#productVista').value, salePrice: $('#productSalePrice').value, sizes: $('#productSizes').value, colors: getColorsString(),
    stock: $('#productStock').value, onSale: $('#productOnSale').checked, featured: $('#productFeatured').checked, matchWith: $('#productMatch').value, variantQty: { ...variantQty },
    images: [...productImages], colorPhotos: JSON.parse(JSON.stringify(colorPhotos)), colorVideos: { ...colorVideos }, video: productVideo
  };
}
const snapStr = () => JSON.stringify(draftSnapshot());
const hasContent = d => !!(String(d.name).trim() || String(d.model||'').trim() || String(d.collection||'').trim() || d.price || String(d.description).trim() || String(d.sizes).trim() || d.colors || (d.images || []).length || d.video || Object.values(d.colorPhotos || {}).some(a => a && a.length) || Object.values(d.colorVideos || {}).some(Boolean));
const hhmm = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function ago(iso) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 2) return 'há pouco'; if (m < 60) return 'há ' + m + ' min';
  if (m < 1440) return 'há ' + Math.round(m / 60) + ' h'; return 'em ' + new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}
function showDraftNote(at) {
  const n = $('#draftNote'); if (!n) return;
  n.hidden = !at; if (at) n.innerHTML = icon('check', 16) + '<span>Rascunho salvo automaticamente às ' + hhmm(at) + '</span>';
}
function saveDraft() {
  if (!auth.currentUser || $('#settingsCard').hidden) return;
  const s = snapStr(); if (s === baseline || s === lastSaved) return;
  const d = JSON.parse(s); if (!hasContent(d)) return;
  const at = new Date().toISOString(), put = v => localStorage.setItem(draftKey(), JSON.stringify({ at, d: v }));
  try { put(d); }
  catch (e) { // sem espaço no celular: guarda sem as fotos reduzidas em texto
    try { const web = a => (a || []).filter(x => /^https:/.test(x)); put({ ...d, images: web(d.images), colorPhotos: Object.fromEntries(Object.entries(d.colorPhotos || {}).map(([k, v]) => [k, web(v)])) }); }
    catch (e2) { console.warn('Não deu para guardar o rascunho', e2); return; }
  }
  lastSaved = s; showDraftNote(at); $('#draftBanner').hidden = true;
}
function readDraft() { try { return JSON.parse(localStorage.getItem(draftKey())); } catch (e) { return null; } }
function discardDraft() { try { localStorage.removeItem(draftKey()); } catch (e) { /* sem acesso */ } lastSaved = ''; showDraftNote(''); const b = $('#draftBanner'); if (b) b.hidden = true; }

function showDraftBanner() {
  const box = $('#draftBanner'), r = readDraft();
  if (!r || !r.d || !hasContent(r.d) || snapStr() !== baseline) { box.hidden = true; return; }
  const nm = String(r.d.name || '').trim() || 'Peça sem nome';
  box.innerHTML = `<div class="t"><b>Você tem um rascunho</b><span></span><small>${r.d.id ? 'Edição de uma peça já cadastrada · ' : ''}salvo ${ago(r.at)}</small></div><div class="acts"><button type="button" class="btn btn-primary btn-sm" data-draft="go">Continuar</button><button type="button" class="btn btn-soft btn-sm" data-draft="drop">Descartar</button></div>`;
  box.querySelector('.t span').textContent = nm;
  box.hidden = false;
}
function applyDraft(d) { if (window.__abreForm) window.__abreForm();
  variantQty = { ...(d.variantQty || {}) }; colorPhotos = d.colorPhotos || {}; colorVideos = d.colorVideos || {};
  productVideo = d.video || ''; productImages = (d.images || []).slice(0, PHOTO_MAX);
  const has = i => i && productsCache.some(p => p.id === i), editId = has(d.id) ? d.id : (has(d.pid) ? d.pid : '');
  const editing = !!editId; pendingNew = !editing && d.pid ? { id: d.pid, createdAt: d.pca || new Date().toISOString() } : null;
  $('#productId').value = editId;
  $('#productName').value = d.name || ''; $('#productModel').value = d.model || ''; $('#productCollection').value = d.collection || ''; $('#productDescription').value = d.description || '';
  $('#productPrice').value = d.price || ''; $('#productVista').value = d.precoVista || ''; $('#productSalePrice').value = d.salePrice || ''; setSizes(d.sizes || '');
  setCategory(d.category || ''); setColors(d.colors || '', { fromProduct: !!editing });
  $('#productStock').value = d.stock === '' || d.stock == null ? 1 : d.stock; $('#productOnSale').checked = !!d.onSale; $('#productFeatured').checked = !!d.featured; $('#productMatch').value = d.matchWith || '';
  buildVariantGrid(); renderProductPhotos(); renderColorPhotos(); renderProductVideo(); setSubmitLabel();
  $('#draftBanner').hidden = true; lastSaved = '';
  toast('Rascunho restaurado.', { type: 'success', duration: 2600 });
  $('#productForm').scrollIntoView({ behavior: 'smooth' });
}
$('#draftBanner').addEventListener('click', async e => {
  const b = e.target.closest('[data-draft]'); if (!b) return;
  const r = readDraft(); if (!r) return;
  if (b.dataset.draft === 'go') return applyDraft(r.d);
  const ok = await confirmDialog({ title: 'Descartar o rascunho?', message: 'O que você tinha preenchido será apagado.', confirmText: 'Descartar', danger: true });
  if (ok) { discardDraft(); toast('Rascunho descartado.', { type: 'info', duration: 2400 }); }
});
setInterval(saveDraft, 2500);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveDraft(); });
addEventListener('pagehide', saveDraft);

/* ------------------------------------------------------------------ */
/* Lista de produtos (agrupada por categoria)                          */
/* ------------------------------------------------------------------ */
/* ---------- Estoque baixo ---------- */
const stockTotal = p => {
  const v = p.variants;
  if (v && typeof v === 'object' && Object.keys(v).length) return Object.values(v).reduce((a, x) => a + (Number(x) || 0), 0);
  const n = Number(p.stock); return Number.isFinite(n) ? n : 0;
};
const stockState = p => { const n = stockTotal(p); return n <= 0 ? 'out' : n <= lowLimit ? 'low' : 'ok'; };
const emptyCombos = p => Object.entries(p.variants || {}).filter(([, v]) => !(Number(v) > 0)).map(([k]) => k.split('|').filter(Boolean).join(' · ')).filter(Boolean);
const stockPill = p => { const st = stockState(p), n = stockTotal(p); return st === 'out' ? '<span class="stk out">Esgotado</span>' : st === 'low' ? '<span class="stk low">' + (n === 1 ? 'Última peça' : 'Últimas ' + n) + '</span>' : ''; };
const stockLine = p => { const st = stockState(p), n = stockTotal(p); return st === 'out' ? '<small class="stk-line out">Esgotado</small>' : '<small class="stk-line ' + st + '">' + n + ' em estoque' + (st === 'low' ? ' · estoque baixo' : '') + '</small>'; };
const refreshResumo = () => renderResumo();
const needsRestock = () => productsCache.filter(p => stockState(p) !== 'ok').sort((a, b) => stockTotal(a) - stockTotal(b) || String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
function refreshStock() { renderProductList(); renderRestock(); renderResumo(); }

function renderRestock() {
  const need = needsRestock(), box = $('#restock'), badge = $('#stockBadge');
  if (badge) { badge.hidden = !need.length; badge.textContent = need.length > 9 ? '9+' : need.length; badge.title = need.length + ' para repor'; }
  if (!box) return;
  if (!need.length) { box.replaceChildren(); return; }
  const rows = need.slice(0, 5).map(p => `<button type="button" data-restock="${esc(p.id)}">${stockPill(p)}<span class="nm">${esc(p.name || 'Produto sem nome')}</span>${icon('edit', 17)}</button>`).join('');
  box.innerHTML = `<div class="restock"><b>Precisa repor (${need.length})</b>${rows}${need.length > 5 ? '<button type="button" data-restock-all class="more">Ver todos os ' + need.length + '</button>' : ''}</div>`;
}
$('#restock').addEventListener('click', e => {
  const one = e.target.closest('[data-restock]');
  if (one) return editProduct(one.dataset.restock);
  if (e.target.closest('[data-restock-all]')) { listFilter = 'low'; renderProductList(); document.querySelector('[data-tab="produtos"]').click(); setTimeout(() => $('#stockFilter').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
});
$('#stockFilter').addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) { listFilter = b.dataset.filter; renderProductList(); } });

let plBusca = '', plFiltro = 'todas', plCat = '', plMax = 60;
const sem0 = c => String(c || '').replace(/^0+(?=\d)/, '');
function renderProductList() {
  const box = $('#adminProducts'), fbox = $('#stockFilter');
  if (fbox) fbox.innerHTML = '';
  if (listFilter === 'low') { plFiltro = 'baixo'; listFilter = 'all'; }
  const semFoto = p => !p.image && !(Array.isArray(p.images) && p.images.length);
  const tot = productsCache.length, nSemFoto = productsCache.filter(semFoto).length, nEst = productsCache.filter(p => stockTotal(p) > 0).length, nEsg = productsCache.filter(p => stockState(p) === 'out').length, nBaixo = productsCache.filter(p => stockState(p) === 'low').length;
  const ch = (f, t, n) => `<button type="button" class="chip${plFiltro === f ? ' on' : ''}" data-pf="${f}">${t} <b>${n}</b></button>`;
  $('#plFiltro').innerHTML = ch('todas', 'Todas', tot) + ch('semfoto', 'Sem foto', nSemFoto) + ch('estoque', 'Com estoque', nEst) + (nBaixo ? ch('baixo', 'Estoque baixo', nBaixo) : '') + ch('esgotadas', 'Esgotadas', nEsg);
  const cats = [...new Set(productsCache.map(p => (p.category || 'Outros').trim() || 'Outros'))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const sel = $('#plCat'); if (sel) { const v = plCat; sel.innerHTML = '<option value="">Todas as categorias</option>' + cats.map(c => `<option${c === v ? ' selected' : ''}>${esc(c)}</option>`).join(''); }
  if (!tot) { box.innerHTML = '<div class="empty-state">' + icon('tag', 30) + '<b>Nenhum produto ainda</b><span>Toque em Nova peça para cadastrar.</span></div>'; return; }
  const t = norm(plBusca), dig = sem0(plBusca.replace(/\D/g, ''));
  let lista = productsCache.filter(p => {
    if (plCat && ((p.category || 'Outros').trim() || 'Outros') !== plCat) return false;
    if (plFiltro === 'semfoto' && !semFoto(p)) return false;
    if (plFiltro === 'estoque' && !(stockTotal(p) > 0)) return false;
    if (plFiltro === 'esgotadas' && stockState(p) !== 'out') return false;
    if (plFiltro === 'baixo' && stockState(p) !== 'low') return false;
    if (!t) return true;
    if (dig.length >= 4 && (p.codes || []).some(c => sem0(c).includes(dig))) return true;
    return norm([p.name, p.model, p.category, p.collection].join(' ')).includes(t);
  });
  lista.sort((a, b) => (stockTotal(b) > 0) - (stockTotal(a) > 0) || String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
  const n = lista.length; lista = lista.slice(0, plMax);
  box.innerHTML = `<p class="pl-count">${n} ${n === 1 ? 'peça' : 'peças'}${t ? ` para “${esc(plBusca)}”` : ''}</p>` + lista.map(p => {
    const foto = p.image || (Array.isArray(p.images) && p.images[0]) || '', est = stockTotal(p), code = (p.codes || [])[0] || '';
    return `<article class="admin-item pl-it" data-id="${esc(p.id)}">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : `<button type="button" class="ph pl-foto" data-foto="${esc(p.id)}" title="Colocar foto">${icon('camera', 22)}<small>Foto</small></button>`}
      <div class="pl-info"><b>${esc(p.name || 'Produto sem nome')}</b><small>${esc(p.category || 'Outros')} · ${p.onSale && p.salePrice ? money(p.salePrice) + ' (promoção)' : money(p.price)}${code ? ` · cód ${esc(code)}` : ''}</small>${p._pending ? '<small style="color:#b45309;font-weight:700">⏳ Subindo para a loja…</small>' : ''}<small class="pl-est ${est > 0 ? (stockState(p) === 'low' ? 'low' : 'ok') : 'out'}">${est > 0 ? est + ' em estoque' : 'Esgotado'}</small></div>
      <div class="pl-acts"><button type="button" class="btn btn-soft" data-foto="${esc(p.id)}">${icon('camera', 16)}${foto ? `Fotos <i class="pl-n">${fotosDe(p).length}${p.video ? ' · ▶' : ''}</i>` : 'Colocar foto'}</button><button type="button" class="btn btn-soft" data-edit-product="${esc(p.id)}">Editar</button>${code ? `<button type="button" class="btn btn-soft" data-etiqueta="${esc(p.id)}">Etiqueta</button>` : ''}<button type="button" class="ibtn bad" data-delete-product="${esc(p.id)}" data-name="${esc(p.name)}" title="Excluir">${icon('x', 16)}</button></div></article>`;
  }).join('') + (n > plMax ? `<button type="button" class="secondary pl-mais" data-mais>Mostrar mais ${Math.min(60, n - plMax)} de ${n - plMax}</button>` : '') || '<div class="empty-state"><b>Nada encontrado</b><span>Tente outro nome ou limpe os filtros.</span></div>';
}
/* foto direto da lista: escolhe e já salva na peça */
/* Fotos e vídeo de uma peça já cadastrada: tudo numa tela só, salva na hora (sem abrir o formulário).
   Várias fotos de uma vez, escolher a capa, tirar foto, trocar/remover vídeo, com o andamento do envio. */
const fotosDe = p => { const l = Array.isArray(p.images) && p.images.length ? p.images.slice() : (p.image ? [p.image] : []); return l.slice(0, PHOTO_MAX); };
async function salvaMidia(p, imgs, video) {
  const d = { images: imgs, image: imgs[0] || '', updatedAt: new Date().toISOString() }; if (video !== undefined) d.video = video;
  await queued(updateDoc(doc(db, 'products', p.id), d)); Object.assign(p, d);
}
async function enviaFotos(p, files, prog) {
  let imgs = fotosDe(p), feitas = 0;
  const livres = PHOTO_MAX - imgs.length; if (livres <= 0) { toast('Essa peça já tem ' + PHOTO_MAX + ' fotos. Remova uma pra colocar outra.', { type: 'info' }); return 0; }
  const lista = [...files].filter(f => /^image\//.test(f.type)).slice(0, livres);
  if (files.length > livres) toast('Cabem mais ' + livres + ' foto(s) nessa peça: vou enviar as primeiras.', { type: 'info' });
  for (const f of lista) {
    prog && prog(`Enviando foto ${feitas + 1} de ${lista.length}…`);
    try { const url = await uploadImage(f, 'product'); imgs = [...fotosDe(p), url].slice(0, PHOTO_MAX); await salvaMidia(p, imgs); feitas++; }
    catch (e) { console.error(e); toast('Uma foto não foi: confira a internet e tente de novo.', { type: 'error' }); }
  }
  return feitas;
}
async function enviaVideo(p, f, prog) {
  if (!/^video\//.test(f.type)) return toast('Escolha um arquivo de vídeo.', { type: 'error' });
  try { const url = await uploadVideo(f, pc => prog && prog(`Enviando vídeo… ${pc}%`)); await salvaMidia(p, fotosDe(p), url); return true; }
  catch (e) { console.error(e); toast(e.message === 'grande' ? 'Esse vídeo passa de ' + VIDEO_MAX_MB + ' MB. Corte pra uns 30 segundos (4K) ou grave em 1080p.' : 'Não consegui enviar o vídeo. Confira a internet e tente de novo.', { type: 'error' }); return false; }
}
function midiaRapida(id) {
  const p = productsCache.find(x => x.id === id); if (!p) return;
  openSheet({ title: 'Fotos e vídeo', onClose: () => renderProductList(), build(body) {
    const escolher = (accept, multi, cap) => new Promise(r => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multi; if (cap) i.capture = 'environment'; i.onchange = () => r(i.files ? [...i.files] : []); i.click(); });
    let ocupado = false;
    const pinta = (msg = '') => {
      const imgs = fotosDe(p);
      body.innerHTML = `<p class="mr-nome"><b>${esc(p.name || 'Peça')}</b><small>${imgs.length}/${PHOTO_MAX} fotos · ${p.video ? 'com vídeo' : 'sem vídeo'} · aparece no site na hora</small></p>
        ${msg ? `<div class="mr-prog"><i></i>${esc(msg)}</div>` : ''}
        <div class="mr-g">${imgs.map((u, k) => `<div class="mr-f${k ? '' : ' capa'}"><img src="${esc(u)}" alt="">${k ? `<button type="button" class="mr-b capa-b" data-capa="${k}" title="Usar como capa">★</button>` : '<span class="mr-capa">Capa</span>'}<button type="button" class="mr-b del" data-del="${k}" title="Remover">${icon('x', 14)}</button></div>`).join('')}
          ${imgs.length < PHOTO_MAX ? `<button type="button" class="mr-add" data-add ${ocupado ? 'disabled' : ''}>${icon('plus', 22)}<span>Adicionar fotos</span><small>pode escolher várias</small></button>` : ''}</div>
        ${imgs.length < PHOTO_MAX ? `<button type="button" class="btn btn-soft mr-cam" data-cam ${ocupado ? 'disabled' : ''}>${icon('camera', 18)}Tirar foto agora</button>` : ''}
        <h4 class="mr-t">Vídeo</h4>${p.video ? `<video class="mr-v" src="${esc(p.video)}#t=0.1" controls playsinline preload="metadata"></video><div class="mr-vb"><button type="button" class="btn btn-soft" data-vid ${ocupado ? 'disabled' : ''}>Trocar vídeo</button><button type="button" class="btn btn-soft" data-vdel>Remover vídeo</button></div>`
          : `<button type="button" class="mr-add mr-addv" data-vid ${ocupado ? 'disabled' : ''}>${icon('video', 22)}<span>Adicionar vídeo</span><small>até ${VIDEO_MAX_MB} MB · uns 30 s em 4K</small></button>`}
        <p class="mr-dica">${matchMedia('(pointer:fine)').matches ? 'No computador, você também pode <b>arrastar</b> fotos e vídeos pra cá.' : 'Dica: fotos com a peça em fundo claro e boa luz vendem mais.'}</p>`;
      body.querySelectorAll('[data-capa]').forEach(b => b.onclick = async () => { const l = fotosDe(p), k = +b.dataset.capa; const [x] = l.splice(k, 1); l.unshift(x); await salvaMidia(p, l); toast('Capa trocada', { type: 'success' }); pinta(); });
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!await confirmDialog({ title: 'Remover esta foto?', message: 'Ela sai do site na hora.', confirmText: 'Remover', danger: true })) return; const l = fotosDe(p); l.splice(+b.dataset.del, 1); await salvaMidia(p, l); pinta(); });
      const add = async files => { if (!files.length || ocupado) return; ocupado = true; const n = await enviaFotos(p, files, m => pinta(m)); ocupado = false; pinta(); if (n) toast(n > 1 ? n + ' fotos colocadas. Já aparecem no site.' : 'Foto colocada. Já aparece no site.', { type: 'success' }); };
      body.querySelector('[data-add]')?.addEventListener('click', async () => add(await escolher('image/*', true)));
      body.querySelector('[data-cam]')?.addEventListener('click', async () => add(await escolher('image/*', false, true)));
      body.querySelectorAll('[data-vid]').forEach(b => b.onclick = async () => { const [f] = await escolher('video/*', false); if (!f || ocupado) return; ocupado = true; const ok = await enviaVideo(p, f, m => pinta(m)); ocupado = false; pinta(); if (ok) toast('Vídeo colocado. Já aparece no site.', { type: 'success' }); });
      body.querySelector('[data-vdel]')?.addEventListener('click', async () => { if (!await confirmDialog({ title: 'Remover o vídeo?', message: 'Ele sai do site na hora.', confirmText: 'Remover', danger: true })) return; await salvaMidia(p, fotosDe(p), ''); pinta(); });
      body.ondragover = e => { e.preventDefault(); body.classList.add('mr-drop'); };
      body.ondragleave = () => body.classList.remove('mr-drop');
      body.ondrop = async e => { e.preventDefault(); body.classList.remove('mr-drop'); const fs = [...(e.dataTransfer?.files || [])], vs = fs.filter(f => /^video\//.test(f.type)), is = fs.filter(f => /^image\//.test(f.type));
        if (is.length) await add(is); if (vs[0] && !ocupado) { ocupado = true; const ok = await enviaVideo(p, vs[0], m => pinta(m)); ocupado = false; pinta(); if (ok) toast('Vídeo colocado.', { type: 'success' }); } };
    };
    pinta();
  } });
}
const fotoRapida = midiaRapida;
// Arrastar fotos/vídeo direto em cima de uma peça da lista (computador)
document.addEventListener('dragover', e => { const it = e.target.closest && e.target.closest('.pl-it'); if (it) { e.preventDefault(); it.classList.add('pl-drop'); } });
document.addEventListener('dragleave', e => { const it = e.target.closest && e.target.closest('.pl-it'); if (it) it.classList.remove('pl-drop'); });
document.addEventListener('drop', async e => { const it = e.target.closest && e.target.closest('.pl-it'); if (!it) return; e.preventDefault(); it.classList.remove('pl-drop');
  const p = productsCache.find(x => x.id === it.dataset.id); if (!p) return; const fs = [...(e.dataTransfer?.files || [])];
  const is = fs.filter(f => /^image\//.test(f.type)), v = fs.find(f => /^video\//.test(f.type));
  if (is.length) { toast('Enviando ' + is.length + ' foto(s) de ' + p.name + '…', { type: 'info' }); const n = await enviaFotos(p, is); if (n) toast(n + ' foto(s) colocada(s).', { type: 'success' }); }
  if (v) { toast('Enviando o vídeo de ' + p.name + '…', { type: 'info' }); if (await enviaVideo(p, v)) toast('Vídeo colocado.', { type: 'success' }); }
  renderProductList(); });

const ADMIN_PAGE_SIZE = 1000;   // a loja tem poucas centenas de peças: carrega todas pra busca achar qualquer uma
let productCursor = null, productHasMore = false, productLoading = false;
function renderAdminProducts() {
  refreshStock(); setCategory(getCategory());
  document.dispatchEvent(new CustomEvent('catalog:products'));
  const b = $('#loadMoreProducts'); if (b) { b.hidden = !productHasMore; b.disabled = productLoading; b.textContent = productLoading ? 'Carregando…' : 'Carregar mais produtos'; }
}
async function loadMoreProducts() {
  if (productLoading || !productHasMore || !productCursor) return;
  productLoading = true; renderAdminProducts();
  try {
    const snap = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc'), startAfter(productCursor), limit(ADMIN_PAGE_SIZE)));
    const seen = new Set(productsCache.map(p => p.id));
    productsCache.push(...snap.docs.filter(d => !seen.has(d.id)).map(d => ({ id: d.id, ...d.data(), _pending: d.metadata.hasPendingWrites })));
    if (snap.docs.length) productCursor = snap.docs[snap.docs.length - 1];
    productHasMore = snap.docs.length === ADMIN_PAGE_SIZE;
  } catch (err) { console.error(err); toast('Não foi possível carregar mais produtos.', { type: 'error' }); }
  finally { productLoading = false; renderAdminProducts(); }
}
$('#loadMoreProducts')?.addEventListener('click', loadMoreProducts);
function watchProducts() {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(ADMIN_PAGE_SIZE));
  return onSnapshot(q, { includeMetadataChanges: true }, snap => {
    hasPending = snap.metadata.hasPendingWrites;
    const first = snap.docs.map(d => ({ id: d.id, ...d.data(), _pending: d.metadata.hasPendingWrites }));
    const firstIds = new Set(first.map(p => p.id));
    productsCache = [...first, ...productsCache.filter(p => !firstIds.has(p.id))];
    productCursor = snap.docs[snap.docs.length - 1] || null;
    productHasMore = snap.docs.length === ADMIN_PAGE_SIZE;
    renderAdminProducts();
  }, err => { console.error(err); $('#adminProducts').innerHTML = '<div class="empty-state">' + icon('alert', 30) + '<b>Não consegui carregar os produtos</b><span>Verifique as regras do Firestore.</span></div>'; });
}

async function editProduct(id) {
  let snap;
  try { snap = await getDoc(doc(db, 'products', id)); } catch (err) { console.error(err); return toast('Não consegui abrir o produto. Confira a conexão.', { type: 'error' }); }
  if (!snap.exists()) return;
  const p = snap.data();
  $('#productId').value = id; $('#productName').value = p.name || ''; $('#productModel').value = p.model || ''; $('#productCollection').value = p.collection || ''; $('#productDescription').value = p.description || '';
  $('#productPrice').value = p.price ?? ''; $('#productVista').value = +p.precoVista > 0 ? p.precoVista : ''; $('#productSalePrice').value = p.salePrice || ''; setSizes(p.sizes || '');
  setCategory(p.category || ''); setColors(p.colors || '', { fromProduct: true });
  $('#productStock').value = p.stock ?? 0;
  variantQty = p.variants && typeof p.variants === 'object' ? { ...p.variants } : {};
  setFormCodes(p.barcodes || {});
  buildVariantGrid(p.variants && Object.keys(p.variants).length ? undefined : (p.stock ?? 0));
  productImages = Array.isArray(p.images) && p.images.length ? p.images.slice(0, PHOTO_MAX) : (p.image ? [p.image] : []);
  renderProductPhotos();
  colorPhotos = {}; colorVideos = {};
  (Array.isArray(p.colorPhotos) ? p.colorPhotos : []).forEach(x => { if (x && x.color) { colorPhotos[x.color] = Array.isArray(x.images) ? x.images.slice(0, COLOR_MAX) : []; colorVideos[x.color] = x.video || ''; } });
  renderColorPhotos();
  productVideo = p.video || ''; renderProductVideo();
  $('#productOnSale').checked = !!p.onSale; $('#productFeatured').checked = !!p.featured; $('#productMatch').value = p.matchWith || '';
  setSubmitLabel();
  document.querySelector('[data-tab="produtos"]').click(); if (window.__abreForm) window.__abreForm(); { const h = document.querySelector('#pfBox h2'); if (h) h.textContent = 'Editar peça'; }
  toast('Editando: ' + (p.name || 'produto'), { type: 'info', duration: 2600 });
  $('#productForm').scrollIntoView({ behavior: 'smooth' });
  baseline = snapStr();
}

$('#adminProducts').addEventListener('click', async e => {
  const fo = e.target.closest('[data-foto]'); if (fo) return fotoRapida(fo.dataset.foto);
  if (e.target.closest('[data-mais]')) { plMax += 60; return renderProductList(); }
  const et = e.target.closest('[data-etiqueta]'); if (et) { const p = productsCache.find(x => x.id === et.dataset.etiqueta); if (p) abrirImpressao(p); return; }
  const edit = e.target.closest('[data-edit-product]'), del = e.target.closest('[data-delete-product]');
  if (edit) return editProduct(edit.dataset.editProduct);
  if (del) {
    const name = del.dataset.name || 'este produto';
    const ok = await confirmDialog({ title: 'Excluir “' + name + '”?', message: 'A peça sai da vitrine na hora e não dá para desfazer.', confirmText: 'Excluir peça', danger: true });
    if (!ok) return;
    try {
      const w = deleteDoc(doc(db, 'products', del.dataset.deleteProduct));
      const st = await queued(w);
      if ($('#productId').value === del.dataset.deleteProduct) clearProduct();
      if (st === 'ok') toast('Produto excluído.', { type: 'success' });
      else { toast('Exclusão salva neste celular; sobe quando a internet voltar.', { type: 'info', duration: 8000 }); checkNet(); w.catch(err => { console.error(err); toast('A exclusão falhou. Tente de novo.', { type: 'error' }); }); }
    } catch (err) { console.error(err); toast('Não foi possível excluir. Confira as regras do Firestore.', { type: 'error' }); }
  }
});

/* ------------------------------------------------------------------ */
/* Pedidos                                                             */
/* ------------------------------------------------------------------ */
const ORDER_STATUS = ['Recebido', 'Aguardando confirmação', 'Confirmado', 'Em separação', 'Enviado', 'Concluído', 'Cancelado'];
const ORDER_ACTIVE = ['Confirmado', 'Em separação', 'Enviado'];
let ordersCache = [], orderCursor = null, orderHasMore = false, orderLoading = false;
/* Resumo: só o que os dados sustentam. "Valor dos pedidos" NÃO é faturamento: não há confirmação de pagamento. */
function renderResumo() {
  const box = $('#resumo'); if (!box) return;
  const os = ordersCache.filter(o => o.status !== 'Cancelado'), ps = productsCache.filter(p => p.active !== false);
  const out = ps.filter(p => stockTotal(p) <= 0).length, low = ps.filter(p => stockState(p) !== 'ok').length - out;
  const n = f => ordersCache.filter(f).length, total = os.reduce((a, o) => a + (Number(o.total) || 0), 0);
  const cell = (v, l) => `<div style="flex:1 1 120px;background:#fff;border:1px solid #e8e4dc;border-radius:14px;padding:10px 12px"><b style="font-size:1.25rem">${v}</b><br><small>${l}</small></div>`;
  box.innerHTML = '<p class="sec">Resumo</p><div style="display:flex;flex-wrap:wrap;gap:8px">' +
    cell(ordersCache.length, 'Pedidos carregados') + cell(n(o => o.status === 'Recebido' || o.status === 'Aguardando confirmação'), 'Recebidos / a confirmar') +
    cell(n(o => ORDER_ACTIVE.includes(o.status)), 'Em andamento') + cell(n(o => o.status === 'Concluído'), 'Concluídos') +
    cell(money(total), 'Valor dos pedidos (sem cancelados; pagamento não confirmado)') + cell(ps.length, 'Produtos ativos') +
    cell(Math.max(low, 0), 'Estoque baixo') + cell(out, 'Esgotados') + '</div>';
}
function renderOrders() {
  renderResumo();
  $('#adminOrders').innerHTML = ordersCache.map(o => `<article class="admin-item" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>Pedido ${esc(o.code || o.id)}</b><strong>${money(o.total)}</strong></div><small>${esc(o.customer?.name || 'Cliente')} · ${esc(o.customer?.phone || '')} · ${o.createdAt ? new Date(o.createdAt).toLocaleString('pt-BR') : ''}</small><p>${(o.items || []).map(i => `${esc(i.qty)}x ${esc(i.name)}${i.size ? ' · ' + esc(i.size) : ''}${i.color ? ' · ' + esc(i.color) : ''}`).join('<br>')}</p><label>Status<select class="order-status" data-order-status="${esc(o.id)}" data-code="${esc(o.code || '')}">${ORDER_STATUS.map(st => `<option ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select></label></article>`).join('') || '<div class="empty-state">' + icon('bag', 30) + '<b>Nenhum pedido ainda</b><span>Os pedidos feitos pelo site aparecem aqui.</span></div>';
  const b = $('#loadMoreOrders'); if (b) { b.hidden = !orderHasMore; b.disabled = orderLoading; b.textContent = orderLoading ? 'Carregando…' : 'Carregar mais pedidos'; }
}
async function loadMoreOrders() {
  if (orderLoading || !orderHasMore || !orderCursor) return;
  orderLoading = true; renderOrders();
  try {
    const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), startAfter(orderCursor), limit(ADMIN_PAGE_SIZE)));
    const seen = new Set(ordersCache.map(o => o.id));
    ordersCache.push(...snap.docs.filter(d => !seen.has(d.id)).map(d => ({ id: d.id, ...d.data() })));
    if (snap.docs.length) orderCursor = snap.docs[snap.docs.length - 1];
    orderHasMore = snap.docs.length === ADMIN_PAGE_SIZE;
  } catch (err) { console.error(err); toast('Não foi possível carregar mais pedidos.', { type: 'error' }); }
  finally { orderLoading = false; renderOrders(); }
}
$('#loadMoreOrders')?.addEventListener('click', loadMoreOrders);
function watchOrders() {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(ADMIN_PAGE_SIZE));
  return onSnapshot(q, snap => {
    const first = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const firstIds = new Set(first.map(o => o.id));
    ordersCache = [...first, ...ordersCache.filter(o => !firstIds.has(o.id))];
    orderCursor = snap.docs[snap.docs.length - 1] || null;
    orderHasMore = snap.docs.length === ADMIN_PAGE_SIZE;
    renderOrders();
  }, err => { console.error(err); $('#adminOrders').innerHTML = '<div class="empty-state">' + icon('alert', 30) + '<b>Não consegui carregar os pedidos</b><span>Verifique as regras do Firestore.</span></div>'; });
}
$('#adminOrders').addEventListener('change', async e => {
  const el = e.target.closest('[data-order-status]'); if (!el) return;
  try {
    const w = updateDoc(doc(db, 'orders', el.dataset.orderStatus), { status: el.value, updatedAt: new Date().toISOString() });
    const st = await queued(w);
    const cached = ordersCache.find(o => o.id === el.dataset.orderStatus); if (cached) cached.status = el.value;
    if (st === 'ok') toast((el.dataset.code ? 'Pedido ' + el.dataset.code : 'Pedido') + ': ' + el.value + '.', { type: 'success' });
    else { toast('Mudança salva neste celular; sobe quando a internet voltar.', { type: 'info', duration: 8000 }); checkNet(); w.catch(err => { console.error(err); toast('Não foi possível atualizar o pedido.', { type: 'error' }); }); }
  } catch (err) { console.error(err); toast('Não foi possível atualizar o pedido.', { type: 'error' }); }
});

/* ------------------------------------------------------------------ */
/* Dados da loja                                                       */
/* ------------------------------------------------------------------ */
function showSettings(on) { $('#loginCard').hidden = on; $('#settingsCard').hidden = !on; }
async function loadSettings() {
  let s = {}, nfc = {}, privateNfc = {};
  // Cada documento é lido separado: se um falhar (ex.: regras), os outros continuam e a cliente não vê aviso técnico.
  const read = async id => { try { return await getDoc(doc(db, 'settings', id)); } catch (e) { console.warn('settings/' + id, e); return null; } };
  const [storeSnap, nfcSnap, privateSnap] = await Promise.all([read('store'), read('nfcPublic'), read('nfcPrivate')]);
  if (!storeSnap) toast('Não consegui carregar os dados da loja agora. Tente novamente em instantes.', { type: 'error' });
  s = storeSnap && storeSnap.exists() ? storeSnap.data() : {};
  nfc = nfcSnap && nfcSnap.exists() ? nfcSnap.data() : s; // compatibilidade até a primeira gravação da plaquinha
  privateNfc = privateSnap && privateSnap.exists() ? privateSnap.data() : s;
  $('#whatsapp').value = s.whatsapp || C.defaults.whatsapp; $('#pix').value = s.pix || '';
  $('#address').value = s.address || C.defaults.address; $('#instagram').value = s.instagram || C.defaults.instagram;
  $('#hours').value = s.hours || C.defaults.hours; $('#pixDiscount').value = s.pixDiscount || '';
  $('#shippingEnabled').checked = s.shippingEnabled === true; $('#shippingType').value = s.shippingType || 'consult'; $('#shippingPrice').value = s.shippingPrice ?? ''; $('#freeShippingMin').value = s.freeShippingMin ?? ''; $('#shippingRegions').value = s.shippingRegions || ''; $('#shippingDeadline').value = s.shippingDeadline || ''; $('#pickupEnabled').checked = !!s.pickupEnabled;
  $('#payPix').checked = s.payPix !== false; $('#payCredit').checked = !!s.payCredit; $('#payDebit').checked = !!s.payDebit; $('#payCash').checked = !!s.payCash; $('#installments').value = s.installments ?? ''; $('#installmentMode').value = s.installmentMode || 'consult'; $('#paymentNote').value = s.paymentNote || '';
  $('#returnPolicy').value = s.returnPolicy || ''; $('#warrantyInfo').value = s.warrantyInfo || ''; $('#purchaseNotice').value = s.purchaseNotice || '';
  $('#promoGroup').value = s.promoGroup || ''; $('#campaignText').value = s.campaignText || ''; $('#campaignLink').value = s.campaignLink || ''; $('#campaignStart').value = s.campaignStart || ''; $('#campaignEnd').value = s.campaignEnd || ''; $('#heroImage').value = s.heroImage || ''; showHero();
  $('#nfcMessage').value = nfc.nfcMessage || ''; $('#nfcPhoto').value = nfc.nfcPhoto || ''; showNfcPhoto();
  $('#wifiName').value = privateNfc.wifiName || ''; $('#wifiPassword').value = privateNfc.wifiPassword || ''; $('#nfcWifiPublic').checked = nfc.wifiPublic === true || (!nfc.wifiPublic && !!(s.wifiName && s.wifiPassword)); $('#nfcTheme').value = nfc.nfcTheme || 'rosa';
  renderLinkRows(Array.isArray(nfc.nfcLinks) ? nfc.nfcLinks : []);
  lowLimit = s.lowStock != null && Number.isFinite(Number(s.lowStock)) ? Number(s.lowStock) : 2;
  $('#lowStock').value = lowLimit; refreshStock();
  loadCatalog(s);
  window.renderTodo && window.renderTodo();
}
$('#save').onclick = async () => {
  const fail = m => toast(m, { type: 'error' });
  const whatsapp = $('#whatsapp').value.replace(/\D/g, '');
  if (whatsapp && whatsapp.length < 12) return fail('Informe o WhatsApp com 55, DDD e número.');
  const promoGroup = $('#promoGroup').value.trim(), heroImage = $('#heroImage').value.trim();
  if ((promoGroup && !/^https:\/\//i.test(promoGroup)) || (heroImage && !/^https:\/\//i.test(heroImage))) return fail('Os links do grupo e da foto devem começar com https://');
  const campaignLink = $('#campaignLink').value.trim(), campaignStart = $('#campaignStart').value, campaignEnd = $('#campaignEnd').value;
  if (campaignLink && !/^https:\/\//i.test(campaignLink)) return fail('O link da campanha deve começar com https://');
  if (campaignStart && campaignEnd && campaignEnd < campaignStart) return fail('O fim da campanha não pode ser antes do início.');
  const pixDiscount = Number($('#pixDiscount').value || 0);
  if (!(pixDiscount >= 0 && pixDiscount <= 50)) return fail('O desconto à vista deve ficar entre 0 e 50%.');
  const low = $('#lowStock').value === '' ? 2 : Number($('#lowStock').value);
  if (!(Number.isInteger(low) && low >= 0 && low <= 20)) return fail('O aviso de estoque baixo deve ser um número de 0 a 20.');
  const shippingPrice = Number($('#shippingPrice').value || 0), freeShippingMin = Number($('#freeShippingMin').value || 0), installments = Number($('#installments').value || 0);
  if ($('#shippingPrice').value && !(shippingPrice >= 0)) return fail('Informe um valor de frete válido.');
  if ($('#freeShippingMin').value && !(freeShippingMin >= 0)) return fail('Informe um valor mínimo válido para frete grátis.');
  if ($('#installments').value && !(Number.isInteger(installments) && installments >= 1 && installments <= 24)) return fail('As parcelas devem ser de 1 a 24.');
  const data = { lowStock: low, whatsapp, hours: $('#hours').value.trim(), pixDiscount, pix: $('#pix').value.trim(), address: $('#address').value.trim(), instagram: $('#instagram').value.trim(), promoGroup, heroImage, campaignText: $('#campaignText').value.trim(), campaignLink, campaignStart, campaignEnd,
    shippingEnabled: $('#shippingEnabled').checked, shippingType: $('#shippingType').value, shippingPrice, freeShippingMin, shippingRegions: $('#shippingRegions').value.trim(), shippingDeadline: $('#shippingDeadline').value.trim(), pickupEnabled: $('#pickupEnabled').checked,
    payPix: $('#payPix').checked, payCredit: $('#payCredit').checked, payDebit: $('#payDebit').checked, payCash: $('#payCash').checked, installments, installmentMode: $('#installmentMode').value, paymentNote: $('#paymentNote').value.trim(), returnPolicy: $('#returnPolicy').value.trim(), warrantyInfo: $('#warrantyInfo').value.trim(), purchaseNotice: $('#purchaseNotice').value.trim(), updatedAt: new Date().toISOString() };
  const btn = $('#save'); setBusy(btn, true, 'Salvando…');
  try {
    /* Mesmo cuidado do produto: se a internet estiver fraca, não deixa o botão preso em "Salvando…". A gravação fica na fila do celular e sobe sozinha. */
    const write = setDoc(doc(db, 'settings', 'store'), data, { merge: true });
    const first = await Promise.race([write.then(() => 'ok'), new Promise(r => setTimeout(() => r('lento'), 10000))]);
    lowLimit = low; refreshStock();
    if (first === 'ok') toast('Dados da loja salvos.', { type: 'success' });
    else {
      toast('Salvo neste celular. Está subindo para a loja (internet fraca). Pode continuar usando o app.', { type: 'info', duration: 9000 }); checkNet();
      write.then(() => toast('Dados da loja enviados.', { type: 'success' })).catch(err => { console.error(err); toast('O envio falhou. Toque em Salvar de novo.', { type: 'error', duration: 9000 }); });
    }
  }
  catch (e) { console.error(e); toast('Erro ao salvar. Confira a conexão e tente de novo.', { type: 'error' }); }
  finally { setBusy(btn, false); }
};

/* ------------------------------------------------------------------ */
/* Plaquinha NFC                                                       */
/* ------------------------------------------------------------------ */
function showNfcPhoto() {
  const b = $('#nfcPhotoPrev'); if (!b) return;
  b.replaceChildren();
  const v = $('#nfcPhoto').value; if (!v) return;
  const d = document.createElement('div'); d.className = 'thumb wide';
  const im = document.createElement('img'); im.src = v; im.alt = ''; d.appendChild(im); b.appendChild(d);
}
function linkRow(l = {}) {
  const d = document.createElement('div'); d.className = 'link-row';
  d.innerHTML = `<input class="lk-label" maxlength="30" placeholder="Nome do botão (ex.: Catálogo)" value="${esc(l.label)}"><input class="lk-url" placeholder="https://..." value="${esc(l.url)}"><button type="button" class="btn btn-soft btn-sm lk-del">${icon('trash', 17)}<span>Remover botão</span></button>`;
  return d;
}
function renderLinkRows(list) { const box = $('#nfcLinks'); box.replaceChildren(); list.slice(0, 8).forEach(l => box.appendChild(linkRow(l))); }
$('#nfcAddLink').onclick = () => { const box = $('#nfcLinks'); if (box.children.length >= 8) return toast('Máximo de 8 botões extras.', { type: 'info' }); box.appendChild(linkRow()); };
$('#nfcLinks').addEventListener('click', e => { const b = e.target.closest('.lk-del'); if (b) b.parentElement.remove(); });
function showHero() {
  const b = $('#heroPrev'); if (!b) return;
  b.replaceChildren();
  const v = $('#heroImage').value; if (!v) return;
  const d = document.createElement('div'); d.className = 'thumb wide';
  const im = document.createElement('img'); im.src = v; im.alt = ''; d.appendChild(im); b.appendChild(d);
}
$('#heroPick').onclick = () => $('#heroFile').click();
$('#heroFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const b = $('#heroPick'); setBusy(b, true, 'Enviando foto…');
  try {
    const blob = await shrinkBlob(f, 3200, .93, 9.5 * 1048576);
    $('#heroImage').value = await putFile(blob, 'jpg', 'image/jpeg'); showHero();
    toast('Foto pronta. Toque em Salvar.', { type: 'success' });
  } catch (err) { console.error(err); toast('Não consegui enviar essa foto. Confira a internet e tente de novo.', { type: 'error' }); }
  finally { setBusy(b, false); }
};
$('#heroClear').onclick = () => { $('#heroImage').value = ''; showHero(); };
$('#nfcPhotoPick').onclick = () => $('#nfcPhotoFile').click();
$('#nfcPhotoFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const b = $('#nfcPhotoPick'); setBusy(b, true, 'Preparando foto…');
  try { $('#nfcPhoto').value = await uploadImage(f, 'nfc'); showNfcPhoto(); toast('Foto pronta. Toque em Salvar plaquinha.', { type: 'success' }); }
  catch (err) { console.error(err); toast('Não consegui usar essa foto. Tente outra.', { type: 'error' }); }
  finally { setBusy(b, false); }
};
$('#nfcPhotoClear').onclick = () => { $('#nfcPhoto').value = ''; showNfcPhoto(); };
$('#nfcSave').onclick = async () => {
  const fail = m => toast(m, { type: 'error' });
  const links = [];
  for (const r of document.querySelectorAll('#nfcLinks .link-row')) {
    const label = r.querySelector('.lk-label').value.trim(), url = r.querySelector('.lk-url').value.trim();
    if (!label && !url) continue;
    if (!label || !/^(https?:\/\/|tel:|mailto:)/i.test(url)) return fail('Cada botão precisa de um nome e de um link começando com https://, tel: ou mailto:.');
    links.push({ label, url });
  }
  const wifiName = $('#wifiName').value.trim(), wifiPassword = $('#wifiPassword').value;
  if (wifiName && !wifiPassword) return fail('Informe também a senha do Wi-Fi, ou apague o nome da rede.');
  const nfcPhoto = $('#nfcPhoto').value.trim();
  if (nfcPhoto && !/^(https:\/\/|data:image\/jpeg;base64,)/i.test(nfcPhoto)) return fail('Foto inválida. Escolha a foto de novo.');
  const publicWifi = $('#nfcWifiPublic').checked;
  const publicData = { nfcPhoto, nfcMessage: $('#nfcMessage').value.trim(), nfcLinks: links, nfcTheme: $('#nfcTheme').value, wifiPublic: publicWifi, updatedAt: new Date().toISOString(), ...(publicWifi ? { wifiName, wifiPassword } : {}) };
  const privateData = { wifiName, wifiPassword, updatedAt: new Date().toISOString() };
  const btn = $('#nfcSave'); setBusy(btn, true, 'Salvando…');
  try {
    const writes = Promise.all([
      setDoc(doc(db, 'settings', 'nfcPrivate'), privateData),
      setDoc(doc(db, 'settings', 'nfcPublic'), publicData),
      updateDoc(doc(db, 'settings', 'store'), { nfcPhoto: deleteField(), nfcMessage: deleteField(), nfcLinks: deleteField(), nfcTheme: deleteField(), wifiName: deleteField(), wifiPassword: deleteField() }).catch(err => { if (err.code !== 'not-found') throw err; })
    ]);
    if (await queued(writes) === 'ok') toast(publicWifi ? 'Plaquinha atualizada. A senha do Wi-Fi está pública.' : 'Plaquinha atualizada. A senha do Wi-Fi ficou privada.', { type: 'success' });
    else { toast('Salvo neste celular. Está sincronizando com a loja.', { type: 'info', duration: 9000 }); checkNet(); writes.then(() => toast('Plaquinha enviada.', { type: 'success' })).catch(err => { console.error(err); toast('O envio falhou. Toque em Salvar de novo.', { type: 'error', duration: 9000 }); }); }
  }
  catch (e) { console.error(e); toast('Erro ao salvar. Confira a conexão e tente de novo.', { type: 'error' }); }
  finally { setBusy(btn, false); }
};
$('#nfcWrite').onclick = async () => {
  if (!('NDEFReader' in window)) return toast('Gravar tag só funciona no Chrome do Android. Abra o painel por lá.', { type: 'info' });
  const close = toast('Encoste a tag na parte de trás do celular…', { type: 'info', duration: 30000 });
  try {
    const url = C.urls.cartao;
    await new NDEFReader().write({ records: [{ recordType: 'url', data: url }] });
    close && close(); toast('Tag gravada com o endereço ' + url, { type: 'success' });
  } catch (e) { console.error(e); close && close(); toast('Não foi possível gravar a tag. Tente de novo.', { type: 'error' }); }
};

/* ------------------------------------------------------------------ */
/* Entrar no painel                                                    */
/* ------------------------------------------------------------------ */
let signupMode = false, busy = false;
function setMode(on) {
  signupMode = on; $('#pw2Label').hidden = !on; $('#password2').required = on;
  $('#login').textContent = on ? 'Criar minha senha' : 'Entrar';
  $('#firstAccess').textContent = on ? 'Já tenho senha' : 'Primeiro acesso? Criar minha senha';
  $('#password').autocomplete = on ? 'new-password' : 'current-password';
  setInline($('#loginStatus'), '');
}
$('#firstAccess').onclick = () => setMode(!signupMode);
function loginError(e) {
  const c = e && e.code || '';
  if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'Login cancelado. Tente de novo.';
  if (c === 'auth/network-request-failed') return 'Sem internet agora. Confira o Wi-Fi do computador; assim que voltar, toque em Entrar de novo (seu acesso não foi perdido).';
  if (c === 'auth/operation-not-allowed') return 'Este tipo de login está desativado no Firebase (Authentication → Método de login → ative E-mail/senha e Google).';
  if (c === 'auth/popup-blocked') return 'O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente de novo.';
  if (c === 'auth/account-exists-with-different-credential') return 'Este e-mail já tem cadastro com senha. Entre com e-mail e senha.';
  if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-login-credentials') return 'E-mail ou senha incorretos.';
  if (c === 'auth/weak-password') return 'Senha fraca. Use pelo menos 8 caracteres.';
  if (c === 'auth/too-many-requests') return 'Muitas tentativas. Espere alguns minutos ou use Esqueci minha senha.';
  if (/api-key/.test(c)) return 'A chave do Firebase (apiKey) no config.js está errada. Copie de novo em Configurações do projeto do Firebase.';
  if (/referer|unauthorized-domain/.test(c)) return 'O Firebase bloqueou este endereço do site (' + c + '). Libere o domínio em Authentication → Configurações → Domínios autorizados.';
  return 'Não foi possível entrar (' + (c || 'erro desconhecido') + ').';
}
$('#loginForm').onsubmit = async e => {
  e.preventDefault();
  const st = $('#loginStatus'), email = $('#email').value.trim().toLowerCase(), pw = $('#password').value, btn = $('#login');
  const say = (m, t = 'error') => setInline(st, m, t);
  if (!ADMIN_EMAILS.includes(email)) return say('Este e-mail não tem acesso a esta loja.');
  if (signupMode) {
    if (pw.length < 8) return say('A senha precisa ter pelo menos 8 caracteres.');
    if (pw !== $('#password2').value) return say('As senhas não conferem.');
    try {
      btn.disabled = true; busy = true; say('');
      const cred = await createUserWithEmailAndPassword(auth, email, pw);
      await sendEmailVerification(cred.user); await signOut(auth);
      setMode(false); $('#password').value = ''; $('#password2').value = '';
      say('Senha criada! Enviamos um link de confirmação para ' + email + '. Abra o e-mail (olhe também o spam), toque no link e depois entre aqui com a senha.', 'success');
    } catch (err) {
      console.error(err);
      say(err && err.code === 'auth/email-already-in-use' ? 'Este e-mail já tem cadastro. Toque em Já tenho senha e entre. Se não lembra a senha, use Esqueci minha senha.' : loginError(err));
    } finally { busy = false; btn.disabled = false; }
    return;
  }
  try { btn.disabled = true; say(''); await signInWithEmailAndPassword(auth, email, pw); }
  catch (err) { console.error(err); say(loginError(err)); }
  finally { btn.disabled = false; }
};
$('#resetPass').onclick = async () => {
  const st = $('#loginStatus'), email = $('#email').value.trim().toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) return setInline(st, 'Digite acima o e-mail autorizado e toque de novo em Esqueci minha senha.');
  try { await sendPasswordResetEmail(auth, email); setInline(st, 'Enviamos um link para criar nova senha. Veja a caixa de entrada e o spam.', 'success'); }
  catch (err) { console.error(err); setInline(st, loginError(err)); }
};
$('#logout').onclick = () => signOut(auth);

/* Entrar com Google: Gmail já vem confirmado, então não precisa de link no e-mail nem de senha. */
$('#googleLogin').onclick = async () => {
  const st = $('#loginStatus'), btn = $('#googleLogin');
  try {
    btn.disabled = true; setInline(st, '');
    const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  } catch (err) { console.error(err); if (err && err.code !== 'auth/popup-closed-by-user') setInline(st, loginError(err)); }
  finally { btn.disabled = false; }
};

/* Lembra o último e-mail neste celular (o acesso em si o Firebase já guarda até a dona tocar em Sair). */
const LAST_EMAIL_KEY = 'bc-ultimo-email';
try { const le = localStorage.getItem(LAST_EMAIL_KEY); if (le) $('#email').value = le; } catch (e) { /* sem armazenamento */ }
const showLogin = () => document.body.classList.remove('auth-wait');

let unsubs = [];
const stopWatch = () => { codLogout(); gestaoLogout(); unsubs.forEach(f => f()); unsubs = []; productsCache = []; ordersCache = []; productCursor = orderCursor = null; productHasMore = orderHasMore = false; $('#adminOrders').textContent = ''; $('#adminProducts').textContent = ''; $('#loadMoreProducts').hidden = true; $('#loadMoreOrders').hidden = true; };
onAuthStateChanged(auth, async user => {
  if (user) setTimeout(checkNet, 4000);
  stopWatch();
  const ok = user && ADMIN_EMAILS.includes((user.email || '').toLowerCase());
  if (ok && user.emailVerified) { try { localStorage.setItem(LAST_EMAIL_KEY, user.email.toLowerCase()); } catch (e) { /* ok */ } }
  if (!ok || !user.emailVerified) setTimeout(showLogin, 0); else showLogin();
  if (ok && !user.emailVerified) {
    if (busy) return;
    try { await sendEmailVerification(user); } catch (e) { /* já enviado há pouco */ }
    await signOut(auth); showSettings(false);
    setInline($('#loginStatus'), 'Falta confirmar o e-mail. Enviamos o link para ' + user.email + '. Abra o e-mail (olhe o spam), toque no link e entre de novo.');
    return;
  }
  if (ok) {
    showSettings(true);
    try { await loadSettings(); unsubs = [watchProducts(), watchOrders()]; codLogin(); gestaoLogin(); setTimeout(() => initImportar({ db, fs: { getDoc, getDocs, doc, collection, setDoc, writeBatch }, products: () => productsCache }).catch(e => console.warn('importar', e)), 2500); showDraftBanner(); loadNiver().catch(e => console.error(e)); }
    catch (e) { console.error(e); toast('Não foi possível carregar os dados.', { type: 'error' }); }
  } else {
    showSettings(false);
    if (user) { const em = user.email || 'essa conta'; await signOut(auth); setInline($('#loginStatus'), 'A conta ' + em + ' não tem acesso a esta loja. Entre com o Gmail cadastrado ou fale com o suporte.'); }
  }
});

/* ------------------------------------------------------------------ */
/* Aparência, abas, instalar como app                                   */
/* ------------------------------------------------------------------ */
document.querySelectorAll('[data-c]').forEach(el => { const v = C[el.dataset.c]; if (v != null) el.textContent = v; });
document.title = 'Painel · ' + C.name;
$('#brandLink').href = C.urls.loja; $('#storeLink').href = C.urls.loja; $('#nfcOpen').href = C.urls.cartao;
{ const r = document.documentElement.style, t = C.theme || {}; if (t.rose) r.setProperty('--rose', t.rose); if (t.roseDark) r.setProperty('--rose-dark', t.roseDark); }
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === b));
  document.querySelectorAll('.tab-panel').forEach(x => { x.hidden = x.id !== 'tab-' + b.dataset.tab; });
}));

{
  const bar = $('#installBar'), btn = $('#installBtn'), hint = $('#installHint'); let evt = null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (!standalone) {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; bar.hidden = false; btn.hidden = false; hint.hidden = true; });
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { bar.hidden = false; hint.hidden = false; }
    // No computador: vira um programa (janela própria, ícone na área de trabalho e na barra de tarefas, entra com o Gmail)
    const pc = !/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) && matchMedia('(pointer: fine)').matches;
    if (pc) {
      const t = bar.querySelector('b'), d = bar.querySelector('div span');
      if (t) t.textContent = 'Instale o painel no computador';
      if (d) d.textContent = 'Vira um programa: janela própria, ícone na área de trabalho e na barra de tarefas. Entra com o seu Gmail.';
      btn.textContent = 'Instalar no computador';
      document.querySelectorAll('#loginCard .hint').forEach(el => { if (/neste celular/.test(el.textContent)) el.textContent = el.textContent.replace('neste celular', 'neste computador'); });
      // Se o navegador não oferecer o botão sozinho, ensina o caminho pelo menu
      setTimeout(() => { if (evt || matchMedia('(display-mode: standalone)').matches) return; bar.hidden = false; hint.hidden = false;
        hint.innerHTML = /Edg\//.test(navigator.userAgent) ? 'No Edge: menu <b style="display:inline;font:inherit;font-weight:700">⋯</b> → <b style="display:inline;font:inherit;font-weight:700">Aplicativos</b> → <b style="display:inline;font:inherit;font-weight:700">Instalar este site como um aplicativo</b>.' : 'No Chrome: clique no ícone de instalar no fim da barra de endereço, ou menu <b style="display:inline;font:inherit;font-weight:700">⋮</b> → <b style="display:inline;font:inherit;font-weight:700">Transmitir, salvar e compartilhar</b> → <b style="display:inline;font:inherit;font-weight:700">Instalar página como app</b>.'; }, 3500);
    }
    btn.onclick = async () => { if (!evt) return; evt.prompt(); await evt.userChoice.catch(() => {}); evt = null; bar.hidden = true; };
    window.addEventListener('appinstalled', () => { bar.hidden = true; evt = null; });
  }
}

/* Título por aba + lista "falta configurar" */
{
  const titles = { vender: 'Vender', clientes: 'Clientes e carnê', caixa: 'Caixa', dados: 'Dados da loja', produtos: 'Produtos', pedidos: 'Pedidos', nfc: 'Plaquinha NFC', niver: 'Aniversários' };
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { $('#tabTitle').textContent = titles[b.dataset.tab] || 'Painel'; window.scrollTo({ top: 0 }); }));
  const goTab = n => document.querySelector('[data-tab="' + n + '"]').click();
  function renderTodo() {
    const box = $('#todo'); if (!box) return;
    const prods = document.querySelectorAll('#adminProducts .admin-item').length;
    const items = [
      { t: 'Conferir o WhatsApp da loja', ok: String($('#whatsapp').value).replace(/\D/g, '').length >= 12, go: () => $('#whatsapp').focus() },
      { t: 'Informar a chave Pix', ok: !!$('#pix').value.trim(), go: () => $('#pix').focus() },
      { t: 'Conferir endereço e horário', ok: !!$('#address').value.trim() && !!$('#hours').value.trim(), go: () => $('#address').focus() },
      { t: 'Cadastrar o primeiro produto', ok: prods > 0, go: () => goTab('produtos') }];
    const left = items.filter(i => !i.ok).length;
    box.className = 'todo' + (left ? '' : ' ok');
    if (!left) { box.innerHTML = '<b>Tudo pronto. A loja está no ar.</b>'; return; }
    box.innerHTML = '<b>Falta configurar (' + left + ')</b>';
    items.forEach(i => {
      const b = document.createElement('button'); b.type = 'button'; b.className = i.ok ? 'done' : '';
      b.innerHTML = '<span class="dot">' + (i.ok ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</span><span>' + i.t + '</span>';
      b.onclick = i.go; box.appendChild(b);
    });
  }
  ['#whatsapp', '#pix', '#address', '#hours'].forEach(id => $(id).addEventListener('input', renderTodo));
  new MutationObserver(renderTodo).observe($('#adminProducts'), { childList: true });
  new MutationObserver(renderTodo).observe($('#settingsCard'), { attributes: true, attributeFilter: ['hidden'] });
  $('#save').addEventListener('click', () => setTimeout(renderTodo, 600));
  window.renderTodo = renderTodo; renderTodo();
}

renderProductPhotos();
renderProductVideo();
{
  const tab = $('#tab-produtos'), form = $('#productForm'), h2 = tab.querySelector('h2'), hint = h2 && h2.nextElementSibling, draft = $('#draftBanner');
  const caixa = document.createElement('div'); caixa.id = 'pfBox'; caixa.hidden = true;
  caixa.innerHTML = '<button type="button" class="linkbtn pf-voltar" id="pfVoltar">← Voltar para a lista de peças</button>';
  const bar = document.createElement('div'); bar.className = 'pl-top';
  bar.innerHTML = `<div class="pl-bar"><span class="pl-lupa">${icon('tag', 18)}</span><input id="plBusca" type="search" placeholder="Procurar peça ou bipar etiqueta" autocomplete="off"><button type="button" class="primary" id="plNova">${icon('plus', 18)}Nova peça</button></div><div class="pl-fil"><div class="chips" id="plFiltro"></div><select id="plCat"></select></div>`;
  tab.insertBefore(caixa, tab.firstChild); [h2, hint, draft, form].filter(Boolean).forEach(el => caixa.appendChild(el));
  tab.insertBefore(bar, caixa);
  const lista = $('#adminProducts'), mais = $('#loadMoreProducts'); tab.insertBefore(lista, caixa); if (mais) tab.insertBefore(mais, caixa);
  window.__abreForm = novo => { caixa.hidden = false; lista.hidden = true; bar.hidden = true; if (novo && h2) h2.textContent = 'Nova peça'; setTimeout(() => caixa.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); };
  window.__fechaForm = () => { caixa.hidden = true; lista.hidden = false; bar.hidden = false; renderProductList(); };
  $('#pfVoltar').onclick = async () => { if (formDirty() && !(await confirmDialog({ title: 'Sair sem salvar?', message: 'O que você preencheu fica guardado como rascunho neste aparelho.', confirmText: 'Voltar para a lista', cancelText: 'Continuar editando' }))) return; window.__fechaForm(); };
  $('#plNova').onclick = () => { clearProduct(); if (h2) h2.textContent = 'Nova peça'; window.__abreForm(true); };
  let tB = 0; $('#plBusca').addEventListener('input', e => { clearTimeout(tB); tB = setTimeout(() => { plBusca = e.target.value.trim(); plMax = 60; renderProductList(); }, 150); });
  $('#plBusca').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); plBusca = e.target.value.trim(); renderProductList(); } });
  $('#plFiltro').addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (b) { plFiltro = b.dataset.pf; plMax = 60; renderProductList(); } });
  $('#plCat').addEventListener('change', e => { plCat = e.target.value; plMax = 60; renderProductList(); });
  initForma(); initVisual();
  if (draft && !draft.hidden) window.__abreForm();
}
initAtualizar();
initGestao({ db, fs: { doc, getDoc, getDocs, collection, query, where, limit, runTransaction, updateDoc, setDoc, onSnapshot }, C, products: () => productsCache, email: () => (auth.currentUser && auth.currentUser.email) || '',
  achaPorCodigo: c => achaPorCodigo(c), beep: () => beep(), categorias: () => allCategories(), ligarCodigo: c => codigoDesconhecido(c) });
initCodigos({ db, fs: { doc, getDoc, getDocs, collection, query, where, limit, runTransaction, updateDoc, onSnapshot, setDoc }, C, products: () => productsCache, edit: id => editProduct(id),
  email: () => (auth.currentUser && auth.currentUser.email) || '',
  formProduct: () => { const vm = currentVariants(); return { name: $('#productName').value.trim() || 'Peça', price: Number($('#productPrice').value) || 0, salePrice: Number($('#productSalePrice').value || 0), onSale: $('#productOnSale').checked, variants: vm || {}, stock: vm ? Object.values(vm).reduce((a, b) => a + b, 0) : Number($('#productStock').value) || 0 }; } });
baseline = snapStr();

/* Atalhos do ícone (toque longo): abre direto na aba pedida */
{ const t = new URLSearchParams(location.search).get('tab'), b = t && document.querySelector('[data-tab="' + t + '"]'); if (b) b.click(); }

/* Se ainda há produto subindo, o navegador avisa antes de fechar a página. */
addEventListener('beforeunload', e => { if (hasPending) { e.preventDefault(); e.returnValue = ''; } });


/* ------------------------------------------------------------------ */
/* Aniversários: clientes cadastradas na entrada da loja + presente     */
/* ------------------------------------------------------------------ */
let niverRows = [], niverOf = { ativo: true, tipo: 'desc', valor: 10, dias: 7, mensagem: 'Feliz aniversário! Um carinho da ' + C.name + ' para você.' };
const hojeISO = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const niverDias = b => { const [, m, d] = b.split('-').map(Number), t = new Date(hojeISO() + 'T00:00:00'); let n = new Date(t.getFullYear(), m - 1, d); if (n < t) n = new Date(t.getFullYear() + 1, m - 1, d); return Math.round((n - t) / 864e5); };
const niverData = b => b.slice(8) + '/' + b.slice(5, 7);
const niverWa = (tel, msg) => { let n = String(tel).replace(/\D/g, ''); if (n.length <= 11) n = '55' + n; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg); };
const niverPresente = () => niverOf.ativo === false ? '' : ({ desc: niverOf.valor + '% de desconto em qualquer peça', frete: 'Frete grátis na sua compra', brinde: 'Um brinde especial na sua compra' }[niverOf.tipo] || '');
function niverCard(r, extra) {
  const u = niverDias(r.nascimento);
  return '<div class="admin-item" data-id="' + esc(r.id) + '"><div style="flex:1;min-width:0"><b>' + esc(r.nome) + '</b>' + (u === 0 ? ' <span class="tabbadge" style="position:static;display:inline-block">Hoje!</span>' : '') +
    '<br><small>' + esc(r.telefone) + ' · ' + niverData(r.nascimento) + (u ? ' · em ' + u + (u > 1 ? ' dias' : ' dia') : '') + '</small></div>' + (extra || '') + '</div>';
}
function renderNiver() {
  const lista = niverRows.filter(r => /^\d{4}-\d{2}-\d{2}$/.test(r.nascimento || '')).sort((a, b) => niverDias(a.nascimento) - niverDias(b.nascimento));
  const hoje = lista.filter(r => niverDias(r.nascimento) === 0);
  $('#niverHoje').innerHTML = hoje.map(r => niverCard(r, '<a class="secondary" target="_blank" rel="noopener" href="' + esc(niverWa(r.telefone, 'Parabéns, ' + r.nome.split(' ')[0] + '! 🎂 ' + (niverOf.mensagem || '') + (niverPresente() ? ' Seu presente: ' + niverPresente() + ' (válido por ' + niverOf.dias + ' dias).' : ''))) + '">Parabenizar</a>')).join('') || '<p class="hint">Nenhuma aniversariante hoje.</p>';
  $('#niverProx').innerHTML = lista.filter(r => { const u = niverDias(r.nascimento); return u > 0 && u <= 30; }).map(r => niverCard(r)).join('') || '<p class="hint">Ninguém nos próximos 30 dias.</p>';
  const q = $('#niverBusca').value.trim().toLowerCase();
  $('#niverLista').innerHTML = lista.filter(r => !q || (r.nome + ' ' + r.telefone).toLowerCase().includes(q)).map(r => niverCard(r, '<button type="button" class="logout" data-niver-del>Excluir</button>')).join('');
  $('#niverTotal').textContent = '(' + lista.length + ')';
  const b = $('#niverBadge'); b.hidden = !hoje.length; b.textContent = hoje.length;
}
async function loadNiver() {
  try { const s = await getDoc(doc(db, 'settings', 'aniversario')); if (s.exists()) niverOf = { ...niverOf, ...s.data() }; } catch (e) { console.error(e); }
  $('#niverAtivo').checked = niverOf.ativo !== false; $('#niverTipo').value = niverOf.tipo; $('#niverValor').value = niverOf.valor; $('#niverDias').value = niverOf.dias; $('#niverMsg').value = niverOf.mensagem || '';
  const snap = await getDocs(query(collection(db, 'clientes'), limit(1000)));
  niverRows = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderNiver();
}
$('#niverBusca').addEventListener('input', renderNiver);
$('#niverSalvar').addEventListener('click', async e => {
  const btn = e.currentTarget, novo = { ativo: $('#niverAtivo').checked, tipo: $('#niverTipo').value, valor: Math.min(50, Math.max(1, Number($('#niverValor').value) || 10)), dias: Math.min(30, Math.max(1, Number($('#niverDias').value) || 7)), mensagem: $('#niverMsg').value.trim().slice(0, 200) };
  setBusy(btn, true, 'Salvando…');
  try { const r = await queued(setDoc(doc(db, 'settings', 'aniversario'), novo)); niverOf = novo; renderNiver(); toast(r === 'ok' ? 'Presente salvo. O site já usa essa escolha.' : 'Salvando… vai subir assim que a internet voltar.', { type: r === 'ok' ? 'success' : 'info' }); }
  catch (err) { console.error(err); toast('Não foi possível salvar. Tente de novo.', { type: 'error' }); }
  finally { setBusy(btn, false); }
});
$('#niverAviso').addEventListener('click', () => {
  const hoje = niverRows.filter(r => r.nascimento && niverDias(r.nascimento) === 0);
  const m = hoje.length ? '🎂 Aniversariantes de hoje na ' + C.name + ':\n' + hoje.map(r => '• ' + r.nome + ' — ' + r.telefone).join('\n') : 'Hoje não há aniversariantes na ' + C.name + '.';
  window.open('https://wa.me/' + String(C.defaults.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(m), '_blank', 'noopener');
});
$('#niverLista').addEventListener('click', async e => {
  const b = e.target.closest('[data-niver-del]'); if (!b) return;
  const id = b.closest('.admin-item').dataset.id;
  const ok = await confirmDialog({ title: 'Excluir este cadastro?', message: 'A cliente terá que se cadastrar de novo na próxima visita.', confirmText: 'Excluir', danger: true });
  if (!ok) return;
  try { await deleteDoc(doc(db, 'clientes', id)); niverRows = niverRows.filter(r => r.id !== id); renderNiver(); toast('Cadastro excluído.', { type: 'success' }); }
  catch (err) { console.error(err); toast('Sem permissão ou erro de rede.', { type: 'error' }); }
});
