import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const db=new DatabaseSync(process.env.REVIEWS_DB||'reviews.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY,alias TEXT,rating INTEGER,review TEXT,approved INTEGER DEFAULT 0)');
const [cmd,id]=process.argv.slice(2);
if(cmd==='pending')console.log(JSON.stringify(db.prepare('SELECT * FROM reviews WHERE approved=0').all(),null,2));
else if(cmd==='approve')db.prepare('UPDATE reviews SET approved=1 WHERE id=?').run(Number(id));
else if(cmd==='remove')db.prepare('DELETE FROM reviews WHERE id=?').run(Number(id));
else {
const hits=new Map();
setInterval(()=>hits.clear(),60000).unref();
createServer(async(req,res)=>{
const finish=(code,body='',type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(body)};
try{
 const path=req.url.split('?')[0];
 if(path==='/api/reviews'){
 if(req.method==='GET')return finish(200,JSON.stringify(db.prepare('SELECT alias,rating,review FROM reviews WHERE approved=1 ORDER BY id DESC LIMIT 50').all()));
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return finish(400);
 const ip=req.socket.remoteAddress;hits.set(ip,(hits.get(ip)||0)+1);if(hits.get(ip)>10)return finish(429);
 let raw='';req.setEncoding('utf8');for await(const chunk of req){raw+=chunk;if(raw.length>4096)return finish(413)}
 const {alias,rating,review}=JSON.parse(raw);
 if(typeof alias!=='string'||!alias.trim()||alias.length>40||typeof review!=='string'||review.trim().length<5||review.length>500||!Number.isInteger(rating)||rating<1||rating>5)return finish(400);
 db.prepare('INSERT INTO reviews(alias,rating,review) VALUES(?,?,?)').run(alias.trim(),rating,review.trim());return finish(201,'{}')
 }
 const file=path==='/'?'/index.html':path;
 if(!/^\/(index\.html|styles\.css|app\.js|extras\.js|img\/[a-z0-9-]+\.(webp|svg))$/.test(file))return finish(404);
 finish(200,readFileSync(new URL('.'+file,import.meta.url)),{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',webp:'image/webp',svg:'image/svg+xml'}[file.split('.').pop()])
}catch{finish(400)}
}).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1')
}
