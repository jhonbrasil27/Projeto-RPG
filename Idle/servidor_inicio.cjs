// Mesma entrada do site, banco e identidades de navegador descartáveis.
const {fixture}=require('./teste_perfil.cjs'),fs=require('node:fs'),http=require('node:http')
let app,base
const server=http.createServer(async(req,res)=>{
 const headers=new Headers(req.headers)
 headers.delete('oai-authenticated-user-id')
 if(headers.has('x-ficticio'))headers.set('oai-authenticated-user-id',headers.get('x-ficticio'))
 let data=''
 for await(const chunk of req)data+=chunk
 const r=await app.fetch(new Request(base+req.url,{method:req.method,headers,body:data||undefined}))
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
})
server.listen(0,'127.0.0.1',()=>{
 base='http://127.0.0.1:'+server.address().port
 app=fixture(fs.readFileSync(__dirname+'/Idle.html','utf8').replace('https://eclipse-idle-liga.nearbyflour8.chatgpt.site',base))
 console.log(base)
})
