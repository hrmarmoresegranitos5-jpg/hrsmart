const $ = s => document.querySelector(s);
const aviso = $('[role=status]');
const form = $('form');
const host = location.hostname;
$('#link').append(host.split('.')[0] + '.', document.createElement('br'), host.slice(host.indexOf('.') + 1));
$('#abrir').onclick = () => {
  $('#convite').hidden = true;
  if (!$('#nome').textContent) $('#nome').textContent = 'Fidelidade';
  $('#loja').hidden = false;
  if (!$('#endereco').textContent && $('#programa').hidden && !aviso.textContent) aviso.textContent = 'Carregando a barbearia…';
  $('#nome').focus({preventScroll:true});
};
$('#criar').onclick = () => {
  form.hidden = false;
  $('#criar').hidden = true;
  form.elements.nome.focus();
};
async function iniciar() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),9000);
    const r = await fetch('/api/fidelidade',{signal:controller.signal}).finally(()=>clearTimeout(timer));
    if (!r.ok) throw Error();
    const b = await r.json();
    aviso.textContent = '';
    document.title = b.nome;
    $('#tituloCartao').textContent = b.nome.replace(/ Barbershop$/i,'');
    $('#nome').textContent = b.nome;
    $('#endereco').textContent = b.endereco;
    if (b.logo) for (const img of document.images) {
      img.src = b.logo;
      img.hidden = false;
    }
    if (!b.meta) return;
    const pontos = $('#selos');
    pontos.style.setProperty('--col', b.meta <= 5 ? b.meta : b.meta > 15 ? 6 : 5);
    for (let n=1;n<=b.meta;n++) {
      const selo = document.createElement('span');
      if (n === b.meta) selo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8 8l12 12M8 16L20 4"/></svg>';
      else selo.textContent = n;
      selo.style.setProperty('--i',n);
      pontos.append(selo);
    }
    $('#premio').textContent = b.meta + ' selos · ' + b.premio;
    $('#programa').hidden = false;
    if (!b.liberado) {
      $('#criar').hidden = true;
      $('#balcao').hidden = false;
      const n = String(b.whatsapp || '').replace(/\D/g, '');
      if (/^(55)?[1-9]\d{9,10}$/.test(n)) {
        $('#pedir').href = 'https://wa.me/' + (n.length>11?n:'55'+n) + '?text=' +
          encodeURIComponent('Olá! Gostaria de criar ou recuperar meu cartão fidelidade.');
        $('#pedir').hidden = false;
      } else $('#balcao').textContent = 'Para criar ou recuperar seu cartão, fale com a equipe no balcão.';
    }
    try {
      const url = new URL(localStorage.getItem('bb_cartao_url'));
      if (url.origin === location.origin && url.pathname === '/cartao.html' && url.searchParams.get('k')) {
        $('#voltar').href = url.href;
        $('#voltar').hidden = false;
        $('#criar').textContent = 'Criar cartão para outra pessoa';
      }
    } catch {}
  } catch {
    aviso.textContent = 'Não foi possível carregar a fidelidade. Você ainda pode agendar.';
  }
}
form.onsubmit = async event => {
  event.preventDefault();
  const btn = form.querySelector('button');
  if (btn.disabled) return;
  btn.disabled = true;
  aviso.textContent = 'Preparando seu cartão…';
  try {
    const r = await fetch('/api/fidelidade', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({nome:form.elements.nome.value, tel:form.elements.tel.value, aceito:form.elements.aceito.checked})});
    if (r.status === 409) aviso.textContent = 'Se você já tem cadastro, peça seu cartão no balcão. Nenhum cartão novo foi emitido.';
    else if (r.status === 400) aviso.textContent = 'Confira o nome e o WhatsApp com DDD.';
    else if (r.status === 429) aviso.textContent = 'Aguarde um minuto e tente novamente.';
    else {
      if (!r.ok) throw Error();
      const {k} = await r.json();
      if (!/^[a-z0-9]{18}$/.test(k)) throw Error();
      form.reset();
      location.replace('/cartao.html?k=' + k);
      return;
    }
  } catch { aviso.textContent = 'Não foi possível confirmar. Consulte a barbearia antes de tentar de novo.'; }
  btn.disabled = false;
  aviso.scrollIntoView({block:'nearest'});
};
if (location.hash === '#cartao') $('#abrir').click();
iniciar();
