import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('.'); const port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.css':'text/css'};
http.createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(pathname==='/')pathname='/README.html';let file=path.resolve(root,'.preview'+pathname);if(!file.startsWith(path.resolve(root,'.preview')))throw new Error('bad path');let data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end('Preview asset not found. Run npm run build:mock first.')}}).listen(port,()=>console.log(`Preview: http://localhost:${port}`));
