// Laboratório local. Cada bot possui seu próprio estado de campanha e gerador de decisões.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { parseArgs } = require('node:util');
const { createHash } = require('node:crypto');
const engine = require('../engine.js');
const { create, step, choose, inside, buy } = engine;
const { values } = parseArgs({ options: {
  total: { type: 'string', default: '10000' },
  seed: { type: 'string', default: '7391231' },
  bot: { type: 'string' },
  salvar: { type: 'boolean' }
}});
function natural(text, max) {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1 || n > max) throw Error('Número inválido: ' + text);
  return n;
}
const first = values.bot ? natural(values.bot, 10000) : 1;
const count = values.bot ? 1 : natural(values.total, 10000);
const seed = natural(values.seed, 0xffffffff);
const fps = 30, maxTicks = 15000;
const classNames = engine.heroes.map(h=>h.name);
const difficulties = ['Jornada','Cataclismo'];
const bosses = engine.stages.map(x=>x.boss);
const profiles = [
  { name: 'Iniciante', wait: 13, notice: .23, heal: .30, skill: .32, atk: .79, dash: .16, orbit: .10, kite: .28, hold: .82 },
  { name: 'Tático', wait: 7, notice: .65, heal: .40, skill: .83, atk: .98, dash: .70, orbit: .29, kite: .63, hold: .53 },
  { name: 'Veterano', wait: 4, notice: 1, heal: .51, skill: 1, atk: 1, dash: .98, orbit: .48, kite: .78, hold: .05 }
];
const clip = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const dx2 = (x, y) => x*x + y*y;
const len = (x, y) => Math.sqrt(dx2(x,y));
const dirs = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
function random(bot) {
  // Estado da IA separado do gerador do jogo para repetir uma partida por seu número.
  bot.rnd = (Math.imul(1664525, bot.rnd) + 1013904223) >>> 0;
  return bot.rnd / 4294967296;
}
function init(id) {
  const hero = (id - 1) % 3, profile = Math.floor((id-1)/3) % profiles.length;
  const gameSeed = ((seed + Math.imul(id, 2654435761)) >>> 0) || 1;
  const bot = { id, hero, profile, difficulty: Math.floor((id-1)/9) % 2, shopping: [], gameSeed, rnd: gameSeed ^ 0x6d2b79f5,
    frames: 0, next: 0, builds: [], started: 0, cleared: 0, outcome: '', error: '',
    input: { x:0, y:0, attack:false, skill:false, dash:false, heal:false } };
  bot.spin = random(bot) < .5 ? 1 : -1;
  bot.spacing = profiles[profile].kite * (.82 + random(bot)*.27);
  bot.s = create(hero, gameSeed, bot.difficulty);
  bot.s.silent = true;
  return bot;
}
function decide(bot) {
  const {s, input} = bot, {p} = s, policy = profiles[bot.profile];
  const wait = policy.wait + Math.floor(random(bot)*3);
  bot.next = bot.frames + wait;
  let focus = null, best = Infinity;
  for (const e of s.enemies) {
    const dist = dx2(e.x-p.x, e.y-p.y);
    if (dist < best) { best = dist; focus = e; }
  }
  const d = Math.sqrt(best);
  let vx = 0, vy = 0;
  if (focus) {
    const ex = (focus.x-p.x)/(d||1), ey = (focus.y-p.y)/(d||1);
    const desired = focus.r + p.range * (bot.hero === 0 ? .63 : bot.spacing);
    const close = clip((d - desired) / 23, -1, 1);
    if (random(bot) < .05) bot.spin *= -1;
    const side = policy.orbit * bot.spin;
    vx = ex*close - ey*side; vy = ey*close + ex*side;
    if (d < desired && bot.profile) {
      for (const e of s.enemies) {
        const x = p.x - e.x, y = p.y - e.y;
        const sq = dx2(x,y);
        if (sq > 0 && sq < 4800) { vx += x*13/sq; vy += y*13/sq; }
      }
    }
  }
  let drop = null, score = focus ? 105 : 600;
  for (const obj of s.drops) {
    const dd = len(obj.x-p.x, obj.y-p.y);
    if (obj.kind === 'heart' && p.hp > p.maxHp*.89) continue;
    const cost = dd * (obj.kind === 'heart' ? .56 : 2.7);
    if (cost < score) { score = cost; drop = obj; }
  }
  if (drop && (!focus || random(bot) < (drop.kind === 'heart' ? .9 : .45))) {
    vx = drop.x - p.x; vy = drop.y - p.y;
  }
  // Um jogador parado dentro do alcance pode atacar sem se deslocar.
  if (focus && d < focus.r + p.range - 1 && random(bot) < policy.hold) vx=vy=0;
  const size = len(vx,vy);
  if (size) { vx /= size; vy /= size; }
  // A IA considera as posições atuais e os avisos de ataque.
  const look = random(bot) < policy.notice;
  let threat = false, risky = false, imminent = false;
  if (look) for (const h of s.hazards) {
    if (inside(h,p.x,p.y,8)) { threat=true; if (h.delay < 9) imminent = true; }
    if (inside(h,p.x+vx*wait*4,p.y+vy*wait*4,8)) risky=true;
  }
  const dash = !p.dashCd && !p.inv && imminent && random(bot) < policy.dash;
  const edge = (p.x < 62 && vx<0) || (p.x > 578 && vx>0) || (p.y < 91 && vy<0) || (p.y>295 && vy>0);
  if (threat || risky || edge) {
    const dist = dash ? 60 : Math.max(22,wait*4);
    let max = -Infinity, sx=0, sy=0;
    for (const [x,y] of dirs) {
      const tx = clip(p.x+x*dist,53,587), ty = clip(p.y+y*dist,82,304);
      let merit = x*vx+y*vy + len(tx-p.x,ty-p.y)/dist;
      if (look) for (const h of s.hazards) {
        if (inside(h,tx,ty,9)) merit -= h.delay < 10 ? 14 : 6;
        if (inside(h,tx,ty,20)) merit -= 1.5;
      }
      if (focus && dx2(tx-focus.x,ty-focus.y) < (focus.r+9)**2) merit -= 2;
      if (tx < 55 || tx > 585 || ty < 84 || ty > 302) merit -= 1.5;
      if (merit > max) { max=merit; sx=x; sy=y; }
    }
    vx=sx; vy=sy;
  }
  input.x=vx; input.y=vy; input.dash=dash;
  input.attack=!!focus && random(bot)<policy.atk;
  input.skill=!!focus && !p.skillCd && d < focus.r + [125,999,225][bot.hero] && random(bot)<policy.skill;
  input.heal=p.potions>0 && p.hp < p.maxHp*policy.heal && random(bot) < policy.notice;
}
function validate(s) {
  const p=s.p;
  if (!(p.x >= 52.999 && p.x<=587.001 && p.y>=81.999 && p.y<=304.001)) throw Error('Posição do herói inválida');
  if (!(p.hp>=0 && p.hp<=p.maxHp+.001 && Number.isFinite(p.maxHp) && p.maxHp>0)) throw Error('Vida do herói inválida');
  if (!(s.gold>=0 && Number.isFinite(s.gold) && s.kills>=0 && p.potions>=0)) throw Error('Contador de recursos inválido');
  if (s.level!==s.bag.length+1 || !(s.p.potions<=5)) throw Error('Progressão ou estoque divergente');
  if ((s.phase==='lost') !== (p.hp===0)) throw Error('Vida e desfecho incompatíveis');
  if (s.phase==='choice' && (s.choices.length!==3 || s.enemies.length)) throw Error('Escolha de relíquia inconsistente');
  if (s.phase==='won' && (s.stats.bosses!==bosses.length || s.enemies.length)) throw Error('Vitória inválida');
  if (!(s.stage>=0 && s.stage<=2 && s.wave>=0 && s.wave<=2) && s.phase !== 'won') throw Error('Etapa inválida');
  for (const e of s.enemies) if (!Number.isFinite(e.x + e.y + e.hp + e.maxHp)) throw Error('Inimigo indefinido');
  for (const h of s.hazards) if (!Number.isFinite(h.x+h.y+h.delay+h.life)) throw Error('Área de dano inválida');
}
function cycle(bot) {
  const { s }=bot;
  if (s.phase==='choice') {
    if (bot.builds.length>=32 || !s.choices.length) throw Error('Tela de escolha travada');
    if (random(bot) < [.20,.65,1][bot.profile]) {
      const item = s.p.hp <= s.p.maxHp - 34 ? 'rest' : 'potion';
      if (buy(s,item)) bot.shopping.push(item);
    }
    const pick=Math.floor(random(bot)*s.choices.length);
    bot.builds.push(s.choices[pick].id);
    choose(s,pick);
    bot.next=bot.frames;
  } else if (s.phase==='play') {
    if (bot.frames>=bot.next) decide(bot);
    step(s,bot.input);
    bot.frames++;
    bot.input.dash=bot.input.skill=bot.input.heal=false;
  } else throw Error('Fase ausente ou inválida');
  validate(s);
  if (s.wave===2 && bot.started<=s.stage && s.enemies.some(e=>e.boss)) bot.started=s.stage+1;
  bot.cleared=s.stats.bosses;
  if (s.phase==='won') bot.outcome='vitoria';
  else if (s.phase==='lost') bot.outcome='derrota';
  else if (bot.frames>=maxTicks) bot.outcome='limite';

}
const fileHash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const motorHash=fileHash(require.resolve('../engine.js')), botHash=fileHash(__filename);
const start=performance.now();
const bots=Array.from({length:count},(_,i)=>init(first+i));
let active=[...bots];
while (active.length) {
  let n=0;
  for (const bot of active) {
    try {cycle(bot);}
    catch (error) {bot.outcome='falha';bot.error=error.message;}
    if (!bot.outcome) active[n++]=bot;
  }
  active.length=n;
}
const elapsed=performance.now()-start;
const sum=(list,f)=>list.reduce((s,b)=>s+f(b),0);
const tally=(list,f)=>Object.fromEntries([...new Set(list.map(f))].map(v=>[v,list.filter(b=>f(b)===v).length]));
const percent=(num,den)=>den?+(100*num/den).toFixed(2):null;
function stats(list) {
  const times=list.map(b=>b.frames/fps).sort((a,b)=>a-b);
  const quantile=p=>+(times[Math.ceil(p*times.length)-1]||0).toFixed(2);
  const wins=list.filter(b=>b.outcome==='vitoria').length;
  return {
    sessoes:list.length,vitorias:wins,derrotas:list.filter(b=>b.outcome==='derrota').length,
    vitoria_pct:percent(wins,list.length),mediana_s:quantile(.5),p95_s:quantile(.95)
  };
}
const statGroups={
  ...Object.fromEntries(classNames.map((name,i)=>[name,stats(bots.filter(b=>b.hero===i))])),
  ...Object.fromEntries(profiles.map(({name},i)=>[name,stats(bots.filter(b=>b.profile===i))])),
  Jornada:stats(bots.filter(b=>!b.difficulty)),
  Cataclismo:stats(bots.filter(b=>b.difficulty)),
  Geral:stats(bots)
};
const byBoss=bosses.map((name,i)=>{
  const reached=bots.filter(b=>b.started>i).length;
  const killed=bots.filter(b=>b.cleared>i).length;
  return {chefe:name,alcancaram:reached,superaram:killed,aprovacao_pct:percent(killed,reached)};
});
const timings={
  passos:sum(bots,b=>b.frames),segundos_reais:+(elapsed/1000).toFixed(2),
  passos_por_segundo:Math.round(sum(bots,b=>b.frames)*1000/elapsed),
  pico_rss_MiB:+(process.resourceUsage().maxRSS/1024).toFixed(2)
};
const outcomes=tally(bots,b=>b.outcome);
const failures=bots.filter(b=>b.outcome==='falha'||b.outcome==='limite');
// Repete, com eventos visuais ligados, uma partida de cada combinação.
const divergent=[];
const sample=bots.slice(0,18);
for(const b of sample) {
  if (b.outcome==='falha') continue;
  const other=init(b.id);other.s.silent=false;
  try {
    while(!other.outcome) cycle(other);
    const signature=t=>JSON.stringify([t.outcome,t.frames,t.s.stats,t.s.bag,t.s.gold,t.s.p]);
    if(signature(b)!==signature(other)) divergent.push(b.id);
  } catch {divergent.push(b.id);}
}
if(motorHash!==fileHash(require.resolve('../engine.js')) || botHash!==fileHash(__filename))
  throw Error('Código alterado durante o teste. Execute novamente.');
const report={
  motor_sha256:motorHash,simulador_sha256:botHash,node:process.version,
  semente:seed,total:count,primeiro_id:first,passos_por_segundo_virtual:fps,limite_por_sessao_s:maxTicks/fps,
  repeticoes:sample.filter(b=>b.outcome!=='falha').length,divergentes:divergent,
  processamento:timings,desfechos:outcomes,grupos:statGroups,
  perfis:profiles.map((profile,i)=>({
    perfil:profile.name,
    ...Object.fromEntries(classNames.map((name,h)=>[name,stats(bots.filter(b=>b.hero===h&&b.profile===i))]))
  })),
  compras:tally(bots.flatMap(b=>b.shopping),i=>i),
  combate:Object.fromEntries(Object.keys(bots[0].s.stats).map(k=>[k,sum(bots,b=>b.s.stats[k])])),
  chefes:byBoss,escolhas:tally(bots.flatMap(b=>b.builds),i=>i),
  exemplos_de_falhas:failures.slice(0,10).map(({id,error,outcome,frames})=>({id,error,outcome,frames}))
};
console.log(JSON.stringify({desfechos:outcomes,grupos:statGroups,chefes:byBoss,combate:report.combate,compras:report.compras,processamento:timings,divergentes:divergent,exemplos:report.exemplos_de_falhas},null,2));
if (count===1) console.log('IA',bots[0].id,'semente da campanha',bots[0].gameSeed,'opções',bots[0].builds);
if (count===10000 || values.salvar) {
  const save=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data);
  save('resultado.json',JSON.stringify(report,null,2)+'\n');
  const table=['id;semente;classe;perfil;modo;resultado;passos;abates;ouro;chefes_vencidos;dano_recebido;esquivas;pocoes;escolhas;compras;erro'];
  for(const b of bots) table.push([b.id,b.gameSeed,classNames[b.hero],profiles[b.profile].name,difficulties[b.difficulty],b.outcome,b.frames,b.s.kills,b.s.gold,b.cleared,b.s.stats.taken,b.s.stats.dashes,b.s.stats.potions,b.builds.join('|'),b.shopping.join('|'),b.error].join(';'));
  save('partidas.csv',table.join('\n')+'\n');
  const fmt=n=>n===null?'—':n.toLocaleString('pt-BR');
  const md=[
    '# Teste local de campanha','',
    '**'+fmt(count)+' campanhas** executadas com o mesmo motor de combate do jogo. Foram observadas '+fmt(outcomes.falha||0)+' falhas de execução ou de invariantes e '+fmt(outcomes.limite||0)+' partidas no limite de '+maxTicks/fps+' segundos simulados.','',
    '## Resultados por grupo','',
    '| Grupo | Partidas | Vitórias | Derrotas | Vitória (%) | Duração mediana (s) | P95 (s) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Object.entries(statGroups).map(([name,group])=>'| '+name+' | '+Object.values(group).map(fmt).join(' | ')+' |'),'',
    'Os recortes por classe, perfil e dificuldade usam as mesmas partidas. As durações incluem vitórias, derrotas e campanhas interrompidas. O P95 é o tempo de jogo em que 95% das sessões terminaram.','',
    '## Encontros','',
    '| Chefe | Chegaram ao chefe | Venceram o chefe | Vitórias no encontro (%) |','| --- | ---: | ---: | ---: |',
    ...byBoss.map(b=>'| '+b.chefe+' | '+[b.alcancaram,b.superaram,b.aprovacao_pct].map(fmt).join(' | ')+' |'),'',
    'Os percentuais consideram apenas as campanhas que alcançaram cada encontro. Os bots que chegam ao terceiro chefe já venceram os dois anteriores.','',
    '## Método e limites','',
    'Cada agente recebeu uma campanha isolada em memória. O Node.js avançou as sessões ativas em rodízio, com 30 passos por segundo virtual. As escolhas de aprimoramentos foram aleatórias. O perfil iniciante demora de 13 a 15 passos para reagir, o tático de 7 a 9 e o veterano de 4 a 6. Os agentes variam o uso de poções, esquivas, habilidades, distância de ataque e atenção aos avisos de dano.','',
    'A cada passo, o simulador verifica limites de posição, vida, recursos, evolução da campanha e valores numéricos dos inimigos e ataques. Também detecta exceções, ciclos de escolha e excesso de tempo.','',
    'O simulador desliga a emissão de efeitos visuais e repete '+report.repeticoes+' sessões com esses eventos ligados. Foram observadas '+divergent.length+' divergências de resultado, duração, recursos, estatísticas ou estado final do herói. A medição de tempo cobre somente as campanhas iniciais.','',
    'O teste mede as decisões e a lógica da campanha em um processo local. Não estima quantas pessoas podem se conectar a um servidor nem mede renderização, áudio, rede ou comportamento de jogadores humanos.','',
    '## Reprodução','',
    'Na pasta Jogo, com Node.js '+process.version+', execute `node testes/bots.cjs --total '+count+' --seed '+seed+'`. Para repetir somente uma partida, use `node testes/bots.cjs --bot '+(failures[0]?.id||first)+' --seed '+seed+'`.','',
    'A execução realizou '+fmt(timings.passos)+' passos em '+fmt(timings.segundos_reais)+' s de relógio, com pico de memória do processo de '+fmt(timings.pico_rss_MiB)+' MiB. O tempo de execução e o pico de memória dependem da máquina.','',
    'Consulte os [resultados individuais](partidas.csv) e o [resumo com identificadores do código](resultado.json).',''
  ];
  save('RELATORIO.md',md.join('\n'));
}
if(failures.length || divergent.length) process.exitCode=1;
