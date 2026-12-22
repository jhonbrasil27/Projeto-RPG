# Eclipse · Defesa e economia da campanha

## Decisão

Manter o ritmo do remake, aplicar a redução de dano a quatro classes na campanha e oferecer uma opção de poupança para a loja. Mantive preços, XP, requisitos do renascimento, fendas, combates de grupo e PvP. Nenhuma classe perdeu poder. A Feiticeira continua sendo a mais rápida no cenário padrão.

## Teste das classes

A referência foi o commit 1ecb58b da branch jogo/remake-regioes. Usei 54 contas por cenário, seis por classe, em cinco execuções de duas horas simuladas. São 270 sessões, com repetição das mesmas sementes entre versões. Os bots usam distribuição iniciante, forja automática, contratos, treino e reset assim que elegíveis.

| Classe | Redução adicional sobre o dano restante | Mortes antes → depois | Mortes com compras antes → depois |
|---|---:|---:|---:|
| Assassina | 20% | 28 → 17 | 20 → 11,5 |
| Arqueira | 14% | 24 → 18 | 16,5 → 11 |
| Berserker | 16% | 20 → 15 | 12,5 → 8 |
| Duelista | 14% | 17 → 12 | 11,5 → 6 |
| Feiticeira | 0% | 2 → 2 | 1 → 1 |
| Paladino, Mago de Cura, Necromante e Barda | 0% | 0 → 0 | 0 → 0 |

Cada valor representa a mediana de mortes por conta em duas horas. As cinco classes sem ajustes mantiveram todos os indicadores registrados nas comparações pareadas. Os dois perfis usam sementes distintas. Compare antes e depois dentro de cada coluna.

Na simulação padrão, as mortes somadas caíram de 554 para 398, uma queda de 28,2%. A mediana até o primeiro reset passou de 40,33 para 39,99 minutos. Todas as 54 contas renasceram uma vez. A Assassina ainda exige atenção. Recomendo testar com pessoas o período após o primeiro reset e registrar tempo sem progresso e abandono por classe.

## Para onde vai a adena

No cenário padrão atualizado, as 54 contas ganharam 14.872.678 adena em duas horas. A caça gerou 12.013.818, os contratos 1.515.600 e as vendas 1.343.260. A forja absorveu 9.774.591 (65,7%) e os resets consumiram 1.728.000. O saldo conjunto final foi de 3.370.087. Em cada conta o simulador verifica se as entradas menos as saídas coincidem com o saldo.

Em Mercado da guilda → Loja, **Poupar** exclui do orçamento da forja automática até 20% da adena recebida em caça, limitado ao preço da aura escolhida. A reserva progressiva para renascer tem prioridade. Os fundos continuam na carteira. A escolha sobrevive ao reset, pode ser cancelada e termina com a compra. Trocar de meta reinicia a contagem. Gastos manuais continuam permitidos.

| Perfil com compras | Sem meta | Com meta |
|---|---:|---:|
| Compraram a aura na primeira hora | 54/54 | 54/54 |
| Mediana até o primeiro reset | 39,65 min | 41,89 min |
| Saldo mediano em duas horas | 64.049,5 | 59.913 |
| Contas com dois resets | 1 | 1 |

O perfil com compras repõe poções e compra uma aura de 8.000 adena quando sobra dinheiro além do custo integral do reset. A meta é opcional. Neste recorte ela atrasou um pouco o primeiro reset sem aumentar o número de compradores. Ainda faltam dados de jogadores para decidir se os preços das auras caras precisam mudar.

## VIP e PvP

O VIP mantém +20% de XP e +5 pontos percentuais no drop casual. A correção foi no simulador, que esperava vantagem indevida no equipamento permanente. Em 100.000 aberturas por grupo, cada grupo recebeu 201 itens da raridade máxima. A sequência de raridades e espaços coincidiu integralmente. Em 243.000 duelos com equipamentos equivalentes e posturas distribuídas, cada classe registrou 9.000 vitórias, 9.000 empates e 9.000 derrotas como primeiro combatente. O resultado não cobre todas as combinações de equipamento.

## Reprodução em Idle com Node 24

```sh
git show 1ecb58b:Idle/motor.js > /tmp/eclipse-base.js
node simular_balanco.cjs /tmp/eclipse-base.js 54 12543
node simular_balanco.cjs motor.js 54 12543
node simular_balanco.cjs /tmp/eclipse-base.js 54 725041 compras
node simular_balanco.cjs motor.js 54 725041 compras
node simular_balanco.cjs motor.js 54 725041 meta
node simular_economia.cjs
node teste_balanco.cjs
python teste_poupanca.py
```
