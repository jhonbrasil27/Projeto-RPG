# Eclipse Idle

Abra Idle.html no navegador. O progresso fica salvo localmente por endereço e navegador. O limite de progresso offline é de oito horas.

Para editar o jogo, altere motor.js (regras), interface.js (controles e animação), tema.css ou modelo.html e execute `python montar.py` nesta pasta. O gerador usa os recursos das pastas vizinhas no repositório.

## Simulação

Execute `node teste.cjs`. São 10 mil partidas determinísticas, com as três classes alternadas e equipamento automático ligado. A cada 30 golpes, 75% dos personagens resgatam um contrato disponível, gastam o saldo possível na forja e recrutam o primeiro aliado quando disponível. Os demais apenas caçam. Cada partida dura até 27 minutos simulados ou até vencer o último guardião. O relatório mostra a distribuição de 0 a 8 vitórias, o total de conclusões e a mediana em segundos dos que terminaram, arredondada para o próximo bloco de 30 golpes. O teste mede progressão local, sem conexões simultâneas.

## Caça e talentos

A cada 24 turnos começa uma emboscada de nove turnos. Kiting escolhe uma de oito direções a partir da distância dos inimigos e dos limites do terreno. A morte interrompe a caça por 12 turnos de 900 ms. O chefe precisa ser desafiado novamente.

Cada abate rende uma essência e cada chefe rende dez. Há 12 pontos para distribuir em quatro passivas de cinco graus. Cada ramo libera duas ativas nos graus 1 e 3. Até duas podem estar equipadas, com recarga de 12 turnos. A redistribuição devolve a essência investida. Talentos sobrevivem ao renascimento.

Execute `node teste_hunt.cjs` para enumerar e simular as 2.044 combinações completas, testar morte, retorno e persistência dos talentos ao renascer.

## Equipamento e renascimento

Em cada região, cada um dos três monstros pode deixar quatro tipos de peças. A aba Equipar mostra a origem dos espaços vazios. As três posições antigas são preservadas, com Armadura passando a se chamar Roupa.

Após os oito guardiões, o custo para entrar no próximo ciclo é de 2.500 adena mais 1.250 por renascimento anterior. O saldo excedente acompanha o herói. Execute `node teste_itens.cjs` e `python teste_renascer.py` (Playwright com Chromium) para conferir a progressão.
