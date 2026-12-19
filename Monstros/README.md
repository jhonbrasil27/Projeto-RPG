# Bestiário • C4

![Movimento das 20 famílias](Bestiario.gif)

[Mapas e áreas](Mapas.md) · [Catálogo em CSV](Catalogo.csv) · [Dados para o jogo](indice.json) · [Galeria para abrir localmente](Galeria.html)

## Cobertura

Pesquisei o [índice de NPCs da C4](https://lineage2wiki.org/c4/monster/) e as [200 localidades](https://lineage2wiki.org/c4/location/) da Lineage2Wiki. A seleção inclui todos os 1.563 registros warrior, 207 boss e 9 zzoldagu. São 1.431 nomes distintos, com variantes, guardas e alguns objetos de missão. Os 56 registros treasure aparecem apenas nos dados. Outros tipos de NPC ficaram fora. O índice da comunidade pode divergir de um servidor ou conter entidades inativas.

As áreas vêm das listas de NPCs de cada página. Seis IDs de combate não aparecem nelas. Há inconsistências, por exemplo a fonte associa o ID 12899 a The Pa'agrio Temple. Confira as posições antes de implementar os encontros. Os níveis indicados são os do índice, sem recomendação de dificuldade.

## Movimento

As folhas usam 20 famílias de pixel art original, com paletas alternativas e coroa para os chefes. A associação automática por nome e raça é uma proposta visual provisória. Modelos e cores podem se repetir. Os nomes da C4 são referências de pesquisa.

Abra Galeria.html no navegador para pesquisar os registros de combate e baixar PNGs. Em indice.json, locais contém ID, nome, mínimo, máximo e link. O campo modelo aponta para a família pelo resto da divisão por 20. Valores de 20 a 39 indicam chefes. O caminho é Movimento/FF/ID.png, com FF de 00 a 19. Cada folha tem 512 × 256 px, quatro linhas (baixo, esquerda, direita, cima) e oito quadros de 64 × 64 px por linha a 10 fps.
