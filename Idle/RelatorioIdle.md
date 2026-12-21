# Eclipse Idle · Relatório da versão privada

## A composição passa a ser decisiva no Inferno +

Os 400 primeiros andares admitem qualquer combinação de duas a cinco classes. Os 300 últimos exigem de três a cinco jogadores. No Inferno + e ++, a linha de frente pode ser Paladino ou Berserker. A cura pode vir de um Mago de Cura ou de uma Barda. Um terceiro integrante assume o ataque. No Inferno +++ e no chefe diário, leve Paladino, Mago de Cura e um atacante. Todos precisam do nível 100. Cada membro também precisa ter 30 renascimentos para o chefe diário.

O tanque intercepta os pulsos, o curador desfaz maldições e o ataque quebra armaduras. Cada personagem mantém a autocura. A partir do 11º turno de uma onda avançada, os monstros causam cada vez mais dano. Quando muda a formação exigida, a sala espera o grupo se reorganizar. A classe da sala pode ser trocada antes da luta.

## Dez mil combates de grupo

Cada célula indica vitórias por tentativas e o percentual de sucesso. Os números no cabeçalho são a força de cada integrante. Os 8 mil testes de torre e os 2 mil testes de chefe usaram formações válidas, andares e estoques de poções sorteados. Os resultados representam combates isolados. Uma subida contínua pode ser mais difícil, pois o grupo consome suas poções ao longo da série.

| Modo | Força 80–107 | Força 180–207 | Força 275–302 |
|---|---:|---:|---:|
| Fácil | 386/386 (100,0%) | 366/366 (100,0%) | 381/381 (100,0%) |
| Normal | 386/391 (98,7%) | 356/356 (100,0%) | 380/380 (100,0%) |
| Difícil | 284/367 (77,4%) | 327/327 (100,0%) | 396/396 (100,0%) |
| Inferno | 214/408 (52,5%) | 347/351 (98,9%) | 391/391 (100,0%) |
| Inferno + | 82/400 (20,5%) | 367/386 (95,1%) | 394/394 (100,0%) |
| Inferno ++ | 10/367 (2,7%) | 289/407 (71,0%) | 359/359 (100,0%) |
| Inferno +++ | 0/406 (0,0%) | 70/409 (17,1%) | 346/372 (93,0%) |
| Chefe | 0/675 (0,0%) | 0/671 (0,0%) | 385/654 (58,9%) |

O chefe é a maior barreira. Só grupos da faixa mais alta venceram na amostra. A força sugerida de 290 serve como orientação. Para uma primeira rodada com pessoas, eu observaria o tempo até obter uma equipe bem equipada e quantas tentativas de chefe terminam em derrota mesmo com essa força.

## Outros testes

- O teste de progressão validou individualmente os 700 andares com força 305 e as formações de cada faixa.
- As nove classes completaram nove ciclos de campanha por classe, totalizando 81 renascimentos simulados.
- Em 6.561 duelos controlados, a maior força venceu. A postura decidiu os confrontos de força igual. Postura e força idênticas deram empate.
- Em dois navegadores isolados, contas simuladas entraram na mesma sala e fizeram um duelo assíncrono. Os testes de servidor também verificaram o bloqueio com 29 renascimentos, a troca de classe, os prêmios com cofre cheio e a proteção contra prêmios repetidos.

## Limites do teste

O site continua privado. O treino com bots tem progresso separado e não entrega prêmios online. A subida automática avança enquanto alguém acompanha a sala. A liga e as salas usam o servidor, mas o nível e as poções ainda vêm da campanha local. O servidor registra os renascimentos usando os requisitos informados e o histórico de caçadas. Antes de abrir uma competição com valor financeiro, a campanha precisa ser validada integralmente pelo servidor. RMT é apenas reserva de itens e preços, sem transferência ou pagamento.

Os dados vêm de testes automatizados. Não representam opiniões de jogadores nem um teste com 10 mil usuários simultâneos. Os cenários podem ser reproduzidos com os scripts teste_idle.cjs, teste_salas.cjs, teste_resets.cjs, teste_idle.py e teste_pt.py.
