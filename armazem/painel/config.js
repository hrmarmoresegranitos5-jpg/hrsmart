/* Config da demonstração Armazém da Grife (HR Smart). Igual nas pastas loja/ e painel/.
   Sem Firebase: os dados são de exemplo e ficam só no aparelho (demo/fb.js). */
window.STORE_CONFIG = {
  firebase: { apiKey: 'demonstracao', projectId: 'demonstracao' },
  cloudinary: null,
  firestoreDatabase: '(default)',
  ownerEmails: ['loja@armazemdagrife.demo'],
  urls: { loja: new URL('../loja/', document.baseURI).href, cartao: new URL('../cartao/', document.baseURI).href, painel: new URL('../painel/', document.baseURI).href },
  name: 'Armazém da Grife', brandTop: 'ARMAZÉM', brandBottom: 'da Grife', monogram: 'AG',
  slogan: 'Para homens com estilo e bom gosto',
  heroLine1: 'O melhor da', heroLine2: 'moda masculina',
  tagline: 'Roupas, calçados e acessórios',
  heroText: 'Escolha a peça, o tamanho e a cor. Peça pelo WhatsApp e receba em qualquer lugar do Brasil.',
  description: 'Moda masculina: roupas, calçados e acessórios',
  footerLine: 'Enviamos para todo o Brasil',
  thanks: 'Obrigado pela preferência.',
  sectionEyebrow: 'Looks e peças', sectionTitle: 'Seu próximo look',
  perks: ['Moda masculina', 'Atendimento pelo WhatsApp'],
  theme: { vinho: '#151515', rose: '#4a4a4a', roseDark: '#292929', gold: '#8a8a8a', beige: '#f3f3f2' },
  features: { cadastroAniversario: false },
  musica: { ativa: false },
  legal: { razaoSocial: '', documento: '', trocaDias: 0 },
  defaults: { whatsapp: '5574999951676', address: '', instagram: 'https://www.instagram.com/armazemdagrife01/', hours: '', pix: '', nfcMessage: 'Seja bem-vindo! Fique à vontade.' }
};
