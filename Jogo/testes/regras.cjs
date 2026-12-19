// Testes reproduzíveis, sem DOM, temporizadores ou acesso à rede.
// Execute a partir de Jogo com node --test testes/regras.cjs
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { create, step, choose, buy, inside, heroes, stages, bounds } = require('../engine.js');

const clone = state => JSON.parse(JSON.stringify(state));

// Cada cenário começa com inimigos reais do motor. Aqui só fixamos as
// condições que antecedem o evento sob teste (distância, vida ou recarga).
function encounter(hero = 0) {
  const s = create(hero, 101);
  s.enemies.length = 2;
  for (const [i, e] of s.enemies.entries()) {
    Object.assign(e, {
      x: s.p.x - (i + 1) * 35, y: s.p.y,
      hp: 2000, maxHp: 2000, cd: 200, speed: 0
    });
  }
  return s;
}

function trap(s, delay = 0) {
  const h = {
    x: s.p.x, y: s.p.y, r: 25, shape: 'circle', source: s.enemies[0].id,
    damage: 10, life: 3, lasting: 3, delay, total: delay
  };
  s.hazards.push(h);
  return h;
}

// Acelera a progressão sem alterar o motor nem pular transições de fase.
function clearWave(s) {
  assert.equal(s.phase, 'play');
  const { kills, gold } = s;
  const n = s.enemies.length;
  assert.ok(n > 0);
  for (const e of s.enemies) Object.assign(e, {hp: 1, x: s.p.x + 10, y: s.p.y});
  assert.equal(s.p.skillCd, 0);
  step(s, {skill: true});
  assert.equal(s.kills, kills + n);
  assert.equal(s.enemies.length, 0);
  assert.equal(s.drops.length, 0);
  assert.ok(s.gold > gold);
}

function shop() {
  const s = create(1, 421);
  clearWave(s);
  assert.equal(s.phase, 'choice');
  return s;
}

test('Retomar um salvamento JSON durante um ataque reproduz o estado e os próximos eventos', () => {
  for (let h = 0; h < heroes.length; h++) {
    const live = encounter(h);
    trap(live, 4);
    step(live, {attack: true});
    const resumed = clone(live);
    assert.notEqual(resumed.p, live.p);
    for (let i = 0; i < 70; i++) {
      const input = {attack: true, x: i % 3 - 1, y: i % 7 ? 0 : 1, skill: i === 12, dash: i === 23};
      step(live, input);
      step(resumed, input);
    }
    assert.deepEqual(resumed, live);
  }
});

test('O modo dos bots só desliga efeitos, sem interferir nos resultados de combate', () => {
  const a = encounter(2), b = clone(a);
  b.silent = true;
  for (let t = 0; t < 120; t++) {
    const input = { attack: true, skill: t === 3, x: t % 2 ? -1 : 1 };
    step(a, input);
    step(b, input);
    assert.equal(b.events.length, 0);
    const { events, ...visible } = a;
    const { events: hidden, silent, ...simulated } = b;
    assert.deepEqual(simulated, visible);
  }
});

test('Movimento diagonal é normalizado e a esquiva respeita as bordas e a recarga', () => {
  const a = encounter(), b = clone(a);
  const {x, y} = a.p;
  step(a, {x: 1});
  step(b, {x: 1, y: 1});
  const displacement = Math.hypot(b.p.x - x, b.p.y - y);
  assert.ok(Math.abs(displacement - (a.p.x - x)) < 1e-8);
  for (const sign of [-1, 1]) {
    const s = encounter();
    const wallX = sign > 0 ? bounds.right : bounds.left;
    const wallY = sign > 0 ? bounds.bottom : bounds.top;
    Object.assign(s.p, {x: wallX - sign, y: wallY - sign});
    for (let i = 0; i < 3; i++) step(s, {x: sign, y: sign, dash: true});
    assert.equal(s.p.x, wallX);
    assert.equal(s.p.y, wallY);
    assert.equal(s.stats.dashes, 1);
  }
});

test('Arqueira ataca o alvo mais próximo, respeita alcance e aguarda a recarga', () => {
  const s = encounter(1);
  const [near, far] = s.enemies;
  s.p.range = 1;
  step(s, {attack: true});
  assert.equal(s.stats.damage, 0);
  s.p.range = heroes[1].range;
  step(s, {attack: true});
  const damage = s.stats.damage;
  assert.ok(damage > 0);
  assert.equal(near.hp, near.maxHp - damage);
  assert.equal(far.hp, far.maxHp);
  assert.ok(s.p.attackCd > 1);
  step(s, {attack: true});
  assert.equal(s.stats.damage, damage);
});

test('Especial do paladino protege de dano, da arqueira atinge longe e da feiticeira congela', () => {
  const shield = encounter(0);
  trap(shield);
  step(shield, {skill: true});
  assert.equal(shield.p.hp, shield.p.maxHp);
  assert.ok(shield.p.inv > 0);
  const volley = encounter(1);
  volley.enemies[1].x = bounds.right;
  assert.ok(bounds.right - volley.p.x > volley.p.range + volley.enemies[1].r);
  step(volley, {skill: true});
  assert.ok(volley.enemies.every(e => e.hp < e.maxHp));
  const freeze = encounter(2);
  step(freeze, {skill: true});
  assert.ok(freeze.enemies.every(e => e.freeze > 0));
  const damage = freeze.stats.damage;
  step(freeze, {skill: true});
  assert.equal(freeze.stats.damage, damage);
  assert.equal(freeze.stats.skills, 1);
});

test('A área de dano considera bordas, comprimento, direção e margem', () => {
  const beam = {shape:'line', x:20, y:40, r:5, ux:0, uy:-1, len:30};
  assert.ok(inside(beam, 25, 10));
  assert.ok(!inside(beam, 25, 9));
  assert.ok(!inside(beam, 20, 41));
  assert.ok(!inside(beam, 26, 30));
  assert.ok(inside(beam, 26, 30, 1));
  const circle = {shape:'circle', x:20, y:40, r:5};
  assert.ok(inside(circle, 23, 44));
  assert.ok(!inside(circle, 24, 44));
});

test('O aviso não causa dano e ataques simultâneos respeitam invulnerabilidade', () => {
  const s = encounter();
  const h = trap(s, 3);
  trap(s, 3);
  for (let i = 0; i < h.total; i++) {
    step(s);
    assert.equal(s.p.hp, s.p.maxHp);
  }
  step(s);
  const remaining = s.p.hp;
  assert.ok(remaining < s.p.maxHp);
  assert.equal(s.events.filter(e => e.type === 'hurt').length, 1);
  step(s);
  assert.equal(s.p.hp, remaining);
  assert.equal(s.stats.taken, s.p.maxHp - remaining);
});

test('Derrubar o atacante cancela a ameaça e o excesso de dano não infla a pontuação', () => {
  const s = encounter(1);
  s.enemies[0].hp = 1;
  trap(s);
  step(s, {attack: true});
  assert.equal(s.kills, 1);
  assert.equal(s.stats.damage, 1);
  assert.equal(s.hazards.length, 0);
  assert.equal(s.stats.taken, 0);
});

test('Poção não é desperdiçada com vida cheia e a cura não ultrapassa o máximo', () => {
  const s = encounter();
  const initial = s.p.potions;
  step(s, {heal: true});
  assert.equal(s.p.potions, initial);
  s.p.hp--;
  step(s, {heal: true});
  assert.equal(s.p.hp, s.p.maxHp);
  assert.equal(s.p.potions, initial - 1);
  assert.equal(s.stats.healed, 1);
  s.p.potions = 0;
  s.p.hp--;
  step(s, {heal: true});
  assert.equal(s.p.hp, s.p.maxHp - 1);
});

test('Loja exige intervalo e saldo. Descanso e estoque cheio não cobram duas vezes', () => {
  const locked = encounter();
  locked.gold = 500;
  assert.equal(buy(locked, 'potion'), false);
  assert.equal(locked.gold, 500);
  const s = shop();
  s.gold = 0;
  assert.equal(buy(s, 'potion'), false);
  s.gold = 1000;
  assert.equal(buy(s, 'rest'), false);
  s.p.hp--;
  assert.ok(buy(s, 'rest'));
  assert.equal(s.p.hp, s.p.maxHp);
  assert.ok(s.gold < 1000);
  const old = s.gold;
  assert.equal(buy(s, 'rest'), false);
  assert.equal(s.gold, old);
  for (let i = 0; i < 10; i++) {
    const before = clone(s);
    if (!buy(s, 'potion')) {
      assert.deepEqual(s, before);
      assert.ok(s.gold > 0 && i > 0);
      return;
    }
    assert.ok(s.gold < before.gold);
    assert.equal(s.p.potions, before.p.potions + 1);
  }
  assert.fail('O estoque não atingiu um limite');
});

test('Escolha de relíquia restaura a partida uma única vez, inclusive após recarregar', () => {
  const s = shop();
  assert.equal(new Set(s.choices.map(r => r.id)).size, 3);
  const save = clone(s);
  step(s, {skill: true, attack: true});
  assert.equal(choose(s, -1), false);
  assert.deepEqual(s, save);
  const id = s.choices[1].id;
  assert.ok(choose(s, 1));
  assert.ok(choose(save, 1));
  assert.deepEqual(s, save);
  assert.equal(s.bag.at(-1), id);
  assert.equal(s.level, 2);
  assert.equal(s.phase, 'play');
  assert.equal(choose(s, 1), false);
  assert.equal(s.bag.length, 1);
});

test('Cada chefe avisa antes do especial e invoca reforços apenas uma vez', () => {
  const s = create(0, 109);
  for (let stage = 0; stage < stages.length; stage++) {
    for (let wave = 0; wave < 2; wave++) {
      clearWave(s);
      assert.ok(choose(s, 0));
    }
    const boss = s.enemies[0];
    assert.ok(boss.boss);
    boss.cd = 1;
    step(s);
    assert.ok(s.events.some(e => e.type === 'warn'));
    assert.ok(s.hazards.some(h => h.delay > 0 && h.source === boss.id));
    boss.hp = Math.floor(boss.maxHp * .4);
    step(s);
    assert.ok(s.events.some(e => e.type === 'summon'));
    const count = s.enemies.length;
    assert.ok(count > 1);
    step(s);
    assert.equal(s.enemies.length, count);
    assert.ok(!s.events.some(e => e.type === 'summon'));
    clearWave(s);
    if (stage + 1 < stages.length) assert.ok(choose(s, 0));
  }
  assert.equal(s.phase, 'won');
  assert.equal(s.stats.bosses, stages.length);
  const victory = clone(s);
  step(s, {attack: true});
  assert.deepEqual(s, victory);
});

test('Morte termina a partida e bloqueia tentativas de cura ou compra', () => {
  const s = encounter();
  s.p.hp = 1;
  trap(s);
  step(s);
  assert.equal(s.phase, 'lost');
  assert.equal(s.p.hp, 0);
  const lost = clone(s);
  step(s, {heal: true, dash: true});
  assert.equal(choose(s, 0), false);
  assert.equal(buy(s, 'rest'), false);
  assert.deepEqual(s, lost);
});
