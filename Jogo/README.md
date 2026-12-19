# Eclipse • Os Três Selos

![Início](Capa.png)

Baixe [Eclipse.html](Eclipse.html) e abra no navegador. O progresso da campanha solo fica no navegador e pode variar conforme o endereço ou o arquivo. Use WASD ou setas, segure Espaço para atacar, Q para especial, Shift para esquiva, E para poção e Esc para pausar. No celular use a tela horizontal.

A campanha usa três classes, quinze variantes de criaturas, três arenas e três chefes. Alterne entre Jornada e Cataclismo ao escolher a classe.

## Desenvolvimento
Edite engine.js para regras, render.js para desenho, game.js para controles e menus, audio.js para música. Execute python empacotar.py nesta pasta com Python 3 e Node.js para gerar a versão portátil. A versão modular abre por index.html com a raiz do repositório servida localmente.

## Verificação
- node --test testes/regras.cjs verifica 13 regras.
- node testes/bots.cjs executa o [laboratório de 10 mil campanhas](testes/RELATORIO.md).
- python testes/navegador.py usa Playwright e Chromium com a variável CHROME indicando o executável. Passaram teclado, toque emulado, retomada, derrota, nova tentativa e vitória com cada classe.
