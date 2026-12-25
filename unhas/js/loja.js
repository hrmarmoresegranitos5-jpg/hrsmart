// O que da configuração do estúdio pode aparecer na página pública (taxas, textos e dados internos nunca vão)
export const publica = l => ({
  nome: l.nome || '', ramo: l.ramo || 'unhas', sub: l.sub || '', cidade: l.cidade || '', endereco: l.enderecoDepois ? '' : l.endereco || '', enderecoDepois: !!l.enderecoDepois, whatsapp: l.whatsapp || '', instagram: l.instagram || '', logo: l.logo || '', cor: l.cor || '', amb: l.amb || '', letra: l.letra || '', frase: l.frase || '', capaOlho: !!l.capaOlho, fundo: l.fundo || 'vidro', transp: +l.transp || 50, natal: l.natal === true, ...(typeof l.ouro === 'boolean' ? { ouro: l.ouro } : {}),
  ...(l.antes != null ? { antes: l.antes } : {}), ...(l.depois != null ? { depois: l.depois } : {}),
  horarios: l.horarios, avulsos: l.avulsos || [], politica: l.politica || '', arte: l.arte || {}, online: { ...l.online, ...(l.modulos?.sinal ? {} : { sinal: 'nao' }) },
  ideias: l.ideias !== false, ideiasFora: l.ideiasFora || [],
  modulos: { arte: !!l.modulos?.arte, ficha: !!l.modulos?.ficha },
});
