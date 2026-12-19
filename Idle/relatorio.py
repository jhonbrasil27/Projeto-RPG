import csv,json,pathlib
def dados(arq):
 with open(arq+'.csv') as f:
  return list(csv.DictReader(f))
html="""<!doctype html><html lang=pt-BR><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Eclipse • Testes de progressão</title>
<style>
*{box-sizing:border-box}body{margin:36px auto;width:min(94%,980px);background:#0b1020;color:#e9f1ff;font:16px/1.55 system-ui}header,section{padding:clamp(14px,3vw,30px);background:#151d31;border:1px solid #30405e;border-radius:16px;margin:14px 0}h1,h2,h3{line-height:1.15;margin:10px 0 15px}small,b,h3{color:#ffcf81}p{color:#bfcee4;margin:7px 0}button{color:inherit;border:1px solid #475675;background:#192741;border-radius:9px;padding:10px;margin:3px;cursor:pointer}button[aria-pressed=true]{background:#ffcf81;color:#0b1020}table{width:100%;text-align:right;border-collapse:collapse;white-space:nowrap}td,th{padding:11px;border-bottom:1px solid #354567}td:first-child,th:first-child{text-align:left}section{overflow:auto}.stripe{display:grid;grid-template-columns:95px 1fr;gap:8px;align-items:center;margin:16px 0}.stripe div{background:#0f172b}.stripe i{display:block;background:#65e1c5;color:#0b1020;font:700 14px/28px system-ui;padding-left:8px;white-space:nowrap}.stripe i:first-child{background:#8fa1c6;margin-bottom:4px}summary{cursor:pointer;color:#8be8cc}
</style>
<header><small>ECLIPSE IDLE • BALANCEAMENTO</small><h1>Onde a caça perde ritmo?</h1><p>O perfil ativo passou de 27,7 para 41,5 minutos até poder renascer. Os três heróis completaram a primeira campanha em todas as 30 sessões ativas. A maior diferença entre suas médias ficou em 6,1 minutos.</p></header>
<section><h2>Antes e depois dos ajustes</h2><p>Escolha um perfil. Cada barra mostra a duração média em minutos dentro de 72 minutos simulados. A primeira barra, cinza, mostra o primeiro teste com 16 regiões. A segunda, verde, mostra a versão entregue.</p><div id=choices></div><div id=chart></div><p id=comment></p><div id=data></div></section>
<section><h2>Quanto pesa cada renascimento?</h2><p>Perfil ativo, com limite ampliado para 150 minutos. A medida termina assim que o personagem derrota 16 guardiões e tem adena para pagar o renascimento.</p><div id=cycles></div><p>O Paladino com dez renascimentos ainda morre mais que as outras classes. A próxima rodada precisa observar a defesa dele nos últimos guardiões e o intervalo sem novas conquistas.</p></section>
<section><h2>Decisões tomadas</h2>
<h3>Repetição de mortes</h3><p>Sem intervenção, a Arqueira caiu de 65,3 para 10,2 mortes por sessão e a Feiticeira de 68,8 para 9,2. O recuo e o acampamento fazem as duas ficarem mais tempo em áreas seguras. Elas venceram em média 5,7 e 5,9 guardiões, contra 8,0 e 8,1 no teste inicial.</p>
<h3>Paladino defensivo</h3><p>O maior intervalo médio sem derrotar um novo chefe caiu de 18,3 para 13 minutos. A técnica Sentinela agora transforma pontos de armadura em dano. Falhas contra chefes dão até 60% de bônus contra aquele guardião.</p>
<h3>Diferença entre classes</h3><p>As técnicas agora usam recursos próprios. O escudo melhora o Inquisidor e a Glacial causa dano além de congelar. Os números refletem mudanças combinadas, sem isolar o efeito de cada uma.</p></section>
<section><details open><summary>Como interpretar os testes</summary><p>São simulações das regras locais. Não medem diversão, retenção de pessoas nem capacidade de servidor. Cada rodada usa 18 grupos de 10 sementes determinísticas, repetidas entre versões. Os testes longos repetem as mesmas sementes.</p><p>Ativo investe, resgata e treina a cada 27 segundos e usa Fúria em chefes. Casual age a cada 162 segundos. Defesa prioriza vida e armadura a cada 27 segundos. Inativo mantém os padrões de coleta, aliados e kiting, sem investir. Os cenários de 5 e 10 renascimentos começam com 350 essências, 20 abates por espécie e expedições no grau 6. Não simulam a sequência integral de renascimentos.</p><p>O tempo inclui sessões interrompidas pelo limite. Compare sempre o número de guardiões e a taxa de conclusão. Dez partidas por grupo servem para localizar problemas e não representam a população de jogadores.</p></details></section>
<script>
const [a,b,c]=DATA, names=['Paladino','Arqueira','Feiticeira']
const fmt=x=>Number(x).toFixed(1).replace('.',',')
const profiles=['ativo','casual','defesa','inativo']
function table(h,rows){return '<table><tr>'+h.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</table>'}
function show(i){
 document.getElementById('choices').innerHTML=profiles.map((v,k)=>'<button aria-pressed="'+(i===k)+'" onclick="show('+k+')">'+v+'</button>').join('')
 const take=x=>x.filter(r=>r.perfil===profiles[i]&&r.renascimentos==='0')
 document.getElementById('chart').innerHTML=names.map((n,k)=>'<div class=stripe>'+n+'<div>'+[a,b].map(z=>'<i style="width:'+take(z)[k].minutos*100/72+'%">'+fmt(take(z)[k].minutos)+'</i>').join('')+'</div></div>').join('')
 document.getElementById('comment').textContent=i===3?'Nenhuma partida inativa terminou no prazo. Todas as barras chegam ao limite de 72 minutos.':'Resultados da versão entregue'
 document.getElementById('data').innerHTML=table(['Classe','Guardiões','Mortes','Maior pausa (min)','Concluíram'],take(b).map(r=>[r.classe,fmt(r.guardioes),fmt(r.mortes),fmt(r.maior_intervalo_min),Math.round(r.conclusao*100)+'%']))
}
show(0)
document.getElementById('cycles').innerHTML=table(['Classe','Sem renascer','5 vezes','10 vezes'],names.map(n=>[n,...c.filter(r=>r.perfil==='ativo'&&r.classe===n).map(r=>fmt(r.minutos)+' min')]))
</script></html>"""
pathlib.Path('Relatorio.html').write_text(html.replace('DATA',json.dumps([dados(n) for n in ['antes','final','longo']])))
