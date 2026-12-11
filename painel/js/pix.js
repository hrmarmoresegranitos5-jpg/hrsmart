// Pix "copia e cola" (BR Code do Banco Central) com valor e identificador da cobrança
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
const limpa = (s, n) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').toUpperCase().trim().slice(0, n);
export function crc16(s) {
  let crc = 0xFFFF;
  for (const b of new TextEncoder().encode(s)) { crc ^= b << 8; for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
// tipo: cpf | cnpj | celular | email | aleatoria
export function normalizaChave(k, tipo) {
  k = String(k || '').trim(); const d = k.replace(/\D/g, '');
  if (tipo === 'email' || /@/.test(k)) return k.toLowerCase();
  if (tipo === 'aleatoria') return k.toLowerCase();
  if (tipo === 'celular') return '+' + (d.length > 11 && d.startsWith('55') ? d : '55' + d);
  return d;
}
export function pixCopiaCola({ chave, tipo, nome, cidade, valor, txid, descricao }) {
  const conta = tlv('00', 'br.gov.bcb.pix') + tlv('01', normalizaChave(chave, tipo)) + (descricao ? tlv('02', limpa(descricao, 40)) : '');
  let p = tlv('00', '01') + tlv('26', conta) + tlv('52', '0000') + tlv('53', '986')
    + (valor > 0 ? tlv('54', (Math.round(valor * 100) / 100).toFixed(2)) : '')
    + tlv('58', 'BR') + tlv('59', limpa(nome, 25) || 'HR SMART') + tlv('60', limpa(cidade, 15) || 'PILAO ARCADO')
    + tlv('62', tlv('05', (String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25)) || '***')) + '6304';
  return p + crc16(p);
}
