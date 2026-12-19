# Eclipse Idle

Abra Idle.html no navegador. O progresso fica salvo localmente por endereço e navegador. O limite de progresso offline é de oito horas.

Para editar o jogo, altere motor.js (regras), interface.js (controles e animação), tema.css ou modelo.html e execute `python montar.py` nesta pasta. O gerador usa os recursos das pastas vizinhas no repositório.

## Simulação

Execute `node teste.cjs`. São 10 mil partidas determinísticas, com as três classes alternadas e equipamento automático ligado. A cada 30 golpes, 75% dos personagens resgatam um contrato disponível, gastam o saldo possível na forja e recrutam o primeiro aliado quando disponível. Os demais apenas caçam. Cada partida dura até 27 minutos simulados ou até vencer o último guardião. O relatório mostra a distribuição de 0 a 8 vitórias, o total de conclusões e a mediana em segundos dos que terminaram, arredondada para o próximo bloco de 30 golpes. O teste mede progressão local, sem conexões simultâneas.
