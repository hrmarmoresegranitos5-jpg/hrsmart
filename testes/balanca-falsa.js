// Balança de mentira para os testes e vídeos: responde como a Toledo Prix 3 Fit no Prt3 (ENQ -> STX 5 dígitos ETX), só na velocidade certa.
(() => {
  const F = window.BAL = { peso: 0, modo: 'ok', baud: 9600, viva: true, abertas: 0 };
  const porta = { async open(o) { if (this.a) throw Error('aberta'); this.a = 1; F.abertas++; const certo = o.baudRate === F.baud && o.dataBits === 8; let c;
      this.readable = new ReadableStream({ start: x => { c = x; } });
      this.writable = new WritableStream({ write: b => { if (b[0] !== 5 || !F.viva) return; if (!certo) return c.enqueue(new Uint8Array([200, 17, 3])); const t = F.modo === 'ok' ? String(F.peso).padStart(5, '0') : F.modo.repeat(5), q = [2, ...[...t].map(x => x.charCodeAt(0)), 3];
        c.enqueue(new Uint8Array(q.slice(0, 3))); c.enqueue(new Uint8Array(q.slice(3))); } }); },   // chega em pedaços, como no cabo
    async close() { this.a = 0; } };
  let ok = !!localStorage.getItem('bal_ok');
  Object.defineProperty(navigator, 'serial', { configurable: true, value: { async requestPort() { if (F.nega) throw Error('nada'); ok = true; localStorage.setItem('bal_ok', 1); return porta; }, async getPorts() { return ok ? [porta] : []; }, addEventListener(e, f) { F[e] = f; } } });
})();
