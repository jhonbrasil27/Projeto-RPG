# Eclipse Idle • Vigília das Cinzas

## Primeiro teste privado

Em [Eclipse Idle](https://eclipse-idle-liga.nearbyflour8.chatgpt.site/), clique em **Entrar com ChatGPT**. No primeiro acesso, escolha um nome e uma das nove classes. A conta do jogo e o cofre são criados juntos. O site não pede senha. A campanha fica no navegador e considera até oito horas de ausência. Use o mesmo navegador e dispositivo para retornar ao mesmo ponto. O arquivo `Idle.html` oferece treino com perfil e cofre locais.

Na transição para o teste 01, o servidor apaga os registros de grupos, ranking e cofres do protótipo uma única vez, na transação que registra a temporada. A tela de entrada descarta as antigas chaves locais do jogo. Os novos dados usam um identificador exclusivo de personagem. O servidor rejeita abas antigas nas rotas de conta.

**Bestiário** mostra 48 criaturas regionais e sete elites. As elites aparecem em patrulhas, têm 36% mais vida e concedem o dobro de adena base. O abate conta para a terceira família de aliados daquela região. O registro de espécies sobrevive ao renascimento.

Clique no terreno ou no minimapa, ou use WASD e as setas. O caminho pontilhado indica os desvios. Se o destino estiver bloqueado, o herói busca um ponto acessível próximo. Um losango dourado indica o baú com duas poções de vida e duas de mana por região e ciclo, até a capacidade do estoque. A cada renascimento você volta ao nível 1, no mapa 1, com mais 5% de ataque base.

**Verificação local** requer Node 24, Python com Pillow, Playwright e Chromium. Rode `python montar.py`, `node teste_perfil.cjs`, `node teste_terreno.cjs` e `python -B teste_inicio.py`. O teste de criação usa SQLite em memória com identidades fictícias. O teste de terreno também confere a coleta única dos baús e os bloqueios da patrulha automática.

## Vigília das Cinzas

Em **Grupo** a partir do nível 100, crie uma sala e compartilhe o código com até quatro pessoas que já têm acesso ao site. Cada participante precisa usar sua própria conta. É preciso ter ao menos um Mago de Cura e uma classe de combate. O líder inicia a caçada. Salas de espera expiram em 15 minutos. O combate e os resultados ficam disponíveis por 10 minutos a partir da largada. Fechar a janela não abandona a partida online. Volte em Grupo para reconectar. O botão Sair do grupo libera a vaga na espera. Durante a luta, abandonar retira o personagem sem substituição.

São 16, 22 e 30 monstros. A cada quinto turno, o capitão emite um pulso. A barreira cobre dois turnos. Revezem a defesa para não desperdiçar mana. O curandeiro recupera o aliado mais ferido e aplica uma cura menor ao grupo. A técnica de cura coletiva restaura 31% de vida. Outras classes recebem ataque em área. As técnicas manuais gastam 30 MP e têm quatro turnos de recarga. Todas as classes usam atributos de combate padronizados por função. Uma vitória online dá 5.000 adena na campanha local. O treino de hordas usa o mesmo simulador e não consome estoque nem dá recompensas.

O servidor autentica as contas, controla o código, as vagas e os turnos da sala e resolve dano, cura, vitória e derrota. A campanha atual ainda é local. O nível e a disponibilidade de poções são informados pelo cliente. O servidor recusa níveis declarados abaixo de 100 e limita as poções por tipo. Isso não protege contra alteração de um save local. Antes de uma competição com prêmio real, leve a progressão e a economia ao servidor.

## Campanha solo

Use **Rotas** para escolher Fácil, Normal, Difícil ou Inferno. As dificuldades afetam a resistência, o dano e a quantidade de inimigos, a experiência e a adena. Alterar o modo recupera a vida dos monstros na tela. A troca é bloqueada durante chefes, avisos de emboscada, Fendas e recuperação. O Mago de Cura usa Luz peregrina em área a cada quatro turnos contra monstros comuns. Há quatro distâncias de câmera nos botões de zoom.

Em **Poções**, cada unidade de vida custa 16 adena e recupera 36%. Cada unidade de mana custa 10 adena e recupera 52%. Escolha o percentual de uso automático na campanha ou desligue cada tipo. Compras são manuais. Técnicas de classe gastam 18 MP e habilidades ativas equipadas gastam 8 MP. Sem mana, os golpes normais continuam. A regeneração é de 2 MP por turno. Na sala, cada jogador leva até três unidades de cada tipo ativado. Os limites da sala são 45% de vida e 30% de mana.

## Verificação desta versão

- `node teste_salas.cjs` testa as regras, as identidades simuladas, a lotação, o prazo de validade e a concorrência usando SQLite em memória.
- `python -B teste_pt.py` abre duas sessões isoladas no Chromium em loopback. A simulação usa o mesmo código de sala do servidor, com autenticação e banco de teste. Não altera a audiência nem a base publicada.
- `python -B teste_cacada.py` testa poções, adena, câmera, dificuldade, reinício e bloqueio da sala pelo nível.
- `node simular_nivel.cjs > Nivel100.csv` roda 108 campanhas com status de iniciante, forja, compras de poções, contratos, treino, Fúria e bloqueio. O tempo é de jogo simulado.
- `node simular_hordas.cjs > Hordas.csv` executa 10.000 lutas, 625 por combinação de comportamento e tamanho da equipe. Os resultados medem as estratégias programadas. Não houve pesquisa com pessoas.

## Exploração e barra superior

A tela inicial tem apenas o campo, a barra de atalhos e os controles de combate. Abra uma opção pelo topo e feche com o mesmo botão, ×, Esc ou um clique fora da janela. O retrato contém a troca de classe e a forja. O Menu reúne todos os atalhos, inclusive no celular. A caça continua sob os painéis simples. Os diálogos de configuração pausam o combate.

As 16 regiões iniciais e os oito cenários de renascimento têm terreno próprio com uma área navegável de 3.600 × 2.300 unidades. O herói patrulha automaticamente. Clique no campo ou no minimapa ou use WASD e setas para dar um destino temporário. A viagem para durante chefes, Fendas, postura defensiva, derrotas, acampamento e pausa. O movimento estratégico pela região é separado da esquiva tática. A navegação contorna as áreas bloqueadas em cada mapa.

A cada 10 abates comuns em movimento, uma caçada de exploração entra na fila. A chance por caçada é independente, de 1 em 100.000, sem VIP nem garantia. O cofre sorteia no servidor, limita os lotes pelo relógio e pela sequência da conta e retém os vestígios pendentes até a coleta automática. A campanha e sua contagem de abates ainda são locais. Antes de abrir vendas públicas, valide os combates no servidor. A reserva RMT é privada e não efetua transferências nem cobranças. Reservar todas as cópias suspende o efeito da conta na campanha. Não há efeito no PvP nem na Liga.

Use `python montar.py` para reconstruir, `node teste_trilha.cjs` para validar a regra e `python -B teste_mundo.py` para percorrer o fluxo local de descoberta e reserva. O teste de navegador utiliza Playwright e Chromium, abre um servidor HTTP de loopback temporário e não grava no site.

## Novidades da temporada

Escolha **Normal**, **Buscar peça**, **Emboscada** ou **Preparar chefe** acima da arena. Buscar peça direciona o equipamento comum para o espaço escolhido em 60% das tentativas elegíveis. O sorteio restante segue a tabela do monstro. Emboscada aumenta o risco e a chance de troféu. Preparar chefe custa cinco abates após os requisitos e recupera toda a vida, com proteção para o primeiro impacto.

No PvP, Recrutas vão até 10 pontos de poder, Veteranos de 11 a 15 e Mestres de 16 a 20. A divisão semanal só sobe. Ao subir, a pontuação da nova divisão começa em zero e permanece o limite diário de três ataques. A cada terceira rodada o duelo aplica a técnica da classe. Prece recupera vida e Punhal oculto varia o dano. A postura também influencia a luta. A Liga continua com suas próprias regras.

| Classe | Especializações | Papel |
| --- | --- | --- |
| Paladino | Sentinela ou Inquisidor | Escudo e reflexo, +25% de dano direto a guardiões |
| Arqueira | Franco-atiradora ou Patrulheira | Crítico e ricochete |
| Feiticeira | Tempestade ou Glacial | Dano em área e controle |
| Duelista | Dança de aço ou Desafio | Lâminas duplas e golpes contra chefes |
| Mago de Cura | Santuário ou Exorcismo | Cura o grupo a cada três rodadas e ganha +28% de dano direto contra guardiões |
| Assassina | Execução velada ou Cortina de fumaça | Finalização ou esquiva |
| Necromante | Pacto espectral ou Sino dos mortos | Dreno e vulnerabilidade |
| Berserker | Carnificina ou Pele de ferro | Alto dano com poucos PV ou proteção |
| Barda | Canção de ninar ou Hino da guerra | Controle, cura em grupo e bônus de dano em grupo |

## Liga do Eclipse e caça de risco

[Versão com liga](https://eclipse-idle-liga.nearbyflour8.chatgpt.site) · [Equilíbrio das nove classes](Equilibrio.html) · [Relatório do arsenal](FeedbackArsenal.html) · [Rodada anterior](Feedback.html)

**Campanha.** A partir da segunda região, ou já na primeira com risco ativo, bloqueie a emboscada durante o aviso. O histórico explica as últimas 12 mortes. A caça comum recupera 10 PV por abate antes dos bônus. O botão **Forjar e voltar** no acampamento paga uma melhoria, ativa forja e avanço automáticos e protege por 75 turnos.

Complete os abates e junte os troféus daquele mapa para liberar o guardião. São 2 a 9 peças no primeiro ciclo, mais uma a cada dois renascimentos até três extras. A chance por abate é de 7%, com garantia após 18 abates válidos. Na caça de risco ela sobe a 14%, com dano recebido 40% maior e emboscadas mais fortes. As peças ficam no mapa após a morte e o recuo, e reiniciam com o renascimento.

**Ranqueada.** O botão Liga abre um desafio assíncrono separado. A campanha permanece local no navegador e pausa enquanto o painel está aberto. O HTML avulso oferece treino local e um link para competir. No site, a identidade vem do login da plataforma. O ranking usa o nome escolhido para o personagem. O servidor calcula os resultados, rejeita alterações de pontuação pelo cliente e grava as partidas em D1. Não há pagamentos nem transferência entre contas.

Faça até três entradas por dia UTC, com 12 encontros, três chefes e duas poções. Somente os equipamentos permanentes contam. O servidor guarda o poder de cada peça na entrada e o mantém até o fim da tentativa. A semana encerra na segunda às 00h UTC. O melhor placar finalizado vale e os empates favorecem quem marcou primeiro. Com 1.200 pontos, a conta recebe uma aura permanente na arena. Os três primeiros ganham títulos durante a semana seguinte.

**Como reproduzir.** Gere o arquivo local com `python montar.py`. Para empacotar o servidor, use `python build_liga.py <pasta-do-site>` com Pillow e o manifesto de hospedagem configurado para o banco DB. O Worker depende da autenticação confiável do Sites. Não exponha a implementação diretamente aceitando cabeçalhos de identidade do cliente.

- `node teste_trofeus.cjs` e `python teste_liga.py` verificam bloqueios e controles do HTML.
- `node teste_liga.cjs` verifica partidas, quatro identidades simuladas, pontuação, limites e prêmios em SQLite local com Node 24.
- `node teste_rotas.cjs` verifica 1.000 semanas por classe.
- `node perfis_liga.cjs 10000 1800 > CampanhaPermanentes.csv` e `node simular_liga.cjs 10000 > LigaBots.csv` reproduzem a rodada final. Use `python relatorio_liga.py` para reproduzir o relatório da rodada anterior. BaseCampanha.csv registra a referência de 720 sessões antes dos troféus e RecuperacaoAntes.csv registra 10 mil sessões com o primeiro resgate manual. Nenhum dos testes envia placares para a liga ao vivo.

## Arsenal permanente, VIP e PvP

Em **Permanentes**, cada conta recebe arma, roupa, anel, colar e capa do Viajante. A arma e a roupa mudam de aparência e nome conforme a classe. Cada peça inicial tem 2 de poder e pode ser reservada, sem opção de reciclagem. A campanha usa os bônus de ataque, vida, crítico, defesa e dano contra chefes junto com os equipamentos de caça. O conjunto fica salvo fora da mochila e sobrevive ao renascimento.

- Abra o baú inicial e receba outro a cada 15 minutos, até seis acumulados. O espaço selecionado tem 60% de chance. As chances básicas são 81,5% incomum, 16% raro, 2,3% épico e 0,2% lendário. Há garantia de raro ou superior na 12ª abertura sem raro e de épico ou superior na 80ª sem épico. Sem garantia de lendário.
- Cada baú dá uma peça e dois cristais. A conta começa com oito cristais. As melhorias de +1 até +5 custam 3, 6, 12, 24 e 48 cristais, sem falha. Reciclar uma peça de expedição destrói a peça e devolve cristais. Também há oito cristais por marco semanal de 400, 1.100 e 1.800 pontos na liga. Resgate antes da virada semanal.
- A Liga e o PvP usam o poder dividido por três e arredondado para cima, limitado a quatro por peça. Em **PvP**, registre classe e postura de defesa para entrar no placar semanal. A defesa usa a configuração atual das peças ao receber um desafio. São até três ataques por dia UTC, no máximo um por rival. O resultado por ataque vale três pontos por vitória, um por empate e zero por derrota. Se houver queda simultânea o excesso de dano desempata. Treinar não gera pontuação.
- **Reservas RMT** mantém um preço pretendido privado em centavos. Para criar, guarde uma peça, inclusive do conjunto inicial, e informe o preço entre R$ 0,01 e R$ 999.999,99. É possível editar ou cancelar a reserva. Enquanto reservada, a peça não pode ser equipada, reciclada ou melhorada. Não há catálogo público, compra, venda, transferência nem saque. Os rascunhos antigos das auras ficam no Trade local.
- As reservas também incluem cristais e aura prismática no cofre online. Na campanha local, podem incluir cartas, relíquias, aliados, especializações com essência e talentos, melhorias e estoque da guilda, auras, adena, chaves e pó. Os lotes ficam indisponíveis até cancelar. Pontos de status não são reserváveis. Ao cancelar uma especialização, o treinamento feito durante a reserva volta em essência. Os rascunhos não transferem nada.
- **VIP** oferece a prévia de compra por R$ 9,90 por 30 dias, uma vez por conta. Sem cobrança, renovação ou provedor de pagamentos. Gera 20% de XP extra na campanha com acúmulo de frações e soma 5 pontos percentuais às chances de drop, limitadas a 100%. Aumenta a chance de receber equipamento comum de 23% para 28%, além dos sorteios de coleção, fragmentos, troféus e auras. Nos baús, as chances base VIP são 66,5% incomum, 21% raro, 7,3% épico e 5,2% lendário. O VIP não dá bônus direto em duelos, pontos ou tentativas. O teste gratuito de sete dias permanece separado e oferece apenas dois conjuntos e abertura em lote.
- **Estoque** mostra as aberturas normais e VIP da conta desde esta versão. Não há dados de outras contas nessa tela.
- No site as peças são da conta autenticada e as regras são executadas no servidor. No HTML avulso o cofre é de demonstração, separado em armazenamento local. Itens locais não podem ser importados na competição. Não há sincronização do progresso local da campanha entre navegadores.

Para verificar, rode `node teste_permanentes.cjs`, `node teste_liga.cjs`, `python teste_cofre.py`, `node simular_cofre.cjs > ResultadosCofre.txt` e `node perfis_liga.cjs 10000 1800 > CampanhaPermanentes.csv`. O histórico da versão anterior está em CampanhaBots.csv, LigaBots.csv e Feedback.html.

## Como verificar esta rodada

- Rode `node teste_ordens.cjs`, `node teste_liga.cjs` e `node teste_rotas.cjs` para conferir as nove classes, o relógio do VIP, as reservas, as divisões e a Liga.
- Rode `python teste_ordens.py` com Playwright e Chromium para conferir a versão local no navegador.
- Rode `node simular_economia.cjs > Economia9.txt` para medir 243 mil duelos e 200 mil aberturas em simulação local.
- Rode `node simular_ordens.cjs 10800 > OrdensFinal.csv`. Campanha9.csv preserva a medição anterior aos ajustes de Paladino e Mago de Cura. Use `python relatorio_ordens.py` para montar Equilibrio.html.

## Classes e escolhas

Paladino usa espada, peitoral e escudo. Arqueira usa arco, gibão e aljava. Feiticeira usa cajado, túnica e grimório. Cada classe guarda dez peças, talentos, essência e runas próprios. Nível, forja, mochila e coleção são compartilhados. Itens antigos sem classe passam à classe ativa, exceto os três acessórios exclusivos, que vão para a respectiva classe.

Em Equipar, ative a troca automática por peças melhores. Na Mochila, escolha o limite de raridade da venda ao coletar. Reservas com estrela e lendários ficam protegidos. Com 48 reservas, o sistema guarda a melhor melhoria pendente por posição e classe até uma vaga ser liberada. Outros itens podem ser perdidos. A forja automática só gasta saldo acima da reserva para o renascimento. Em Aliados, escolha Manual, Dano e crítico, Adena ou Equilibrada. Saves antigos podem iniciar com as automações desligadas.

Cada abate rende uma essência e cada chefe rende dez. Há 12 pontos para distribuir em quatro passivas de cinco graus. Cada ramo libera duas ativas nos graus 1 e 3. Equipe duas e ajuste a recarga com runas de 9, 12 ou 15 turnos. Selecione uma técnica de classe entre duas opções. O recurso da classe dispara a técnica ao atingir 100.

## Status e arena de grupo

Abra **Atributos** acima do mapa ou **Distribuir pontos** no painel do herói. Cada classe tem duas reservas independentes. A reserva de nível começa com 5 pontos e recebe 3 por nível adicional. A reserva permanente aumenta ao renascer. Use **Sugerir** para dividir o saldo livre conforme a classe. Você pode ajustar os valores com os botões de 1, 5 ou 10 pontos. **Redistribuir** limpa a reserva em edição, **Aplicar pontos** confirma as duas e fechar cancela. Trocas preservam a proporção de PV, com arredondamento para baixo e mínimo de 1 PV.

| Atributo | Efeito |
|---|---|
| Força | Aumenta o ataque de todas as classes. |
| Vitalidade | Soma 4 PV por ponto antes dos multiplicadores. |
| Destreza | Soma 0,3 ponto percentual de crítico, até 75% de chance total. |
| Defesa | Reduz o dano recebido. |
| Inteligência | Amplifica as técnicas de domínio e o ataque da Feiticeira, do Mago de Cura, do Necromante e da Barda. Recebe os pontos de Foco dos saves antigos. |
| Agilidade | Melhora a velocidade de movimento e a chance de esquiva. Na arena de grupo, reduz o dano recebido. |

Em **Grupo → Treinar chefes**, a arena de 1.280 × 720 usa o herói e quatro aliados controlados pelo jogo. A caça fica suspensa durante a arena e a edição de status. Esses menus estão disponíveis fora das fendas, dos combates com guardiões e do retorno após a morte.

Escolha Náuria, Varkor ou Orryx. Use as setas, os botões ou toque na faixa segura para deslocar toda a equipe. A cada cinco turnos, o chefe atinge as outras duas faixas. Vença em até 40 turnos para ganhar 2, 4 ou 6 unidades de pó, respectivamente, na primeira vitória contra cada chefe por ciclo. Recuar ou perder preserva seus itens.

## Campanha

Oito regiões da Costa e oito do Império, com três espécies por região. Kiting prioriza distância e evita bordas. As emboscadas duram nove turnos a cada 24. O retorno após a morte leva 12 turnos de 900 ms. Com avanço automático, três mortes na mesma área causam recuo por 20 abates, dobrando em repetições até 500. Dois recuos sem forja e sem automação da forja ativam acampamento. O herói caça em área anterior até a reativação do avanço.

O guardião deve cair em 15 golpes. Falhar concede 6% de dano adicional por tentativa até 60% naquela região. O botão **Renascer** acima do mapa mostra os requisitos e a próxima região. O nível é obrigatório, mesmo quando a rota foi concluída. Após R resets, o próximo exige nível 50 + 15 × R, 32.000 + 18.000 × R + 3.200 × R² adena, 16 + 2 × R fragmentos e 1 + ⌊(R+1)/2⌋ núcleos. A forja automática reserva uma parcela crescente do preço até atingir o nível exigido.

| Reset | Nível mínimo | Adena | Fragmentos | Núcleos | Nova fase após o reset |
|---|---:|---:|---:|---:|---|
| 1 | 50 | 32.000 | 16 | 1 | 17 · Bosque Carmesim |
| 2 | 65 | 53.200 | 18 | 2 | 18 · Observatório de Vésper |
| 3 | 80 | 80.800 | 20 | 2 | 19 · Templo das Serpentes |
| 4 | 95 | 114.800 | 22 | 3 | 20 · Cais dos Esquecidos |
| 5 | 110 | 155.200 | 24 | 3 | 21 · Geleira da Aurora |
| 6 | 125 | 202.000 | 26 | 4 | 22 · Pátio de Esmeralda |
| 7 | 140 | 255.200 | 28 | 4 | 23 · Catedral do Sangue |
| 8 | 155 | 314.800 | 30 | 5 | 24 · Cidadela do Eclipse |

Cada renascimento acrescenta uma fase ao fim da rota. Vença os guardiões da campanha para chegar até ela. A partir da fase 25, os oito cenários reaparecem com nomes numerados, guardiões e modificadores rotativos. Da fase 17 em diante, a recompensa de experiência ganha um multiplicador de 1,25. As famílias de criaturas e as cartas dessas fases pertencem ao bestiário original.

O personagem ganha 5% de ataque base e 6 pontos permanentes por classe. Cada vitória da quinta à oitava acrescenta um ponto ao prêmio. Ao confirmar, escolha ainda +5% de vida máxima, experiência ou adena. Esses bônus valem para todas as classes da campanha, somam-se aos anteriores e ficam fora do ranking e do comércio. A opção inicial é vida máxima. É possível renascer antes de concluir a rota.

O comando `node teste_resets.cjs` simula nove ciclos por classe e verifica os primeiros 100 preços e níveis. O comando `python -B teste_portal.py` testa a escolha das bênçãos, o acesso aos novos mapas e a persistência do personagem. Os resultados em `Resets.csv` são simulações com equipamento automático, divisão equilibrada dos pontos, forja, bloqueio e fúria. Cada turno equivale a 0,9 segundo.

O quarto e o décimo segundo guardiões têm 2,2 vezes a vida padrão. O oitavo e o décimo sexto têm 4,25 vezes a vida de um guardião comum da mesma fase e resistem até o primeiro impacto. Os quatro preparam a Ruptura antes dos golpes 4, 9 e 14. Durante os três turnos de aviso, use **Bloquear ruptura** no campo. O bloqueio anula o dano especial daquele impacto. Bloqueie ao menos um impacto e vença na mesma tentativa para ganhar 3 de pó, uma vez por ciclo. Sem defesa manual, o impacto começa com 78% dos PV máximos antes de reduções. Cada tentativa frustrada diminui essa parcela em 5,5 pontos percentuais até o mínimo de 23%.

Um monstro comum tem 10% de chance de deixar um fragmento. O décimo abate seguido sem fragmento garante um. Você ganha 1 núcleo a cada 120 monstros e a cada 3 guardiões. O botão Renascer exibe o progresso. Os materiais são pessoais e consumidos ao confirmar, inclusive se o personagem volta ao nível 1 na mesma região. A coleta para quando o requisito de cada material é atingido. Saves antigos recebem crédito proporcional aos abates e guardiões do ciclo.

Ao confirmar, a campanha volta ao nível 1, fase 1 e mapa 1. Todos os caminhos precisam ser liberados de novo. As poções compradas permanecem. Os equipamentos, contratos, mochila, pontos de nível e forja reiniciam. Permanecem o saldo excedente, os pontos permanentes, as cartas, as relíquias, os talentos, os aliados e as expedições. A rota de viagem mostra o ciclo atual.

Personagens de versões antigas que estavam depois da fase 16 mantêm os modificadores até o primeiro renascimento nesta versão. A resistência cresce dentro do ciclo. A cada renascimento, a vida base inimiga cresce 23% nos dez primeiros ciclos e 5% nos seguintes. O acréscimo de dano dos inimigos para em 80%. Os ganhos de adena de combate sobem 25% por renascimento, antes dos bônus de cada fase.

## Galeria, iniciantes e mercado

Clique no retrato do herói ou em **Ver ataques**. A galeria apresenta as nove classes e os três integrantes da guilda. A barra abaixo da arena abre o talento correspondente. Efeitos de combate e prévias funcionam sem conexão. A prévia dos NPCs é ilustrativa. A ficha de caça acompanha os abates, a experiência, a estimativa de XP/h, a adena obtida em combate e o dano recebido desde o início do ciclo ou o último uso de Zerar sessão.

O modo iniciante é ativado nos novos jogos. Nos salvamentos antigos, abra **Atributos**, marque **Modo iniciante** e confirme em **Aplicar pontos**. O modo distribui o saldo livre das duas reservas, preserva a alocação anterior e acompanha o personagem durante ausências e renascimentos. Configuração separada por classe. Alterar um ponto manualmente desativa a automação. **Sugerir** atua uma vez apenas na reserva aberta.

O botão **Trade** abre o mercado local. Há seis auras cosméticas, com capacidade de 60 no cofre. A primeira é concedida no primeiro abate com espaço disponível. As seguintes têm chance de 0,15% por monstro e 12% por guardião. É possível comprar e revender com a guilda em adena. O preço de venda é um terço do de compra. Auras no cofre, histórico das últimas 12 movimentações e reservas sobrevivem ao renascimento. Remova a aura ativa para negociar.

**Reservar RMT** guarda o preço pretendido em centavos no navegador. A peça fica bloqueada até o cancelamento da reserva. Essa tela é exclusiva das auras de coleção e as demais reservas ficam em Permanentes. Não há anúncios públicos, pagamentos ou trocas com outras contas. Os dados locais podem ser alterados pelo próprio jogador. Para uma versão comercial, o inventário e as negociações precisam de contas autenticadas, validação de propriedade e registro transacional em servidor. Os itens locais de teste não constituem comprovante de propriedade.

## Desenvolvimento e testes

Edite motor.js, interface.js, grupo.js, efeitos.js, salao.js, tema.css ou modelo.html e execute `python montar.py` nesta pasta. O gerador usa recursos das pastas vizinhas. Os comandos de navegador usam Playwright e Chromium em /usr/bin/chromium.

- `node teste_mercado.cjs` confere bloqueios, preços, persistência, itens de renascimento e distribuição offline. `python teste_salao.py` verifica a galeria, o iniciante e o trade em navegador. `node simular_ciclos.cjs 300 --iniciante` testa as prioridades de cada classe em 300 pares de campanhas.
- `node teste_infinito.cjs` valida os requisitos, a migração de saves, 1.500 renascimentos sintéticos e seis ciclos de combate com cada classe. `python teste_infinito.py` verifica a interface, o armazenamento local e telas de 320 a 1.440 pixels.
- `node simular_ciclos.cjs` compara 5.000 pares de campanhas com os mesmos personagens e sementes, com até 27 minutos simulados por campanha. Cada perfil usa forja automática, ativa fúria nos chefes e verifica atributos, contratos e treino a cada 20 turnos. Um perfil renasce assim que possível, o outro espera o portal. Use `node simular_ciclos.cjs 300 --defesa` para simular 300 pares com bloqueio de Ruptura.
- `node simular_grupo.cjs` simula 10.000 lutas locais nos níveis 2, 16 e 37, com forja 0, 9 e 20 respectivamente. Cada perfil tem 1.250 lutas com os mesmos chefes, classes e sementes, combinando quatro taxas de esquiva com pontos livres ou distribuídos. O perfil que erra escolhe uma faixa perigosa deliberadamente.
- `node teste_grupo.cjs` verifica distribuição, troca de classe, renascimento, esquivas e recompensas. `python teste_arena.py` testa os controles e mede a estabilidade do campo e dos botões em cinco larguras de tela.
- `node teste_hunt.cjs` enumera 2.044 combinações de pontos e pares de ativas sem contar técnicas ou runas, além de testar morte e retorno.
- `node teste_itens.cjs` testa migração, compatibilidade de equipamento, vendas, aliados e custos por 20 ciclos.
- `python teste_renascer.py` testa o diálogo incorporado e a persistência. `python teste_web.py` testa a interface e gera imagens com estado de demonstração.
- `node teste.cjs 10000` simula a abertura por 27 minutos. abertura.txt registra a rodada intermediária anterior ao acampamento. Os índices de 0 a 8 contam guardiões vencidos. Três quartos usam forja e contratos a cada 30 turnos. Nenhum perfil desse teste distribui talentos.
- `node bots.cjs 10 4800 > final.csv` e `node bots.cjs 10 10000 > longo.csv` medem os perfis em até 72 e 150 minutos. antes.csv é a primeira rodada com 16 mapas. `python relatorio.py` compila as tabelas para Relatorio.html. Os comentários editoriais no relatório são da rodada entregue e devem ser revisados se mudar os dados.

São testes locais determinísticos. Não medem satisfação humana ou conexões simultâneas.

## Árvore de domínio

Talentos contém uma árvore radial original para cada classe. A ideia de partir do centro até especializações foi informada pela [descrição do Destiny Board no guia da comunidade de Albion](https://steamcommunity.com/sharedfiles/filedetails/?id=2139375080) e pela [página do jogo na Steam](https://store.steampowered.com/app/761890/Albion_Online/). Os nomes das técnicas, regras e ilustrações do Eclipse são próprios.

Cada árvore tem 20 nós em quatro ramos. A técnica inicial abre dois caminhos. Os dois finais do mesmo ramo são mutuamente exclusivos. Cada personagem começa com as duas primeiras técnicas aprendidas e recebe mais um ponto de domínio a cada 15 essências ganhas, até dez pontos. O cálculo inclui essência já investida em atributos. Refazer árvore remove as técnicas, libera os pontos e desativa a postura. O botão Redistribuir na seção seguinte afeta somente os atributos e habilidades básicas.

- Paladino começa com Postura e Reflexo. O botão na arena suspende o kiting e mantém a preferência anterior para quando a postura for desativada. O reflexo atinge os próprios agressores de contato e funciona também fora da postura.
- Arqueira começa com Saraivada e Ricochete. Os saltos escolhem o inimigo mais próximo ainda não atingido, em até 260 unidades por salto. O final Duelo permite o retorno ao alvo principal quando não há outro ao alcance.
- Feiticeira começa com Meteoro centrado no alvo e Nova glacial ao redor da própria personagem. A imobilização impede deslocamento, mas o inimigo ainda pode acertar golpes de perto.

Os inimigos secundários conservam os PV enquanto estiverem no campo e rendem recompensas individuais. Contra guardiões, o dano das técnicas de domínio é reduzido em 45%. No segundo capítulo o requisito de abates aumenta também em quatro por região a partir da nona.

### Histórico de testes da versão com 16 guardiões

Execute `node teste_dominio.cjs` para conferir os ramos, a postura e o combate em grupo. `node perfis.cjs > dominio.csv` repete a avaliação da nova árvore. Os dados de Relatorio.html e as outras séries de CSV são históricos, anteriores ao sistema de domínio.

Usamos dez sementes por classe em três configurações de domínio, com 90 sessões simuladas de até 90 minutos. Cada agente usa forja, expedições, os atributos básicos e duas ativas. O perfil especialista investe os pontos de domínio ao longo da partida. Os demais ficam com os dois nós iniciais ou sem domínio. Esse teste compara tempo até cumprir os requisitos do renascimento e mortes. Os resultados não medem satisfação humana.

## Acervo e Fendas

O acervo é compartilhado pelas classes do mesmo salvamento local e permanece ao renascer. Não há conta sincronizada com servidor. Abrir outra cópia em outro endereço ou limpar os dados do navegador pode deixar o acervo indisponível.

Cada região tem três cartas. A chance por abate da espécie é de 2%, 1% ou 0,5%, conforme a carta. O Olho do Oráculo equipado multiplica essas taxas por 1,5. O atributo da carta é passivo. Uma repetida rende um pó. Para avançar ao grau II, use 3 pós. Para o grau III, use mais 7. Os bônus de grau II e III valem duas e três vezes o bônus base.

Existem 16 relíquias, uma por região. As taxas independentes são 0,04% por abate comum, 8% por guardião e 20% por vitória na Fenda do Cofre. Após quatro vitórias no Cofre sem receber relíquia, a próxima garante a peça da região escolhida. O contador é compartilhado entre regiões e persiste após renascer. Uma repetida vira 8 pós. Até duas relíquias podem estar equipadas. As trocas são bloqueadas durante guardiões e Fendas.

O jogador começa com uma chave e ganha outra a cada 40 abates de monstros fora das Fendas, até três. A chave é consumida ao abrir. Cada Fenda exige oito abates em 28 turnos e dois selos corretos. Cada selo aceita resposta por oito turnos, o primeiro ao abrir e o segundo após 11 turnos. O desafio expira se o jogador sair sem pausar. Monstros têm 50% mais vida e causam 35% ou 70% mais dano dependendo da escolha. A Fenda das Cartas garante uma inédita da região ou 3 pós com o trio completo. A do Cofre dá 2 pós e uma tentativa de relíquia.

- `node teste_acervo.cjs` verifica evolução, repetidas, chaves, desafios, troca de classe, garantia e persistência.
- `python teste_coleta.py` testa a interface incorporada via Chromium e captura exemplos com dados de demonstração em output. O teste usa uma rota local simulada.
- `node coleta.cjs > coleta.csv` simula 40 primeiras campanhas por classe com um limite de 78 minutos cada, sem Fendas ou evolução das cartas. São testes locais de progressão.
