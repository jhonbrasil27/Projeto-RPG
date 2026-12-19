# Eclipse Idle • Império

Abra Idle.html no navegador. O jogo salva localmente por endereço e navegador e processa até oito horas de ausência. Ao atualizar um save da versão de oito regiões, o jogo tenta manter uma cópia na chave eclipse-hunt-2-backup. O progresso anterior continua na região atingida. Os ciclos já obtidos passam a dar 5% de ataque cada. A campanha agora exige 16 guardiões.

## Classes e escolhas

Paladino usa espada, peitoral e escudo. Arqueira usa arco, gibão e aljava. Feiticeira usa cajado, túnica e grimório. Cada classe guarda dez peças, talentos, essência e runas próprios. Nível, forja, mochila e coleção são compartilhados. Itens antigos sem classe passam à classe ativa, exceto os três acessórios exclusivos, que vão para a respectiva classe.

Em Equipar, ative a troca automática por peças melhores. Na Mochila, escolha o limite de raridade da venda ao coletar. Reservas com estrela e lendários ficam protegidos. Com 48 reservas, o sistema guarda a melhor melhoria pendente por posição e classe até uma vaga ser liberada. Outros itens podem ser perdidos. A forja automática só gasta saldo acima da reserva para o renascimento. Em Aliados, escolha Manual, Dano e crítico, Adena ou Equilibrada. Saves antigos podem iniciar com as automações desligadas.

Cada abate rende uma essência e cada chefe rende dez. Há 12 pontos para distribuir em quatro passivas de cinco graus. Cada ramo libera duas ativas nos graus 1 e 3. Equipe duas e ajuste a recarga com runas de 9, 12 ou 15 turnos. Selecione uma técnica de classe entre duas opções. O recurso da classe dispara a técnica ao atingir 100.

## Campanha

Oito regiões da Costa e oito do Império, com três espécies por região. Kiting prioriza distância e evita bordas. As emboscadas duram nove turnos a cada 24. O retorno após a morte leva 12 turnos de 900 ms. Com avanço automático, três mortes na mesma área causam recuo por 20 abates, dobrando em repetições até 500. Dois recuos sem forja e sem automação da forja ativam acampamento. O herói caça em área anterior até a reativação do avanço.

O guardião deve cair em 15 golpes. Falhar concede 6% de dano adicional por tentativa até 60% naquela região. O renascimento custa 2.500 adena mais 1.250 por ciclo completo. O saldo excedente passa ao ciclo seguinte. Cada renascimento soma 5% de ataque base, 23% de PV inimigo, 8% de dano inimigo e dois abates por região. As porcentagens são aditivas sobre a base. Todos os equipamentos e estoques de itens reiniciam. Talentos, coleção e expedições ficam.

## Desenvolvimento e testes

Edite motor.js, interface.js, tema.css ou modelo.html e execute `python montar.py` nesta pasta. O gerador usa recursos das pastas vizinhas. Os comandos de navegador usam Playwright e Chromium em /usr/bin/chromium.

- `node teste_hunt.cjs` enumera 2.044 combinações de pontos e pares de ativas sem contar técnicas ou runas, além de testar morte e retorno.
- `node teste_itens.cjs` testa migração, compatibilidade de equipamento, vendas, aliados e custos por 20 ciclos.
- `python teste_renascer.py` testa o diálogo incorporado e a persistência. `python teste_web.py` testa a interface e gera imagens com estado de demonstração.
- `node teste.cjs 10000` simula a abertura por 27 minutos. abertura.txt registra a rodada intermediária anterior ao acampamento. Os índices de 0 a 16 contam guardiões vencidos. Três quartos usam forja e contratos a cada 30 turnos. Nenhum perfil desse teste distribui talentos.
- `node bots.cjs 10 4800 > final.csv` e `node bots.cjs 10 10000 > longo.csv` medem os perfis em até 72 e 150 minutos. antes.csv é a primeira rodada com 16 mapas. `python relatorio.py` compila as tabelas para Relatorio.html. Os comentários editoriais no relatório são da rodada entregue e devem ser revisados se mudar os dados.

São testes locais determinísticos. Não medem satisfação humana ou conexões simultâneas.
