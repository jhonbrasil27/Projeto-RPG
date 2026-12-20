# Eclipse Idle • Império

Abra Idle.html no navegador. O jogo salva localmente por endereço e navegador e processa até oito horas de ausência. Ao atualizar um save da versão de oito regiões, o jogo tenta manter uma cópia na chave eclipse-hunt-2-backup. O progresso anterior continua na região atingida. Os ciclos já obtidos passam a dar 5% de ataque cada. A campanha agora exige 16 guardiões.

## Classes e escolhas

Paladino usa espada, peitoral e escudo. Arqueira usa arco, gibão e aljava. Feiticeira usa cajado, túnica e grimório. Cada classe guarda dez peças, talentos, essência e runas próprios. Nível, forja, mochila e coleção são compartilhados. Itens antigos sem classe passam à classe ativa, exceto os três acessórios exclusivos, que vão para a respectiva classe.

Em Equipar, ative a troca automática por peças melhores. Na Mochila, escolha o limite de raridade da venda ao coletar. Reservas com estrela e lendários ficam protegidos. Com 48 reservas, o sistema guarda a melhor melhoria pendente por posição e classe até uma vaga ser liberada. Outros itens podem ser perdidos. A forja automática só gasta saldo acima da reserva para o renascimento. Em Aliados, escolha Manual, Dano e crítico, Adena ou Equilibrada. Saves antigos podem iniciar com as automações desligadas.

Cada abate rende uma essência e cada chefe rende dez. Há 12 pontos para distribuir em quatro passivas de cinco graus. Cada ramo libera duas ativas nos graus 1 e 3. Equipe duas e ajuste a recarga com runas de 9, 12 ou 15 turnos. Selecione uma técnica de classe entre duas opções. O recurso da classe dispara a técnica ao atingir 100.

## Status e arena de grupo

Abra **Status** acima do mapa. Cada classe tem seu próprio saldo de 5 pontos no nível 1 e recebe 3 por nível adicional, inclusive em personagens antigos. Força aumenta o ataque, Vitalidade acrescenta PV, Destreza aumenta a chance de crítico, Defesa reduz o dano recebido e Foco melhora o dano de domínio. Você pode testar ajustes de 1, 5 ou 10 pontos e conferir a prévia. Use **Redistribuir** para desfazer a alocação sem custo, depois **Aplicar pontos** para confirmar. A vida é ajustada proporcionalmente. Renascer reinicia o nível e os pontos. Cartas e relíquias permanecem.

O campo de caça mede 1.152 × 600. **Grupo** abre uma arena de 1.280 × 720 com o herói e quatro aliados controlados pelo jogo. É uma simulação local, sem servidor multijogador. A caça fica suspensa durante a arena e a edição de status. Esses menus estão disponíveis fora das fendas, dos combates com guardiões e do retorno após a morte.

Escolha Náuria, Varkor ou Orryx. Use as setas, os botões ou toque na faixa segura para deslocar toda a equipe. A cada cinco turnos, o chefe atinge as outras duas faixas. Vença em até 40 turnos para ganhar 2, 4 ou 6 unidades de pó, respectivamente, na primeira vitória contra cada chefe por ciclo. Recuar ou perder preserva seus itens.

## Campanha

Oito regiões da Costa e oito do Império, com três espécies por região. Kiting prioriza distância e evita bordas. As emboscadas duram nove turnos a cada 24. O retorno após a morte leva 12 turnos de 900 ms. Com avanço automático, três mortes na mesma área causam recuo por 20 abates, dobrando em repetições até 500. Dois recuos sem forja e sem automação da forja ativam acampamento. O herói caça em área anterior até a reativação do avanço.

O guardião deve cair em 15 golpes. Falhar concede 6% de dano adicional por tentativa até 60% naquela região. O renascimento custa 2.500 adena mais 1.250 por ciclo completo. O saldo excedente passa ao ciclo seguinte. Cada renascimento soma 5% de ataque base, 23% de PV inimigo, 8% de dano inimigo e dois abates por região. As porcentagens são aditivas sobre a base. Todos os equipamentos e estoques de itens reiniciam. Talentos, coleção e expedições ficam.

## Desenvolvimento e testes

Edite motor.js, interface.js, grupo.js, tema.css ou modelo.html e execute `python montar.py` nesta pasta. O gerador usa recursos das pastas vizinhas. Os comandos de navegador usam Playwright e Chromium em /usr/bin/chromium.

- `node simular_grupo.cjs` simula 10.000 lutas locais nos níveis 2, 16 e 37, com forja 0, 9 e 20 respectivamente. Cada perfil tem 1.250 lutas com os mesmos chefes, classes e sementes, combinando quatro taxas de esquiva com pontos livres ou distribuídos. O perfil que erra escolhe uma faixa perigosa deliberadamente.
- `node teste_grupo.cjs` verifica distribuição, troca de classe, renascimento, esquivas e recompensas. `python teste_arena.py` testa os controles e mede a estabilidade do campo e dos botões em cinco larguras de tela.
- `node teste_hunt.cjs` enumera 2.044 combinações de pontos e pares de ativas sem contar técnicas ou runas, além de testar morte e retorno.
- `node teste_itens.cjs` testa migração, compatibilidade de equipamento, vendas, aliados e custos por 20 ciclos.
- `python teste_renascer.py` testa o diálogo incorporado e a persistência. `python teste_web.py` testa a interface e gera imagens com estado de demonstração.
- `node teste.cjs 10000` simula a abertura por 27 minutos. abertura.txt registra a rodada intermediária anterior ao acampamento. Os índices de 0 a 16 contam guardiões vencidos. Três quartos usam forja e contratos a cada 30 turnos. Nenhum perfil desse teste distribui talentos.
- `node bots.cjs 10 4800 > final.csv` e `node bots.cjs 10 10000 > longo.csv` medem os perfis em até 72 e 150 minutos. antes.csv é a primeira rodada com 16 mapas. `python relatorio.py` compila as tabelas para Relatorio.html. Os comentários editoriais no relatório são da rodada entregue e devem ser revisados se mudar os dados.

São testes locais determinísticos. Não medem satisfação humana ou conexões simultâneas.

## Árvore de domínio

Talentos contém uma árvore radial original para cada classe. A ideia de partir do centro até especializações foi informada pela [descrição do Destiny Board no guia da comunidade de Albion](https://steamcommunity.com/sharedfiles/filedetails/?id=2139375080) e pela [página do jogo na Steam](https://store.steampowered.com/app/761890/Albion_Online/). Os nomes das técnicas, regras e ilustrações do Eclipse são próprios.

Cada árvore tem 20 nós em quatro ramos. A técnica inicial abre dois caminhos. Os dois finais do mesmo ramo são mutuamente exclusivos. Cada personagem começa com as duas primeiras técnicas aprendidas e recebe mais um ponto de domínio a cada 15 essências ganhas, até dez pontos. O cálculo inclui essência já investida em atributos. Refazer árvore remove as técnicas, libera os pontos e desativa a postura. O botão Redistribuir na seção seguinte afeta somente os atributos e habilidades básicas.

- Paladino começa com Postura e Reflexo. O botão na arena suspende o kiting e mantém a preferência anterior para quando a postura for desativada. O reflexo atinge os próprios agressores de contato e funciona também fora da postura.
- Arqueira começa com Saraivada e Ricochete. Os saltos escolhem o inimigo mais próximo ainda não atingido, em até 260 unidades por salto. O final Duelo permite o retorno ao alvo principal quando não há outro ao alcance.
- Feiticeira começa com Meteoro centrado no alvo e Nova glacial ao redor da própria personagem. A imobilização impede deslocamento, mas o inimigo ainda pode acertar golpes de perto.

Os inimigos secundários conservam os PV enquanto estiverem no campo e rendem recompensas individuais. Contra guardiões, o dano das técnicas de domínio é reduzido em 45%. No segundo capítulo o requisito de abates aumenta também em quatro por região a partir da nona.

### Verificação desta atualização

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
