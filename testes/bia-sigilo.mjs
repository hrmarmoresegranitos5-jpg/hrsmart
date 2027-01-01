// O Google não fica sabendo quem é o cliente da Bia: node testes/bia-sigilo.mjs
import { sigilo } from '../barbearia/js/sigilo.js';
let mal = 0; const ok = (n, c, x = '') => { if (!c) mal++; console.log(c ? 'ok ' : 'ERRO', n, c ? '' : JSON.stringify(x)); };
const L = { livres: ['Hugo Bittencourtt', 'Cássio', 'Corte e barba', 'Bittencourtt Barbershop', 'Bia'] };
let V = sigilo({ nomes: ['João Carlos Souza'], ...L }), t = V.cliente('oi, aqui é o joao souza, tel (74) 98888-0001, cpf 123.456.789-09, joao@gmail.com');
ok('esconde nome, telefone, CPF e e-mail', !/jo[aã]o|souza|8888|456|gmail/i.test(t), t); ok('desfaz igual', V.volta(V.nome('Certo, *João*! JOÃO CARLOS SOUZA')) === 'Certo, *João*! JOÃO CARLOS SOUZA', V.volta(V.nome('JOÃO CARLOS SOUZA'))); ok('número volta', V.volta(t).includes('(74) 98888-0001'));
const R = 'Barbeiros: hugo · Hugo Bittencourtt\nCliente: já é cliente, cadastrado como João Carlos Souza (chame)\nRascunho do agendamento até agora: {"nome":"João Carlos Souza","data":"2026-12-29"}.\nEx.: "João Silva"', r = V.regras(R); ok('nas regras só muda o cliente', !/Carlos|Souza/.test(r) && r.includes('"João Silva"') && r.includes('2026-12-29') && r.split('\n')[0] === R.split('\n')[0], r);
V = sigilo({ nomes: ['Hugo Almeida'], ...L }); t = V.cliente('sou o hugo almeida, quero com o Hugo'); ok('cliente com nome de barbeiro: barbeiro fica, sobrenome some', /com o Hugo$/.test(t) && !/almeida/i.test(t), t);
ok('mulher continua mulher', /Celina/.test(sigilo({ nomes: ['Ana'], ...L }).nome('Ana')) && /Celina/.test(sigilo({ nomes: ['Raquel'], ...L }).nome('Raquel')) && /Heitor/.test(sigilo({ nomes: ['Luca'], ...L }).nome('Luca')));
ok('nome inventado não bate com nome de verdade', !/Heitor/.test(sigilo({ nomes: ['Pedro'], ...L, textos: ['o Heitor veio?'] }).nome('Pedro')));
V = sigilo({ nomes: ['Rosa Luz'], ...L }); ok('palavra comum não é trocada', V.cliente('camisa rosa, sem luz') === 'camisa rosa, sem luz');
V = sigilo({ nomes: ['Ana'], ...L }); ok('não troca pedaço de palavra', V.cliente('semana que vem, banana') === 'semana que vem, banana');
for (const x of ['amanhã às 15:30 ou 16:00', 'dia 25/12/2026 14 horas', '14:00, 14:30, 15:00', 'R$ 1.200,00', '2026-12-29 às 16:30', 'das 08:00 às 19:00', '30 31 1 2 3 4']) ok('hora, data e preço ficam: ' + x, V.cliente(x) === x, V.cliente(x));
for (const x of ['74988880001', '+55 74 98888-0001', '(74) 3535-1234', '4111 1111 1111 1111', '12345678909']) ok('some: ' + x, !/\d{3}/.test(V.cliente(x)), V.cliente(x));
ok('sem nome: nada muda', sigilo({ nomes: ['', null, undefined] }).cliente('oi') === 'oi'); console.log('ERROS:', mal); process.exit(mal ? 1 : 0);
