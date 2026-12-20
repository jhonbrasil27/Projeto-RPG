import csv
from pathlib import Path
def table(name):
 with open(name,encoding='utf8') as f:
  return {(r['classe'],r['vip']):r for r in csv.DictReader(f)}
old=table('Campanha9.csv')
new=table('OrdensFinal.csv')
def br(n):
 return str(n).replace('.',',')
assert len(new)==18 and sum(int(r['n']) for r in new.values())==10800
pvp=[row.split() for row in Path('Economia9.txt').read_text().splitlines()[3:]]
rows=''
for line in pvp:
 name=' '.join(line[:-4])
 a,b=new[name,'0'],new[name,'1']
 rows+=f"""<tr><td>{name}</td><td>{br(a['portal_pct'])}%</td><td>{br(b['portal_pct'])}%</td><td>{br(a['tempo_medio_min'])}</td><td>{br(b['tempo_medio_min'])}</td><td>{br(line[-1])}%</td></tr>"""
html="""<!doctype html><html lang="pt-BR"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nove classes • Eclipse Idle</title>
<style>
*{box-sizing:border-box}body{background:#0d1424;color:#cad9ea;font:16px/1.55 system-ui;margin:34px auto;max-width:950px;padding:0 18px 45px}h1,h2,strong,th{color:#ffda8c}h1{font-size:clamp(30px,5vw,51px);line-height:1.1;margin:14px 0}h2{font-size:23px;margin:33px 0 12px}small,b{color:#85ebcc}p{max-width:770px}section{border:1px solid #334968;background:#152139;overflow:auto;border-radius:9px}table{width:100%;text-align:right;border-collapse:collapse;font-size:14px;min-width:640px;font-variant-numeric:tabular-nums}th,td{padding:10px;border-bottom:1px solid #31415b}td:first-child,th:first-child{text-align:left}tr:nth-child(odd){background:#192740}aside{background:#19273e;padding:17px 22px;border-left:3px solid #6ddeb8}input{width:100%;accent-color:#ffcf79}footer{font-size:13px;color:#a6b5d2;margin-top:28px}#counts{display:flex;gap:32px;margin:10px 0}#counts b{font-size:22px;display:block}</style>
<small>ECLIPSE IDLE &nbsp; / &nbsp; TESTE DE EQUILÍBRIO</small>
<h1>Nove classes na arena</h1>
<p>10.800 campanhas na rodada final, 243 mil duelos e 200 mil aberturas de baús. Os testes usaram os motores do jogo em simulações locais. A classificação oficial não recebeu resultados de bots.</p>
<h2>Desempenho das classes</h2><section><table><thead><tr><th>Classe</th><th>Portal<br>normal</th><th>Portal<br>VIP</th><th>Minutos<br>normal</th><th>Minutos<br>VIP</th><th>Vitórias<br>PvP</th></tr></thead><tbody>__ROWS__</tbody></table></section>
<p>Portal indica quem venceu oito guardiões em até 27 minutos. O tempo médio inclui as partidas encerradas no limite. Foram 600 campanhas por classe em cada modalidade, divididas entre iniciante, ferreiro, agressivo, defensivo e estrategista. Os perfis usaram o kit inicial e as mesmas sementes em cada par.</p>
<p>O Paladino passou de <b>__P0__%</b> para <b>__P1__%</b> de conclusão sem VIP. O Mago de Cura passou de <b>__M0__%</b> para <b>__M1__%</b>. O ajuste reforçou o ataque dessas classes contra guardiões da campanha.</p>
<p>No PvP, cada classe atacou 27 mil vezes contra as nove classes, com o mesmo poder nas duas equipes e posturas alternadas. Empates não entram como vitórias. A Liga foi verificada em mil semanas por classe, com pelo menos uma sequência vencedora para cada combinação.</p>
<h2>Quantos lendários o VIP pode gerar?</h2>
<aside><label for=n>Baús por jogador · <strong id=amount>100</strong></label><input type=range min=10 max=2000 step=10 value=100 id=n>
<div id=counts><span>Normal · 0,2%<b id=normal></b></span><span>VIP · 5,2%<b id=vip></b></span></div>
Estimativa média de lendários. O resultado de cada jogador depende dos sorteios.</aside>
<script>const el=id=>document.getElementById(id);function update(){const n=+el('n').value;el('amount').textContent=n;for(const [id,p]of [['normal',.002],['vip',.052]])el(id).textContent=(n*p).toLocaleString('pt-BR',{maximumFractionDigits:2})}el('n').oninput=update;update()</script>
<p>O VIP de R$ 9,90 por 30 dias é uma simulação sem cobrança. A experiência na campanha recebe 20% extras. Cada chance de drop elegível ganha cinco pontos percentuais. No baú, essa diferença sai da faixa incomum.</p>
<section><table><tr><th>Item</th><th>Chance normal</th><th>Chance VIP</th><th>Obtidos sem VIP</th><th>Obtidos com VIP</th></tr>
<tr><td>Incomum</td><td>81,5%</td><td>66,5%</td><td>79.664</td><td>66.112</td></tr>
<tr><td>Raro</td><td>16%</td><td>21%</td><td>17.621</td><td>21.341</td></tr>
<tr><td>Épico</td><td>2,3%</td><td>7,3%</td><td>2.514</td><td>7.316</td></tr>
<tr><td>Lendário</td><td>0,2%</td><td>5,2%</td><td>201</td><td>5.231</td></tr></table></section>
<p>Foram 100 mil baús em cada modalidade. As garantias de raro em até 12 aberturas e épico em até 80 alteram os totais observados. O lendário permanece sem garantia.</p>
<h2>O que acompanhar no teste humano</h2>
<p>Verifique quantos lendários cada jogador guarda e quantos recicla. A chance base 26 vezes maior no VIP pode reduzir a procura pelas peças. Antes de habilitar vendas, faça uma temporada curta com jogadores reais e acompanhe preços pretendidos, diferenças entre divisões e retenção no sétimo dia.</p>
<footer>Dados de Campanha9.csv, OrdensFinal.csv e Economia9.txt. Os testes não medem satisfação humana nem capacidade simultânea do servidor.</footer></html>"""
html=html.replace('__ROWS__',rows)
for name,key in [('Paladino','P'),('Mago de Cura','M')]:
 for i,data in enumerate((old,new)):
  html=html.replace('__'+key+str(i)+'__',br(data[name,'0']['portal_pct']))
Path('Equilibrio.html').write_text(html,encoding='utf8')
