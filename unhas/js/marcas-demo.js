// Demonstrações já com a marca do cliente (?demo&ramo=olhar&marca=suellen). Sem telefone nem dado pessoal.
window.MARCAS_DEMO = {
  suellen: { ramo: 'olhar', nome: 'Suellen Parlandim Beauty', sub: 'Especialista em sobrancelhas e cílios', frase: 'Beleza com naturalidade, técnica e excelência.', cidade: 'Pilão Arcado', endereco: 'Avenida João Ribeiro do Vale', cor: '#956b39', amb: '#aea092', letra: 'classica', pasta: 'exemplo-olhar/suellen/', logo: 'exemplo-olhar/suellen/logo.png', fotos: ['capa', 'foto2', 'foto3', 'foto4'] },
};
window.marcaDemo = () => { const q = new URLSearchParams(location.search), m = q.get('marca'); return q.has('demo') && Object.hasOwn(MARCAS_DEMO, m) ? MARCAS_DEMO[m] : null; };
