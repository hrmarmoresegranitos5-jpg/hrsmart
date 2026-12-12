/* ============================================================
   CONFIG DA LOJA — Belo Cavalheiro — Moda Masculina
   É o ÚNICO arquivo que muda de cliente para cliente.
   Este arquivo deve ser IDÊNTICO nas 3 pastas (loja/, cartao/, painel/).
   Edite em loja/config.js e copie para cartao/ e painel/ (use ./sincronizar-config.sh).

   Itens marcados PENDENTE ainda dependem do proprietário.
   ============================================================ */
window.STORE_CONFIG = {
  // Firebase NOVO da Belo Cavalheiro: Configurações do projeto > Seus apps > Config
  firebase: {
    apiKey: 'AIzaSyAS3ha_pm0MzbZ4MVF5YlalqPR0lLsl1CU',
    authDomain: 'belo-cavalheiro-a4173.firebaseapp.com',
    projectId: 'belo-cavalheiro-a4173',
    storageBucket: 'belo-cavalheiro-a4173.firebasestorage.app',
    messagingSenderId: '26692527332',
    appId: '1:26692527332:web:a1575c22146fcc4f9a78f1'
  },

  // Cloudinary PRÓPRIO da Belo Cavalheiro. uploadPreset = preset "Não assinado" (Unsigned)
  // ⚠️ Com null, o painel desliga o Cloudinary e envia mídia ao Firebase Storage.
  cloudinary: { cloudName: 'dqtxirsw', uploadPreset: 'belo_produtos' },

  // Nome do banco Firestore. Use 'default' (ou '(default)') se for o padrão.
  firestoreDatabase: '(default)',

  // Gmails que podem entrar no painel (precisam estar também em firestore.rules e storage.rules)
  ownerEmails: ['giliardhangel18@gmail.com', 'janielsantos580@gmail.com'],

  // Endereços públicos dos 3 sites (sujeitos à disponibilidade do domínio)
  urls: {
    loja: 'https://belo-loja.pages.dev/',
    cartao: 'https://belo-cartao.pages.dev/',
    painel: 'https://belo-painel.pages.dev/'
  },

  // Identidade
  name: 'Belo Cavalheiro',
  brandTop: 'BELO',
  brandBottom: 'CAVALHEIRO',
  monogram: 'BC',
  slogan: 'Vestindo o homem moderno com estilo',
  heroLine1: 'Vestindo o homem',
  heroLine2: 'moderno com estilo',
  tagline: 'Moda masculina · Pilão Arcado – BA',
  heroText: 'Alfaiataria contemporânea, caimento e personalidade em cada peça. Monte o look completo e peça pelo WhatsApp.',
  description: 'Moda masculina em Pilão Arcado – BA',
  footerLine: 'Moda masculina · Pilão Arcado – BA',
  thanks: 'Obrigado por comprar, indicar e confiar.',
  sectionEyebrow: 'Looks e peças',
  sectionTitle: 'Seu próximo look',
  perks: ['Moda masculina', 'Atendimento pelo WhatsApp'],

  // Cores: preto, grafite e dourado discreto (chaves mantidas por compatibilidade com o código:
  // vinho = cor principal, rose = grafite de apoio, roseDark = grafite escuro, gold = destaque)
  theme: { vinho: '#151515', rose: '#4a4a4a', roseDark: '#292929', gold: '#b99a62', beige: '#f4f0e8' },

  // Recursos opcionais. cadastroAniversario: pede nome, telefone, nascimento e endereço de todo visitante ao entrar.
  // Mantenha false até definir finalidade, política de privacidade e consentimento (LGPD).
  features: { cadastroAniversario: false },

  // Valores usados enquanto o painel ainda não foi preenchido.
  // Só o que foi divulgado pelo proprietário; o restante fica vazio (pendente).
  defaults: {
    whatsapp: '5574988593964',
    address: 'R. Bom Pastor, 162 - Pilão Arcado, BA, 47240-000',
    instagram: 'https://www.instagram.com/belo_cavalheiro/',
    hours: '',     // PENDENTE: horários (ex.: 'Seg a sáb, 8h às 18h')
    pix: '',       // PENDENTE: chave Pix da loja (aparece no QR do cartão; vazio = oculto)
    nfcMessage: 'Conheça nossa coleção masculina e monte seu próximo look.'
  }
};
