# Eclipse · Expedições

Prévia baseada em `jogo/primeiros-passos` (`de90e0c`). O treino usa o navegador. Para experimentar sem mexer no perfil habitual, abra o HTML em outro perfil do navegador. Nenhuma compra real é necessária.

## O que observar no jogo

- **Caça** → **Contrato da guilda**. O resgate automático vem ligado para novos personagens. Em partidas antigas, marque a opção se desejar. A cada 15 turnos, resgata um contrato pronto se houver espaço. Aguarda o fim do descanso, da luta com chefe ou da fenda.
- **Poções** → **Reposição automática**. Desligada por padrão. Experimente 2% da adena de caça. O limite é compartilhado, prioriza vida e acumula até 260 adena. Abaixo de cinco unidades, pode comprar uma por tipo ativo a cada 90 segundos de caça. O orçamento respeita a meta de aura e a reserva gradual do reset. O estoque e a opção continuam após renascer. O orçamento acumulado e o contador de gastos reiniciam.
- **Caça** → **Enquanto você estava fora**. Ao voltar após pelo menos 162 segundos sem processamento, veja até oito horas de resultados, já creditados. O saldo líquido incorpora gastos e vendas. A sugestão leva à mochila, às poções, à rota ou ao renascimento. Toque no título para recolher. Uma nova ausência longa substitui o resumo anterior.
- **Loja**. O preço de revenda aparece na confirmação. A forja da loja agora funciona sem depender de uma aura no cofre. A confirmação alerta quando o gasto usa adena reservada para a aura.
- **Renascer**. O próximo núcleo indica quantos guardiões ou abates faltam. Se não houver guardiões suficientes na rota, mostra apenas os abates.

## Comparação de seis horas por conta

Os dados são simulações do motor. O grupo de calibração usa seis contas por classe. A validação usa outras três por classe, com sementes diferentes. As mesmas sementes são repetidas entre alternativas. Cada personagem treinou, forjou e renasceu assim que possível. Não há injeção de recursos. A comparação de defesa usa o resgate programado do simulador histórico. A de poções usa o controle novo de contratos.

| Defesa na campanha | Contas | Mortes | Renascimentos | Mediana do primeiro |
|---|---:|---:|---:|---:|
| Original | 54 | 1.420 | 162 | 39,99 min |
| Proteção breve após morrer, descartada | 54 | 1.508 | 162 | 39,99 min |
| Redução adicional de 8% | 54 | 1.316 | 162 | 39,99 min |
| Redução adicional de 14% | 54 | 1.247 | 162 | 39,99 min |
| Redução adicional de 20%, escolhida | 54 | 1.223 | 162 | 39,99 min |
| Validação original | 27 | 818 | 81 | 39,12 min |
| Validação com ajuste | 27 | 633 | 81 | 39,12 min |

A partir do primeiro renascimento, Arqueira, Assassina, Berserker e Duelista recebem 20% a menos do dano restante da campanha. O efeito é multiplicativo, não acumula a cada reset e exclui fendas. A regra não muda Torre, Liga e VIP.

| Classe na validação | Mortes antes | Mortes depois |
|---|---:|---:|
| Arqueira | 225 | 183 |
| Assassina | 209 | 183 |
| Berserker | 159 | 84 |
| Duelista | 132 | 90 |

| Reposição com contratos automáticos | Mortes em 1 h | Mortes em 6 h | Mediana do primeiro reset |
|---|---:|---:|---:|
| Desligada | 64 | 537 | 39,66 min |
| 2%, sem intervalo, descartada | 2 | 128 | 38,67 min |
| 2%, uma unidade por tipo a cada 90 s | 37 | 263 | 39,60 min |

Em todos os três cenários de reposição, as 27 contas tiveram três resets cada. A configuração de 2% limita o gasto e não altera a probabilidade de drop.

## O que ainda merece atenção

A Arqueira e a Assassina ainda somaram 366 das 633 mortes na validação sem reposição. Paladino, Mago de Cura e Barda não morreram nessa amostra. Antes de aumentar ou reduzir novamente o dano, compare os locais e as causas das mortes, além do tempo de recuperação. O Vigia desta versão separa os requisitos pendentes e as últimas 12 mortes de cada conta na hora. Requisitos podem se sobrepor.

Cinco pessoas jogando 20 minutos dariam um sinal que a simulação não mede. Observe se descobrem como automatizar os contratos, entendem a reserva de adena e conseguem explicar o que querem alcançar na próxima sessão.

## Referências e limites

Consultei as descrições de [Melvor Idle](https://store.steampowered.com/app/1267910/) e [IdleOn](https://store.steampowered.com/app/1476970/) e uma amostra de 9 [avaliações do Melvor](https://steamcommunity.com/app/1267910/reviews/) e 10 [do IdleOn](https://steamcommunity.com/app/1476970/reviews/). Alguns jogadores destacam o prazer de acompanhar ganhos graduais. Outros criticam a pressão por compras. São páginas dinâmicas e comentários selecionados pela Steam. Não representam uma pesquisa de preferência de toda a comunidade. A aplicação em Eclipse foi tornar o progresso visível e oferecer automação sem VIP.

## Reprodução com Node 24

Na pasta Idle, extraia o motor antigo e compare as mesmas sementes. As variantes descartadas constam no pacote de dados como CSV.

```sh
git show de90e0c:Idle/motor.js > /tmp/eclipse-base.js
node simular_ritmo.cjs /tmp/eclipse-base.js 54 6
node simular_ritmo.cjs motor.js 54 6
SEMENTE=7240123 node simular_ritmo.cjs /tmp/eclipse-base.js 27 6
SEMENTE=7240123 node simular_ritmo.cjs motor.js 27 6
SEMENTE=7240123 REPOSICAO=0 node simular_ritmo.cjs motor.js 27 6
SEMENTE=7240123 REPOSICAO=2 node simular_ritmo.cjs motor.js 27 6
```

## Verificação da prévia

Passaram os 26 testes em Node 24.22.3 e os quatro testes de navegador de expedições, retomada, poupança e jornada. A retomada processou oito horas simuladas. O teste de terreno verificou 23.999 passos automáticos, além dos 37.247 segmentos de rotas manuais. Foram executadas duas rodadas locais do Vigia com 11 de 11 testes aprovados em ambas. Na segunda, o requisito de nível ainda estava pendente nas nove contas persistentes, e a adena faltava em três. Isso mede a situação ao fim da hora, não o tempo futuro até renascer. O Vigia agendado no GitHub continua apontando para a versão anterior.
