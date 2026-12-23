# Olho real da capa (ramo Sobrancelhas e cílios)
Filmagem do Pexels (vídeo 5944680, "Woman opening her eyes"), licença Pexels: uso comercial e edição liberados, sem crédito obrigatório; não pode sugerir que a pessoa recomenda o serviço, por isso a capa mostra "Imagem ilustrativa". O vídeo original não fica no repositório.
1. `ffmpeg -i VIDEO -vf "crop=2300:2160:0:0" -frames:v 75 f/%03d.png`
2. `est.py` estabiliza pela testa e sobrancelha. 3. `monta.py` corrige a cor, faz o "antes" (sobrancelha falhada e cílios curtos) e grava `unhas/olho/*.webp`.
Para usar vídeo de uma cliente de verdade (com autorização por escrito): trocar os contornos `SOB`, `CIL`, `LX/LY` e `lado` em `monta.py` e as medidas no topo de `unhas/js/olho.js`.
