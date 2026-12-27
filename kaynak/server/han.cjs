// Node 22.13+ standalone room. This file must never enter the client bundle.
const {DatabaseSync}=require('node:sqlite');
const {randomBytes,createHash}=require('node:crypto');
const hash=s=>createHash('sha256').update(s).digest('hex');
const catalog=['Kızıl Kor','Ay Taşı','Gece Kanadı','Altın Yele'];
function openHan(path){
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA foreign_keys=ON;PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS hero(id INTEGER PRIMARY KEY,name TEXT UNIQUE NOT NULL,secret TEXT UNIQUE NOT NULL,
 coins INTEGER NOT NULL CHECK(coins BETWEEN 0 AND 1000000000),guild TEXT,active INTEGER);
 CREATE TABLE IF NOT EXISTS guild(name TEXT PRIMARY KEY,leader INTEGER UNIQUE REFERENCES hero);
 CREATE TABLE IF NOT EXISTS seal(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES hero,kind INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS sale(id INTEGER PRIMARY KEY AUTOINCREMENT,item INTEGER REFERENCES seal,seller INTEGER REFERENCES hero,
 price INTEGER NOT NULL CHECK(price BETWEEN 1 AND 1000000),buyer INTEGER REFERENCES hero,state TEXT DEFAULT 'open');
 CREATE UNIQUE INDEX IF NOT EXISTS escrow ON sale(item) WHERE state='open';
 CREATE TABLE IF NOT EXISTS wins(round TEXT PRIMARY KEY,w INTEGER REFERENCES hero,l INTEGER REFERENCES hero,day TEXT, UNIQUE(w,l,day));
 CREATE TABLE IF NOT EXISTS receipt(hero INTEGER,nonce TEXT,PRIMARY KEY(hero,nonce));`);
 const run=(sql,...v)=>db.prepare(sql).run(...v),all=(sql,...v)=>db.prepare(sql).all(...v);
 const one=(sql,...v)=>db.prepare(sql).get(...v);
 function transaction(fn){
  db.exec('BEGIN IMMEDIATE');
  try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}
 }
 function issue(name,coins,kind){
  if(!/^[\p{L}\p{N}_-]{1,16}$/u.test(name)||!Number.isSafeInteger(coins)||!catalog[kind]||!Number.isInteger(kind))throw Error('Geçersiz karakter');
  const key=randomBytes(32).toString('hex');
  transaction(()=>{
   const id=run('INSERT INTO hero(name,secret,coins) VALUES(?,?,?)',name,hash(key),coins).lastInsertRowid;
   run('INSERT INTO seal(owner,kind) VALUES(?,?)',id,kind);
  });return key
 }
 function login(name,key){
  if(typeof key!=='string'||key.length!==64)return;
  return one('SELECT id,guild FROM hero WHERE name=? AND secret=?',name,hash(key))
 }
 function snapshot(id){
  const hero=one('SELECT name,coins,guild,active FROM hero WHERE id=?',id);
  return {hero,catalog,bag:all("SELECT id,kind FROM seal WHERE owner=? AND id NOT IN (SELECT item FROM sale WHERE state='open')",id),
   shop:all("SELECT s.id,s.price,h.name,k.kind,s.seller=? mine FROM sale s JOIN hero h ON h.id=s.seller JOIN seal k ON k.id=s.item WHERE s.state='open' ORDER BY s.price,s.id",id),
   history:all("SELECT s.price,k.kind,s.seller=? sold FROM sale s JOIN seal k ON k.id=s.item WHERE s.state='sold' AND (seller=? OR buyer=?) ORDER BY s.id DESC LIMIT 12",id,id,id),
   ranks:all('SELECT h.name,count(*) score FROM wins JOIN hero h ON h.id=w GROUP BY w ORDER BY score DESC,h.name LIMIT 20'),
   guilds:all('SELECT guild name,count(*) score FROM hero WHERE guild IS NOT NULL GROUP BY guild ORDER BY score DESC,name LIMIT 20'),
   roster:all('SELECT h.name,g.leader=h.id lead FROM hero h JOIN guild g ON h.guild=g.name WHERE h.guild=? ORDER BY lead DESC,h.name',hero.guild)}
 }
 function trade(id,{mode,item,price,nonce}){
  if(!Number.isSafeInteger(item)||item<=0||typeof nonce!=='string'||!/^[a-z0-9-]{16,64}$/i.test(nonce))throw Error();
  transaction(()=>{
   if(!run('INSERT OR IGNORE INTO receipt VALUES(?,?)',id,nonce).changes)return;
   if(mode==='sell'||mode==='wear'){
    if(!one("SELECT 1 FROM seal WHERE owner=? AND id=? AND NOT EXISTS(SELECT 1 FROM sale WHERE item=? AND state='open')",id,item,item))throw Error();
    if(mode==='wear')return run('UPDATE hero SET active=? WHERE id=?',item,id);
    if(!Number.isSafeInteger(price)||price<1||price>1000000)throw Error();
    run('UPDATE hero SET active=NULL WHERE id=? AND active=?',id,item);
    return run('INSERT INTO sale(item,seller,price) VALUES(?,?,?)',item,id,price)
   }
   const s=one("SELECT * FROM sale WHERE id=? AND state='open'",item);
   if(!s)throw Error();
   if(mode==='cancel'&&s.seller===id)return run("UPDATE sale SET state='closed' WHERE id=?",item);
   if(mode!=='buy'||s.seller===id||price!==s.price)throw Error();
   if(!run('UPDATE hero SET coins=coins-? WHERE id=? AND coins>=?',price,id,price).changes)throw Error();
   run('UPDATE hero SET coins=coins+? WHERE id=?',price,s.seller);
   if(!run('UPDATE seal SET owner=? WHERE id=? AND owner=?',id,s.item,s.seller).changes)throw Error();
   run("UPDATE sale SET state='sold',buyer=? WHERE id=?",id,item)
  })
 }
 function guild(id,action,name){
  return transaction(()=>{
   const h=one('SELECT guild FROM hero WHERE id=?',id);
   if(action==='leave'){
    if(!h.guild)throw Error();
    if(one('SELECT 1 FROM guild WHERE leader=?',id)){
     const next=one('SELECT id FROM hero WHERE guild=? AND id<>? ORDER BY id LIMIT 1',h.guild,id);
     if(next)run('UPDATE guild SET leader=? WHERE name=?',next.id,h.guild);
     else run('DELETE FROM guild WHERE name=?',h.guild)
    }
    return run('UPDATE hero SET guild=NULL WHERE id=?',id)
   }
   if(h.guild||!name)throw Error();
   if(action==='create')run('INSERT INTO guild VALUES(?,?)',name,id);
   else if(action!=='join'||!one('SELECT 1 FROM guild WHERE name=?',name)||one('SELECT count(*) n FROM hero WHERE guild=?',name).n>=30)throw Error();
   run('UPDATE hero SET guild=? WHERE id=?',name,id)
  })
 }
 return {issue,login,snapshot,trade,guild,close:()=>db.close(),
 title:id=>catalog[one('SELECT kind FROM hero JOIN seal ON seal.id=active AND owner=hero.id WHERE hero.id=?',id)?.kind]||'',
 win:(round,w,l)=>{if(w&&l&&w!==l)run("INSERT OR IGNORE INTO wins VALUES(?,?,?,date('now'))",round,w,l)}}
}
module.exports={openHan};
if(require.main===module){
 const [file,name,coins,kind]=process.argv.slice(2);
 if(!file||!name)throw Error('Veritabanı ve karakter gerekli');
 const db=openHan(file);console.log(db.issue(name,Number(coins),Number(kind)));db.close()
}
