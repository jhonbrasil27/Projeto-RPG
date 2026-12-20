import csv, json
from pathlib import Path
def read(name):
 with open(name,encoding='utf8') as f:
  return list(csv.DictReader(f))
c=read('CampanhaBots.csv')
l=read('LigaBots.csv')
assert sum(int(a['n']) for a in c)==sum(int(a['entradas']) for a in l)==10000
def br(s):
 return str(s).replace('.',',')
def cell(v):
 return '<td>'+br(v)+'</td>'
def bar(v):
 return f'<td><b>{br(v)}%</b><div class="rail"><i style="width:{v}%"></i></div></td>'
tips=[
 'Apenas deixa a caça rodar. O recuo o protege de mortes seguidas, mas a forja exige atenção.',
 'Distribui pontos automaticamente, resgata contratos e usa Forjar e voltar. O acampamento foi a maior barreira.',
 'Automatiza a forja, resgata contratos e ativa Fúria. Termina quase sempre, com alto custo em mortes.',
 'Ativa a caça de risco, prioriza dano e ignora bloqueios. Coleta rápido, mas fica exposto às emboscadas.',
 'Prioriza defesa e bloqueia os ataques anunciados. O custo de jogar com segurança é esperar pelos troféus.',
 'Revisa a caçada, treina, melhora a guilda e alterna o risco com base na vida. Foi a rota mais rápida.'
]
rows=''.join('<tr><th>'+a['perfil']+'<small>'+t+'</small></th>'+cell(a['n'])+cell(a['mortes'])+bar(a['sofreu_morte_pct'])+cell(a['espera_drop_s'])+bar(a['portal_pct'])+cell(a['tempo_medio_min'])+'</tr>' for a,t in zip(c,tips))
profiles=[
 'Impulsivo escolhe ao acaso e não usa poções.',
 'Muralha usa Guarda em todos os encontros.',
 'Caçador de pontos maximiza a pontuação imediata.',
 'Leitor de golpes responde à ameaça indicada.',
 'Adaptável distribui a vida entre os encontros restantes.'
]
leagues=''
for k,desc in enumerate(profiles):
 leagues+='<tr><th colspan="6">'+desc+'</th></tr>'
 for a in l[3*k:3*k+3]:
  leagues+='<tr>'+cell(a['classe'])+cell(a['entradas'])+bar(a['vitoria_pct'])+bar(a['aura_pct'])+cell(a['media_pontos'])+cell(a['recorde'])+'</tr>'
page="""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Eclipse Idle • Testes de equilíbrio</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1060px;padding:4vw 19px;background:#0a111e;color:#c2d0e6;font:16px/1.55 system-ui}h1,h2,strong{color:#f8dda6}h1{font-size:clamp(30px,5vw,56px);line-height:1.06;letter-spacing:-1.5px;margin:16px 0}h2{font-size:25px;margin:28px 0 8px}p{max-width:850px}a,b{color:#76e4c2}em{font:700 12px monospace;color:#f2c06c;letter-spacing:2px}section{border:1px solid #35465d;border-radius:12px;overflow:auto;background:#111c2e}table{width:100%;min-width:785px;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;text-align:left}small{display:block;max-width:280px;font-weight:400;color:#b3c4da;line-height:1.4;margin-top:4px}td,th{padding:12px;border-bottom:1px solid #26364e}th{color:#e4eafb}thead th,th[colspan]{font-size:13px;color:#f5d59b;background:#1c2c45}.rail{width:82px;height:4px;background:#324565;margin-top:7px}.rail i{display:block;background:#64dabb;height:100%}aside{padding:17px 22px;border-left:3px solid #e7b464;background:#172439}footer{font-size:14px;color:#a0b2cc;margin-top:26px}@media print{body{background:white;color:#111}section{overflow:visible}table{min-width:0}tr{break-inside:avoid}*{print-color-adjust:exact}}
</style>
<em>ECLIPSE IDLE &nbsp; / &nbsp; EQUILÍBRIO</em>
<h1>O que muda quando<br>a caça fica perigosa?</h1>
<p>10 mil campanhas e 10 mil entradas na liga. As observações abaixo interpretam o comportamento de jogadores simulados. Somente pessoas podem dizer se a experiência é divertida.</p>
<aside><strong>O que mudou depois do teste</strong><br>Na primeira versão do retorno, nenhum iniciante chegou ao portal em 27 minutos. Com a forja automática e 75 turnos de proteção após a volta, <b>__BEGIN__%</b> chegaram. As mortes médias caíram de 12,01 para __LOSS__. O próximo ponto a observar é a dificuldade de quem prefere jogar sem intervir.</aside>
<h2>Campanha • o preço do risco</h2>
<p>Para chegar ao portal é preciso vencer oito guardiões. Cada fase exige abates e troféus. A chance por abate é de 7% ou 14% com risco, que aumenta o dano recebido em 40%. A peça é garantida no 18º abate elegível sem recompensa.</p>
<section><table><thead><tr><th>Perfil e decisões</th><th>Jogos</th><th>Mortes<br>médias</th><th>Morreu<br>ao menos 1 vez</th><th>Espera<br>em s</th><th>Chegou ao<br>portal</th><th>Tempo<br>em min</th></tr></thead><tbody>__ROWS__</tbody></table></section>
<p>O tempo médio vai até o portal ou o limite de 27 minutos. A espera é a soma média dos segundos em fases com a meta de abates completa e troféus pendentes. Ela pode incluir o tempo de recuperação. O perfil defensivo bloqueia perfeitamente. Uma pessoa pode perder o momento de defesa.</p>
<h2>Liga • pontuar ou sobreviver?</h2>
<p>Os perfis que escolheram sempre Guarda ou o maior placar imediato perderam todas as partidas. O leitor de golpes obteve boas pontuações usando a sequência. O adaptável foi mais consistente com o Paladino. A aura exige 1.200 pontos, inclusive em partidas encerradas por derrota.</p>
<section><table><thead><tr><th>Classe</th><th>Jogos</th><th>Vitória</th><th>Aura</th><th>Pontos médios</th><th>Recorde</th></tr></thead><tbody>__LEAGUES__</tbody></table></section>
<h2>Como os testes foram feitos</h2>
<p>Campanhas com as três classes, seis rotinas e até 1.800 turnos de 900 ms. A liga alterna cinco rotinas e três classes, com a mesma semana para cada grupo de 15 entradas. Um teste separado enumerou rotas possíveis com duas poções em 1.000 semanas por classe. Todas tinham solução.</p>
<p>As simulações rodaram diretamente nos motores locais. Nenhum bot entrou no placar oficial. O teste avaliou as decisões e o equilíbrio, sem simular 10 mil conexões simultâneas, latência ou satisfação humana.</p>
<footer>Fontes reproduzíveis no projeto • perfis_liga.cjs, simular_liga.cjs, teste_rotas.cjs, CampanhaBots.csv, RecuperacaoAntes.csv e LigaBots.csv.</footer>
</html>"""
Path('Feedback.html').write_text(page.replace('__ROWS__',rows).replace('__LEAGUES__',leagues).replace('__BEGIN__',br(c[1]['portal_pct'])).replace('__LOSS__',br(c[1]['mortes'])),encoding='utf8')
