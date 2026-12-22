const assert=require('node:assert/strict'),fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
let serial=0,chance=0
const uid=()=>String(++serial)
const {Cofre,settleParty}=new Function('uid','roll',read('torneio.js')+'\n'+read('cofre.js')+'\n'+read('salas.js')+'\nreturn {Cofre,settleParty}')(uid,()=>chance)
const {db}=require('./teste_salas.cjs')
const name='Conselho'
const load=()=>JSON.parse(db.prepare('SELECT data FROM vaults WHERE alias=?').bind(name).first().data)
async function run(){
 const v=Cofre.starter(0,uid)
 v.account=name
 db.prepare('INSERT INTO vaults(player,alias,rev,data) VALUES(?,?,1,?)').bind(name,name,JSON.stringify(v)).run()
 const expected=[['Náuria',4,3],['Varkor',0,0],['Orryx',2,4]]
 const names=new Set()
 for(let i=0;i<3;i++){
  const day=21000+i,now=day*86400000,game={party:[{name}],mode:'boss',floor:0,day}
  chance=[.42,.08,.079][i]
  await Promise.all(['salaA','salaB'].map(code=>settleParty(db,game,code+i,now)))
  const saved=load(),t=saved.items.at(-1),q=i+2
  assert.equal(saved.items.length,6+i)
  assert.equal(saved.shards,8+12*(i+1))
  const [boss,slot,trait]=expected[i]
  assert.equal(Cofre.relicFor(day+3).boss,boss)
  assert(t.source.includes(boss))
  assert.equal(t.q,q)
  assert.equal(t.slot,slot)
  assert.deepEqual(Cofre.affix(t),[trait,2+q])
  assert.equal(Cofre.power(t),Cofre.power(Cofre.make(slot,q,uid())))
  names.add(Cofre.itemLabel(t))
  assert(saved.receipt.loot.includes(Cofre.itemLabel(t)))
  assert(saved.receipt.loot.includes(Cofre.names[q]))
  const change=op=>Cofre.change(saved,{op,id:t.id,price:500},now)
  change('list')
  assert.throws(()=>change('equip'),/reserva/)
  change('cancel')
  change('equip')
  assert.equal(Cofre.enchants(saved)[trait],2+q)
  assert.throws(()=>change('list'),/guardada/)
  change('upgrade')
  assert.equal(t.plus,1)
  assert.equal(Cofre.itemLabel(t),Cofre.relicFor(day).name)
 }
 assert.equal(names.size,3)
 console.log('OK · rotação, raridades, uma relíquia por dia, reserva, equipamento e melhoria')
}
run().catch(e=>{console.error(e);process.exitCode=1})
