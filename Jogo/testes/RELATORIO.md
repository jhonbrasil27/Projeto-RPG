# Teste local de campanha

**10.000 campanhas** executadas com o mesmo motor de combate do jogo. Foram observadas 0 falhas de execução ou de invariantes e 0 partidas no limite de 500 segundos simulados.

## Resultados por grupo

| Grupo | Partidas | Vitórias | Derrotas | Vitória (%) | Duração mediana (s) | P95 (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Paladino | 3.334 | 2.735 | 599 | 82,03 | 96,93 | 138,07 |
| Arqueira | 3.333 | 2.416 | 917 | 72,49 | 83,5 | 125,63 |
| Feiticeira | 3.333 | 2.593 | 740 | 77,8 | 84,27 | 122,53 |
| Iniciante | 3.334 | 1.196 | 2.138 | 35,87 | 76,37 | 105,73 |
| Tático | 3.333 | 3.215 | 118 | 96,46 | 95,5 | 131,9 |
| Veterano | 3.333 | 3.333 | 0 | 100 | 99,23 | 135,9 |
| Jornada | 5.004 | 4.532 | 472 | 90,57 | 83,97 | 104,37 |
| Cataclismo | 4.996 | 3.212 | 1.784 | 64,29 | 106,47 | 136,1 |
| Geral | 10.000 | 7.744 | 2.256 | 77,44 | 89,37 | 130,47 |

Os recortes por classe, perfil e dificuldade usam as mesmas partidas. As durações incluem vitórias, derrotas e campanhas interrompidas. O P95 é o tempo de jogo em que 95% das sessões terminaram.

## Encontros

| Chefe | Chegaram ao chefe | Venceram o chefe | Vitórias no encontro (%) |
| --- | ---: | ---: | ---: |
| Náuria | 9.956 | 8.920 | 89,59 |
| Varkor | 8.868 | 8.167 | 92,1 |
| Orryx | 8.166 | 7.744 | 94,83 |

Os percentuais consideram apenas as campanhas que alcançaram cada encontro. Os bots que chegam ao terceiro chefe já venceram os dois anteriores.

## Método e limites

Cada agente recebeu uma campanha isolada em memória. O Node.js avançou as sessões ativas em rodízio, com 30 passos por segundo virtual. As escolhas de aprimoramentos foram aleatórias. O perfil iniciante demora de 13 a 15 passos para reagir, o tático de 7 a 9 e o veterano de 4 a 6. Os agentes variam o uso de poções, esquivas, habilidades, distância de ataque e atenção aos avisos de dano.

A cada passo, o simulador verifica limites de posição, vida, recursos, evolução da campanha e valores numéricos dos inimigos e ataques. Também detecta exceções, ciclos de escolha e excesso de tempo.

O simulador desliga a emissão de efeitos visuais e repete 18 sessões com esses eventos ligados. Foram observadas 0 divergências de resultado, duração, recursos, estatísticas ou estado final do herói. A medição de tempo cobre somente as campanhas iniciais.

O teste mede as decisões e a lógica da campanha em um processo local. Não estima quantas pessoas podem se conectar a um servidor nem mede renderização, áudio, rede ou comportamento de jogadores humanos.

## Reprodução

Na pasta Jogo, com Node.js v24.22.3, execute `node testes/bots.cjs --total 10000 --seed 7391231`. Para repetir somente uma partida, use `node testes/bots.cjs --bot 1 --seed 7391231`.

A execução realizou 26.627.997 passos em 47,52 s de relógio, com pico de memória do processo de 383,04 MiB. O tempo de execução e o pico de memória dependem da máquina.

Consulte os [resultados individuais](partidas.csv) e o [resumo com identificadores do código](resultado.json).
