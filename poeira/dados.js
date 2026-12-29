// Fatos da 5ª etapa do Sertões 2021 (18/08/2021). Tempos extraoficiais do dia, publicados pelo F1Mania.
const hms=(h,m,s)=>h*3600+m*60+s;
const KM_ESPECIAL=328.75;
// As cores são criação do jogo; número, dupla, máquina e tempo são os da prova.
const PILOTOS=[
 {cat:'moto',num:4,nome:'Adrien Metge',nav:'França',veic:'Yamaha WR450F',t:hms(4,30,35),mod:'moto',c1:'#1c4fd6',c2:'#f4f4f4',nota:'Ganhou a etapa, a quarta seguida, e foi o campeão de 2021'},
 {cat:'moto',num:3,nome:'Jean Azevedo',nav:'Brasil',veic:'Honda CRF 450RX',t:hms(4,40,38),mod:'moto',c1:'#d81f26',c2:'#ffffff',nota:'Heptacampeão das motos, vice em 2021'},
 {cat:'moto',num:7,nome:'Gregório Caselani',nav:'Brasil',veic:'Honda CRF 450RX',t:hms(4,42,21),mod:'moto',c1:'#e23b1f',c2:'#20242c',nota:'Campeão de 2016'},
 {cat:'moto',num:6,nome:'Bissinho Zavatti',nav:'Brasil',veic:'Honda CRF 450RX',t:hms(4,45,23),mod:'moto',c1:'#c9152f',c2:'#ffd23b',nota:'Terceiro no geral de 2021'},
 {cat:'moto',num:5,nome:'Túlio Malta',nav:'Brasil',veic:'Yamaha WR450F',t:hms(4,51,0),mod:'moto',c1:'#2563c9',c2:'#16181d',nota:'Quarto no geral de 2021'},
 {cat:'quad',num:100,nome:'Marcelo Medeiros',nav:'Brasil',veic:'Yamaha YFM 700R',t:hms(5,5,17),mod:'quad',c1:'#f2b417',c2:'#1b3a8c',nota:'Maranhense, venceu a etapa nos quadriciclos'},
 {cat:'quad',num:107,nome:'Manuel Andujar',nav:'Argentina',veic:'Yamaha Raptor 700',t:hms(5,19,6),mod:'quad',c1:'#5db8ea',c2:'#ffffff',nota:'Campeão do Dakar e campeão do Sertões 2021'},
 {cat:'quad',num:101,nome:'Rafal Sonik',nav:'Polônia',veic:'Yamaha Raptor',t:hms(5,34,18),mod:'quad',c1:'#d5202b',c2:'#ffffff',nota:'Vice-campeão de 2021'},
 {cat:'utv',num:225,nome:'Otávio Leite',nav:'Wladimir Grunberg',veic:'Can-Am Maverick X3',t:hms(4,40,48),mod:'utv',c1:'#ff7a1a',c2:'#14161b',nota:'Venceu a etapa nos UTVs'},
 {cat:'utv',num:277,nome:'Alexandre Miguel',nav:'Fausto Mota',veic:'Can-Am Maverick X3',t:hms(4,41,7),mod:'utv',c1:'#1f9d55',c2:'#d9232e',nota:'Dupla portuguesa, a 19 segundos da vitória'},
 {cat:'utv',num:201,nome:'Deninho Casarini',nav:'Ivo Mayer',veic:'Can-Am Maverick X3',t:hms(4,41,9),mod:'utv',c1:'#e8e8ea',c2:'#d81f26',nota:'Campeões de 2020 e de 2021'},
 {cat:'utv',num:206,nome:'Denísio do Nascimento',nav:'Idali Bosse',veic:'Can-Am Maverick X3',t:hms(4,41,48),mod:'utv',c1:'#2b56c6',c2:'#ffd23b',nota:'Venceram na véspera, em São Raimundo Nonato'},
 {cat:'utv',num:205,nome:'Rodrigo Varela',nav:'Filipe Palmeiro',veic:'Can-Am Maverick X3',t:hms(4,42,22),mod:'utv',c1:'#17191e',c2:'#7ed321',nota:'Chegaram a Xique-Xique liderando o geral'},
 {cat:'utv',num:278,nome:'Casey Currie',nav:'Sean Berriman',veic:'Polaris RZR PRO XP',t:hms(5,0,58),mod:'utv',c1:'#25a7d9',c2:'#17191e',nota:'Dupla americana'},
 {cat:'carro',num:303,nome:'Cristian Baumgart',nav:'Beco Andreotti',veic:'Toyota Hilux IMA',t:hms(4,18,29),mod:'pickup',c1:'#e9e9ea',c2:'#c81e2b',nota:'O mais rápido do dia e campeão de 2021'},
 {cat:'carro',num:373,nome:'Marcelo Gastaldi',nav:'Cadu Sachs',veic:'Buggy Century CR-6',t:hms(4,21,17),mod:'buggy',c1:'#f0a818',c2:'#16181d',nota:'Segundo na etapa'},
 {cat:'carro',num:301,nome:'Marcos Baumgart',nav:'Kleber Cincea',veic:'Toyota Hilux IMA',t:hms(4,21,28),mod:'pickup',c1:'#c81e2b',c2:'#f2f2f2',nota:'Irmão do Cristian, brigou pelo título até o fim'},
 {cat:'carro',num:304,nome:'Adroaldo Weisheimer',nav:'Fred Budtikevitz',veic:'Ford Ranger V8',t:hms(4,29,10),mod:'pickup',c1:'#1b57c2',c2:'#ffffff',nota:'Quarto na etapa'},
 {cat:'carro',num:315,nome:'Sylvio de Barros',nav:'Rafael Capoani',veic:'Toyota Hilux IMA',t:hms(4,31,17),mod:'pickup',c1:'#22262e',c2:'#ff8a1f',nota:'Terceiro no geral de 2021'}
];
const CATS={moto:'Motos',quad:'Quadriciclos',utv:'UTVs',carro:'Carros'};
// Máquinas: vmax m/s, aceleração, aderência, direção, resistência
const MAQ={
 moto:{vm:43,ac:11.5,gr:4.4,di:1.75,re:.75,raio:.8,st:[90,95,62]},
 quad:{vm:37,ac:10,gr:4.3,di:1.7,re:.95,raio:1,st:[74,88,72]},
 utv:{vm:40,ac:10.2,gr:4.6,di:1.6,re:1.2,raio:1.4,st:[82,86,84]},
 pickup:{vm:45,ac:9.6,gr:4.9,di:1.48,re:1.45,raio:1.7,st:[96,74,95]},
 buggy:{vm:46,ac:9.9,gr:4.5,di:1.46,re:1.25,raio:1.7,st:[98,72,86]}
};
// Trechos em km reais da especial. Até o km 116 piçarra e cascalho; depois, areia.
const TRECHOS=[
 {nome:'São Raimundo Nonato',sub:'Piçarra rápida saindo da Serra da Capivara',k0:0,k1:49},
 {nome:'Fartura e a divisa',sub:'Cascalho, riacho seco e entrada na Bahia',k0:49,k1:112},
 {nome:'Lagoa do Padre',sub:'Município de Pilão Arcado, começa a areia',k0:112,k1:158},
 {nome:'Brejo Dois Irmãos',sub:'Areia branca, água e povo na sombra',k0:158,k1:235},
 {nome:'Dunas e veredas',sub:'Duna alta até a beira do Velho Chico',k0:235,k1:328.75}
];
// Traçado [lon, lat] pelas estradas do OpenStreetMap que ligam os pontos filmados em 2021 (Lagoa do Padre e Brejo Dois Irmãos).
// A soma confere com a planilha oficial: 329 km, com areia a partir do km 116.
const ROTA=[[-42.6717,-9.1255],[-42.673,-9.15],[-42.6884,-9.2263],[-42.709,-9.2788],[-42.77,-9.2924],[-42.7734,-9.3449],[-42.782,-9.4042],[-42.7906,-9.4787],[-42.7811,-9.4864],[-42.7837,-9.5456],[-42.764,-9.5879],[-42.7597,-9.6217],[-42.794,-9.6598],[-42.8069,-9.7148],[-42.8266,-9.7486],[-42.8069,-9.7994],[-42.7871,-9.8417],[-42.7683,-9.867],[-42.8266,-9.8882],[-42.8498,-9.9178],[-42.873,-9.933],[-42.8884,-9.939],[-42.8989,-9.9368],[-42.9213,-9.9684],[-42.9427,-9.9959],[-42.9264,-10.0001],[-42.9195,-10.0213],[-42.917,-10.0424],[-42.9114,-10.072],[-42.9041,-10.1049],[-42.9135,-10.1227],[-42.9178,-10.1396],[-42.9105,-10.1556],[-42.9341,-10.1573],[-42.9607,-10.1742],[-42.9899,-10.178],[-43.0221,-10.1772],[-43.0994,-10.1763],[-43.1251,-10.1683],[-43.1375,-10.1616],[-43.1255,-10.1689],[-43.1101,-10.1883],[-43.0998,-10.2238],[-43.1015,-10.2508],[-43.1324,-10.2955],[-43.1401,-10.3546],[-43.1719,-10.4179],[-43.153,-10.4517],[-43.1101,-10.5108],[-43.1015,-10.5403],[-43.0243,-10.5825],[-42.947,-10.6273],[-42.9058,-10.661],[-42.8886,-10.7049],[-42.8526,-10.7556],[-42.8423,-10.771],[-42.8286,-10.7904],[-42.8783,-10.8073],[-42.9084,-10.83],[-42.9453,-10.8663],[-42.9831,-10.9017],[-42.9985,-10.9312],[-43.05,-10.9775],[-43.0629,-10.9986],[-43.1015,-11.0365],[-43.123,-11.0618],[-43.1427,-11.0804]];
const LUGARES=[
 {nome:'São Raimundo Nonato',uf:'PI',ll:[-42.699,-9.015],k:0,tipo:'largada',n:150},
 {nome:'Fartura do Piauí',uf:'PI',k:49,tipo:'povoado',n:170},
 {nome:'Lagoa do Padre',uf:'BA',k:120,tipo:'terreiro',n:210,real:1},
 {nome:'Brejo do Zacarias',uf:'BA',k:136,tipo:'brejo',n:150},
 {nome:'Brejo Dois Irmãos',uf:'BA',k:179,tipo:'brejo',n:260,real:1},
 {nome:'Brejos da Barra',uf:'BA',k:226,tipo:'brejo',n:220,real:1},
 {nome:'Barra',uf:'BA',ll:[-43.142,-11.089],k:328,tipo:'chegada',n:150}
];
// Oficina: cada nível melhora um pouco a máquina
const PECAS=[{id:'motor',nome:'Motor',txt:'Mais aceleração'},{id:'susp',nome:'Suspensão',txt:'Aguenta salto e batida'},{id:'pneu',nome:'Pneus',txt:'Firma na areia'},{id:'radi',nome:'Radiador',txt:'Demora mais a ferver'}],PRECO=[300,700,1400];
const fmt=s=>{s=Math.max(0,Math.round(s));const p=n=>String(n).padStart(2,'0');return Math.floor(s/3600)+'h'+p(Math.floor(s/60)%60)+'min'+p(s%60)};
