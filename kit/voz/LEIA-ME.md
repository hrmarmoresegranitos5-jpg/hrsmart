# Voz própria da HR Smart (kit/voz)
Fala em português do Brasil dentro do aparelho: grátis, sem limite, sem internet depois da primeira vez, sem mandar texto para ninguém. Decisão do Hangel em 28/12/2026: nada da voz robótica do Google. Ele prefere a voz natural (Gemini, Charon): esta é a reserva, quando o limite grátis acaba ou falta internet.

- **Usar**: `falarPropria(texto, { ritmo, fim, nivel, efeito })`, `prepararVoz()` e `aoBaixarVoz(f)` em `sexta/js/voz.js`. O `lido()` transforma "R$ 60,00", "22/12" e "9h" no jeito que se fala.
- **Peso**: cerca de 25 MB, uma vez, no cache `hr-voz-1` (não sai quando o sistema atualiza). Trocou `faber.onnx`? Suba o número do cache em `trabalhador.js`.
- **De onde veio**: voz `pt_BR-faber-medium` int8 (Piper, CC0), `espeak.*` é o piper-phonemize com espeak-ng (GPL-3, código em github.com/rhasspy/espeak-ng e github.com/wide-video/piper-phonemize) só com os dados de português e inglês, `ort*` é o onnxruntime-web (MIT).
- **Teste**: `testes/sexta-som.py`.
