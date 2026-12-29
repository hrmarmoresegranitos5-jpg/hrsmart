/* Cardápio do Barão Chopp Bar, copiado dos dois cardápios impressos que ele mandou (27/12/2026).
   Usado pela página hrsmart.app.br/barao e, ao criar a loja de verdade, pelo servidor (pedidocerto-worker/marcas.js). Depois de criada, quem muda preço é o dono, no painel. */
(function () {
  const G = (nome, min, max, ops, x) => ({ nome, min, max, opcoes: ops.map(o => Array.isArray(o) ? { nome: o[0], preco: o[1] || 0 } : { nome: o, preco: 0 }), ...x });
  const tam = (...o) => G('Tamanho', 1, 1, o, { cheio: true }), b = n => 'fotos/bar/' + n + '.webp';
  let cat = '', setor = 'bar', alc = 0; const l = [], sec = (c, s, a) => { cat = c; setor = s; alc = a; };
  const p = (id, nome, preco, o = {}) => l.push({ id: 'ba-' + id, nome, cat, preco, setor, desc: o.desc || '', removiveis: [], grupos: o.gr || [], esgotado: false, naoRemove: false, foto: o.foto ? b(o.foto) : '', precoDe: 0, selo: '', destaque: !!o.dest, curto: '', acomp: o.acomp || [], ...((o.alc === undefined ? alc : o.alc) ? { alc: 1 } : {}), ...(o.x || {}) });

  sec('Chopp', 'bar', 1);
  p('caneca', 'Caneca Barão', 10, { dest: 1, foto: 'caneca', desc: 'Chopp Brahma', x: { vid: 'chopp' }, gr: [tam(['350 ml'], ['400 ml', 2]), G('Como quer?', 1, 1, [['Normal'], ['Sujo', 2]])] });
  p('copo', 'Copo Brahma 300 ml', 9, { foto: 'copo300', desc: 'Chopp Brahma' });

  sec('Cervejas', 'bar', 1);
  p('hei330', 'Heineken 330 ml', 10, { foto: 'p-hei330' }); p('heizero', 'Heineken Zero', 10, { foto: 'p-heizero' }); p('hei600', 'Heineken 600 ml', 15, { foto: 'p-hei600' }); p('spaten', 'Spaten 600 ml', 12, { foto: 'p-spaten' }); p('stella', 'Stella Gold 600 ml', 15, { foto: 'p-stella' }); p('praya', 'Praya', 10, { foto: 'copo300' }); p('brahma', 'Brahma', 5, { foto: 'p-brahma' }); p('amstel', 'Amstel', 5, { foto: 'p-amstel' });

  sec('Refrescantes e frutados', 'bar', 1);
  const xar = G('Qual xarope?', 1, 1, ['Morango', 'Frutas vermelhas']);
  p('garibaldi', 'Garibaldi', 12, { foto: 'p-garibaldi', desc: 'Campari, suco de laranja integral, gelo e fatia de laranja' });
  p('gintrop', 'Gin Tropical', 12, { foto: 'p-gintrop', desc: 'Gin Seagers, redução artesanal de maracujá, água tônica, gelo e rodela de laranja/hortelã' });
  p('gintonica', 'Gin Tônica Clássica', 12, { foto: 'gin-foto', desc: 'Gin Seagers, água tônica, especiarias (zimbro/anis), limão siciliano e gelo', x: { vid: 'gin' } });
  p('azul', 'Lagoa Azul', 14, { dest: 1, foto: 'azul', desc: 'Vodka Skyy, xarope Dilute Curaçau Blue, suco de limão taiti, refrigerante de limão e gelo' });
  p('sex', 'Sex on the Beach', 14, { foto: 'p-sex', desc: 'Vodka Skyy, xarope Dilute Pêssego, suco de laranja, xarope Dilute, gelo e laranja', gr: [xar] });
  p('mule', 'Moscow Mule', 10, { foto: 'p-mule', desc: 'Vodka Skyy, suco de limão taiti, xarope artesanal de gengibre, espuma de gengibre e gelo' });

  sec('Caipirinhas e caipiroskas', 'bar', 1);
  const vod = G('Qual vodka?', 1, 1, [['Slova'], ['Skyy', 2]], { cheio: true });
  p('caip', 'Caipirinha Tradicional', 10, { dest: 1, foto: 'limao', desc: 'Limão taiti, xarope simples e gelo', gr: [G('Com qual?', 1, 1, [['Pitú'], ['Cachaça', 2]], { cheio: true })] });
  p('cmar', 'Caipiroska de Maracujá', 12, { foto: 'maracuja', desc: 'Maracujá fresco, xarope simples e gelo', gr: [vod] });
  p('cmor', 'Caipiroska de Morango', 12, { foto: 'morango', desc: 'Morango fresco, xarope simples e gelo', gr: [vod] });

  sec('Clássicos e marcantes', 'bar', 1);
  p('oldf', 'Old Fashioned', 15, { foto: 'p-oldf', desc: 'Bourbon Jim Beam White, xarope simples, Angostura Bitters, gelo e casca de laranja' });
  p('fitz', 'Fitzgerald', 12, { foto: 'p-fitz', desc: 'Gin Seagers, suco de limão siciliano, xarope simples e gelo' });
  p('wsour', 'Whisky Sour', 15, { foto: 'p-wsour', desc: 'Whisky Red Label, suco de limão taiti, xarope simples, Angostura e gelo' });
  p('csour', 'Campari Sour', 10, { foto: 'p-csour', desc: 'Campari, suco de limão taiti, xarope simples e gelo' });
  p('negroni', 'Negroni', 14, { foto: 'p-negroni', desc: 'Gin Seagers, Campari, vermute Cinzano Rosso, gelo e fatia de laranja' });

  sec('Batidas e cremosos', 'bar', 1);
  p('capeta', 'Capeta Tradicional', 10, { foto: 'p-capeta', desc: 'Vodka Slova, leite condensado, pó sabor morango, guaraná em pó, canela e gelo' });
  p('batida', 'Batida Cremosa', 10, { foto: 'p-batida', desc: 'Vodka Slova, fruta fresca, leite condensado e gelo', gr: [G('Qual fruta?', 1, 1, ['Limão', 'Maracujá', 'Morango'])] });

  sec('Drinks sem álcool', 'bar', 0);
  p('mulez', 'Moscow Mule Zero', 8, { foto: 'p-mulez', desc: 'Água com gás, suco de limão taiti, xarope artesanal de gengibre, espuma de gengibre e gelo' });
  p('azulz', 'Lagoa Azul Zero', 8, { foto: 'azul', desc: 'Xarope Dilute Curaçau Blue, suco de limão taiti, refrigerante de limão e gelo' });
  p('redl', 'Red Lemonade', 10, { foto: 'p-redl', desc: 'Xarope Dilute, suco de limão taiti, água com gás, gelo e hortelã/limão', gr: [xar] });
  p('soda', 'Soda Italiana', 10, { foto: 'p-soda', desc: 'Xarope, água com gás e gelo', gr: [G('Qual sabor?', 1, 1, ['Maçã verde', 'Morango', 'Frutas vermelhas'])] });

  sec('Porções', 'cozinha', 0);
  p('megab', 'Porção Mega Barão', 80, { foto: 'p-megab', dest: 1, desc: 'Alcatra, macaxeira, calabresa e vinagrete' });
  p('csol', 'Porção de carne de sol', 45, { foto: 'carnesol', desc: 'Acompanha batata frita, tomate e beiju', gr: [tam(['Pequena'], ['Grande', 17])] });
  p('batata', 'Batata', 13, { foto: 'batata', gr: [tam(['P (200 g)'], ['G (400 g)', 10]), G('Adicional', 0, 1, [['Cheddar e bacon', 6]])], x: { fotos: { 'Cheddar e bacon': b('batata-cheddar') } } });
  p('caldo', 'Caldo do dia', 8, { foto: 'p-caldo', desc: 'Pergunte qual é o caldo de hoje', gr: [tam(['Pequeno'], ['Grande', 6])] });
  p('pastel', 'Pastéis de carne seca e cream cheese', 12, { foto: 'p-pastel' }); p('kibe', 'Porção de kibe', 14, { foto: 'p-kibe' }); p('frango', 'Frango à passarinho', 13, { foto: 'p-frango' }); p('queijo', 'Queijo coalho com melaço', 14, { foto: 'p-queijo' });
  p('abac', 'Abacaxi temperado', 10, { foto: 'p-abac' }); p('abacalc', 'Abacaxi temperado alcoólico', 12, { foto: 'p-abacalc', alc: 1 });

  sec('Jantinha', 'cozinha', 0);
  const ac = G('Acompanhamentos (até 3)', 1, 3, ['Macaxeira', 'Batata frita', 'Vinagrete', 'Farofa', 'Beiju']), jd = { desc: 'Com até 3 acompanhamentos de sua escolha', gr: [ac] };
  p('epic', 'Espetinho de Picanha', 20, { foto: 'p-epic', ...jd }); p('ealc', 'Espetinho de Alcatra', 14, { foto: 'p-ealc', ...jd }); p('emam', 'Espetinho de Maminha', 16, { foto: 'p-emam', ...jd }); p('efra', 'Espetinho de Frango', 9, { foto: 'p-efra', ...jd });

  sec('Bebidas sem álcool', 'bar', 0);
  p('slar', 'Suco de Laranja natural', 8, { foto: 'p-slar', gr: [tam(['300 ml'], ['500 ml', 4])] }); p('sgoi', 'Suco de Goiaba', 6, { foto: 'p-sgoi', gr: [tam(['300 ml'], ['500 ml', 4])] }); p('sace', 'Suco de Acerola', 6, { foto: 'p-sace', gr: [tam(['300 ml'], ['500 ml', 4])] });
  p('coco', 'Água de coco', 7, { foto: 'p-coco', gr: [tam(['330 ml'], ['1 L', 11])] });
  p('lata', 'Refrigerante lata', 5, { foto: 'p-lata' }); p('coca', 'Coca-Cola 1 L', 10, { foto: 'p-coca' }); p('guarana', 'Guaraná 1 L', 9); p('pepsi', 'Pepsi 1 L', 9, { foto: 'p-pepsi' }); p('h2oh', 'H2OH!', 6); p('redbull', 'Red Bull', 10, { foto: 'p-redbull' }); p('agua', 'Água mineral', 3, { foto: 'p-agua' }); p('aguag', 'Água com gás', 3.5, { foto: 'p-aguag' });

  sec('Destilados', 'bar', 1);
  p('buch', "Buchanan's", 220); p('oldpar', 'Old Par', 180, { foto: 'p-oldpar' }); p('jack', "Jack Daniel's", 170, { foto: 'p-jack' }); p('red', 'Red Label', 135, { foto: 'p-red' }); p('matuta', 'Cachaça Matuta', 110); p('ball', "Ballantine's", 98, { foto: 'p-ball' }); p('bw', 'Black & White', 80, { foto: 'p-bw' }); p('campari', 'Campari 900 ml', 80, { foto: 'p-campari' });
  p('caribe', 'Caribé', 32, { gr: [tam(['600 ml'], ['900 ml', 8])] }); p('paratudo', 'Paratudo', 30);

  sec('Vinhos', 'bar', 1);
  p('vcas', 'Vinho Casillero del Diablo 750 ml', 64, { foto: 'p-vcas' }); p('vrio', 'Vinho tinto suave Rio Sol 750 ml', 55, { foto: 'p-vrio' }); p('vdel', 'Vinho Del Grano Bordô suave', 45, { foto: 'p-vdel' }); p('vper', 'Vinho Pérgola tinto suave', 35, { foto: 'p-vper' });

  if (typeof module === 'object' && module.exports) module.exports = l; else window.MARCA_CARDAPIO = l;
})();
