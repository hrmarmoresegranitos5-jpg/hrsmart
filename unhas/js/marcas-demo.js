// Demonstrações já com a marca do cliente (?demo&ramo=olhar&marca=suellen). Sem telefone nem dado pessoal.
window.MARCAS_DEMO = {
  suellen: { ramo: 'olhar', nome: 'Suellen Parlandim Beauty', sub: 'Especialista em sobrancelhas e cílios', frase: 'Beleza com naturalidade, técnica e excelência.', cidade: 'Pilão Arcado', endereco: 'Avenida João Ribeiro do Vale', cor: '#956b39', amb: '#aea092', letra: 'classica', pasta: 'exemplo-olhar/suellen/', logo: 'exemplo-olhar/suellen/logo.png', fotos: ['capa', 'foto2', 'foto3', 'foto4'] },
  // serviços que ela divulga; tempos, retornos e preços são exemplos
  sahbellas: { nome: 'Sah Bellas Unhas', cor: '#8e3a59', servicos: [
    ['along', 'Alongamento em gel', 'Alongamento', 180, 21, 'Molde e gel, com acabamento natural.', 150], ['manut', 'Manutenção', 'Alongamento', 120, 21, 'Preenche o crescimento e refaz o acabamento.', 90],
    ['esgel', 'Esmaltação em gel', 'Unha natural', 60, 15, 'Cor com brilho que não descasca fácil.', 50], ['banho', 'Banho de gel', 'Unha natural', 90, 21, 'Camada fina de gel que protege a sua unha.', 80],
    ['spa', 'Spa dos pés e mãos', 'Mãos e pés', 90, 30, 'Esfoliação, hidratação e massagem.', 90], ['maope', 'Mão e pé tradicional', 'Mãos e pés', 90, 15, 'Cutícula, lixa e esmalte comum.', 60]] },
};
window.marcaDemo = () => { const q = new URLSearchParams(location.search), m = q.get('marca'); return q.has('demo') && Object.hasOwn(MARCAS_DEMO, m) ? MARCAS_DEMO[m] : null; };
