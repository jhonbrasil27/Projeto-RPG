# Chefes originais • primeira seleção

![Ataques](Chefes.gif)

[Arte conceitual](Conceitos.png) · [Índice técnico](indice.json)

| Chefe | Sinal | Especial | Resposta sugerida |
|---|---|---|---|
| Varkor | Ergue o pescoço e acumula fogo na mandíbula | Sopro da Caldeira | Sair da frente do dragão |
| Náuria | Abre o terceiro olho | Maré de Espinhos | Cruzar a onda depois que o primeiro gêiser baixar |
| Orryx | O núcleo do olho fica branco | Eclipse Radial | Acompanhar o espaço entre os seis feixes |

As ações são visuais. Colisões, dano e comportamento ficam para a implementação de combate. Os 207 registros anteriores permanecem independentes no bestiário.

## Alterações

Cada pasta contém duas folhas PNG transparentes de 6 colunas e 4 linhas. Leia da esquerda para a direita a 12 fps. Cada célula mede 192 × 192 pixels. Repita a espera. O especial tem preparação, emissão nos quadros 10 a 19 (contagem iniciada em zero) e recuperação.

Para substituir uma arte, mantenha as dimensões e os nomes indicados em indice.json ou atualize a entrada correspondente. Para alterar os desenhos por código, edite a função sprite em gerar.py e execute python gerar.py nesta pasta com Python 3, Pillow e a fonte DejaVu Sans. A execução regrava as seis folhas, o índice e a prévia. Preserve edições manuais antes de regenerar.
