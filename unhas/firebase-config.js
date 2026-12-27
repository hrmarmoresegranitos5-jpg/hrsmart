// Configuração do projeto Firebase "HR Smart Barbearia" (é pública por natureza; a segurança fica nas regras do Firestore).
// Para abrir em modo demonstração, use o endereço com ?demo
window.ENTRADA_APPLE = false; // vira true só depois de ligar a Apple no Firebase (precisa da conta de desenvolvedor da Apple)
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E",
  authDomain: location.hostname === "hrsmart.app.br" ? "hrsmart.app.br" : "hr-smart-barbearia.firebaseapp.com", // é o nome que a pessoa lê na tela do Google; no nosso endereço, o dominio-worker repassa /__/auth ao Firebase
  projectId: "hr-smart-barbearia",
  storageBucket: "hr-smart-barbearia.firebasestorage.app",
  messagingSenderId: "136256032033",
  appId: "1:136256032033:web:14cc71f58d5bcfb95b4260"
};
