// Servidor efêmero de testes, somente em loopback e com duas contas fictícias.
const fs=require('node:fs'),http=require('node:http'),{db,partyRequest,vaultRequest}=require('./teste_salas.cjs')
const root='http://127.0.0.1:'
const server=http.createServer(async(req,res)=>{
 const base=root+server.address().port
 if(req.url==='/'){
  res.setHeader('content-type','text/html; charset=utf-8')
  return res.end(fs.readFileSync(__dirname+'/Idle.html','utf8').replace('https://eclipse-idle-liga.nearbyflour8.chatgpt.site',base).replace('bootLogin()\n</script>', "bootLogin()\nownsGame=true;enterGame({name:'Teste',hero:0,uid:'teste'})\n</script>"))
 }
 if(['/grupo','/cofre'].includes(req.url)){
  let body=''
  for await(const msg of req)body+=msg
  const id=req.headers['x-test']
  const handle=req.url==='/grupo'?partyRequest:vaultRequest
  const result=await handle(new Request(base+req.url,{method:req.method,body:body||undefined,headers:{
   origin:req.headers.origin,'content-type':'application/json','oai-authenticated-user-id':id
  }}),db,Date.now())
  res.writeHead(result.status,{'Content-Type':'application/json'})
  return res.end(await result.text())
 }
 res.writeHead(401,{'Content-Type':'application/json'})
 res.end('{"login":true}')
})
server.listen(0,'127.0.0.1',()=>console.log(root+server.address().port))
