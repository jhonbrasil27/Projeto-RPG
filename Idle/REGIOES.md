# Eclipse · Atlas e ritmo da campanha

A Costa de Nácar mantém o piloto do commit 9c59b04. As outras 23 regiões ganharam novos desenhos e máscaras de colisão. As fases de 1 a 16 usam o primeiro conjunto. Cada renascimento libera mais uma fase. Da fase 17 em diante, há oito ambientes que se repetem com progressão. As torres de grupo reutilizam esses cenários.

Ao abrir um save antigo pela primeira vez, o jogo reposiciona a patrulha em terreno válido. O destino manual anterior é descartado. Não é necessário apagar a conta.

## Progressão

- Até o nível 15, o custo de XP é o mesmo. A partir do 16, sobe gradualmente com o nível e os renascimentos.
- A cada bloco de quatro fases, aumenta a resistência dos inimigos. Os guardiões têm reforço adicional. Derrotas repetidas reduzem o reforço na fase atual. A assistência ao iniciante também protege mais após mortes consecutivas.
- A partir do primeiro renascimento, concluir a rota concede 15 pontos percentuais de bônus de XP por renascimento, até 100%, somente na última fase da campanha concluída. Voltar a uma fase anterior remove o bônus. O jogador ainda pode renascer antecipadamente.
- Os requisitos de nível, adena e materiais não mudaram. O VIP segue com 20% de XP e 5 pontos percentuais de drop casual. Os permanentes ficam fora do bônus.

## Comparação de duas horas

54 contas novas por versão, seis por classe, com as mesmas sementes. Cada conta percorreu 8.000 turnos de 900 ms. Usamos o motor de campanha com forja e atributos automáticos, treino e contratos a cada 15 turnos livres, renascendo assim que possível. Sem injetar progresso. A simulação não inclui PvP, VIP nem a economia do servidor.

| Tempo de caça | Versão anterior | Remake |
|---|---|---|
| 30 min | 54 com 1 reset | 54 sem reset |
| 60 min | 50 com 2 e 4 com 1 | 54 com 1 |
| 90 min | 53 com 2 e 1 com 3 | 54 com 1 |
| 120 min | 41 com 3 e 13 com 2 | 54 com 1 |

A mediana até o primeiro reset passou de 22,0 para 40,3 min. As mortes acumuladas nas 54 contas passaram de 410 para 554. A duração observada depende da estratégia. Esta amostra não estabelece um limite de velocidade para todas as contas.

| Classe | Primeiro reset antes (min) | Agora (min) | Mortes antes | Agora |
|---|---:|---:|---:|---:|
| Paladino | 22,9 | 43,5 | 0 | 0,0 |
| Arqueira | 21,2 | 40,1 | 18 | 24,0 |
| Feiticeira | 18,3 | 32,9 | 4,5 | 2,0 |
| Duelista | 22,6 | 44,0 | 11 | 17,0 |
| Mago de Cura | 19,9 | 37,7 | 0 | 0,0 |
| Assassina | 23,0 | 43,6 | 20,5 | 28,0 |
| Necromante | 21,2 | 38,2 | 0 | 0,0 |
| Berserker | 22,8 | 43,4 | 14 | 20,0 |
| Barda | 22,2 | 38,0 | 0 | 0,0 |

Valores medianos por classe. A Feiticeira foi a mais rápida. A Assassina precisa de atenção em testes humanos, pois muitas mortes podem interromper o fluxo de caça.

## Teste prolongado

Em teste separado, as nove classes venceram todas as fases disponíveis e renasceram nove vezes cada. A estratégia distribuiu atributos por igual e esperou a conclusão da rota. A mediana para cumprir os requisitos só do oitavo renascimento foi de 526 minutos e do nono, 552 minutos. O aumento do custo não garante que cada ciclo dure mais que o anterior. A janela dos testes de campanha foi ampliada em 5.000 turnos por renascimento para acompanhar a curva mais lenta. As verificações de vitória e elegibilidade continuam obrigatórias.

O trecho de teste que exercita 100 resets com valores preenchidos manualmente verifica preços e requisitos. Não mede tempo de caça. A campanha ainda roda no cliente, por isso a simulação não comprova que a classificação online esteja protegida contra alteração de saves.

## Reprodução a partir da pasta Idle (Node 24)

```sh
git show 9c59b04:Idle/motor.js > /tmp/eclipse-antes.js
node simular_ritmo.cjs /tmp/eclipse-antes.js 54 2 > antes.csv
node simular_ritmo.cjs motor.js 54 2 > depois.csv
node teste_ritmo.cjs
node teste_terreno.cjs
node teste_infinito.cjs
node teste_resets.cjs
python atlas.py Atlas-Eclipse.html
```
