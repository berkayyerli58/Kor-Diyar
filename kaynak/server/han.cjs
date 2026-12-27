// Node 22.13+ standalone room. This file must never enter the client bundle.
const {DatabaseSync}=require('node:sqlite');
const {randomBytes,createHash}=require('node:crypto');
const hash=s=>createHash('sha256').update(s).digest('hex');
const catalog=['Kızıl Kor','Ay Taşı','Gece Kanadı','Altın Yele'];
function openHan(path,clock=Date.now){
 const hours=[6,12,24,48,72];
 const stock=[250,300,450,500];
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
 CREATE TABLE IF NOT EXISTS listing(saleId INTEGER PRIMARY KEY REFERENCES sale,stall TEXT,expires INTEGER);
 CREATE INDEX IF NOT EXISTS sale_due ON listing(expires);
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
 // Legacy open listings have no deadline. Closed items immediately return to the owner's bag.
 function expire(){run("UPDATE sale SET state='expired' WHERE state='open' AND id IN (SELECT saleId FROM listing WHERE expires<=?)",clock())}
 function snapshot(id){
  expire();
  const hero=one('SELECT name,coins,guild,active FROM hero WHERE id=?',id);
  return {hero,catalog,stock,hours,now:clock(),
   expired:all("SELECT k.kind,s.price FROM sale s JOIN seal k ON k.id=s.item WHERE s.state='expired' AND s.seller=? ORDER BY s.id DESC LIMIT 10",id),
   bag:all("SELECT id,kind FROM seal WHERE owner=? AND id NOT IN (SELECT item FROM sale WHERE state='open')",id),
   shop:all("SELECT s.id,s.price,h.name,k.kind,l.expires,l.stall,s.seller=? mine FROM sale s LEFT JOIN listing l ON l.saleId=s.id JOIN hero h ON h.id=s.seller JOIN seal k ON k.id=s.item WHERE s.state='open' ORDER BY s.price,s.id",id),
   history:all("SELECT s.price,k.kind,s.seller=? sold FROM sale s JOIN seal k ON k.id=s.item WHERE s.state IN ('sold','store') AND (seller=? OR buyer=?) ORDER BY s.id DESC LIMIT 12",id,id,id),
   ranks:all('SELECT h.name,count(*) score FROM wins JOIN hero h ON h.id=w GROUP BY w ORDER BY score DESC,h.name LIMIT 20'),
   guilds:all('SELECT guild name,count(*) score FROM hero WHERE guild IS NOT NULL GROUP BY guild ORDER BY score DESC,name LIMIT 20'),
   roster:all('SELECT h.name,g.leader=h.id lead FROM hero h JOIN guild g ON h.guild=g.name WHERE h.guild=? ORDER BY lead DESC,h.name',hero.guild)}
 }
 function trade(id,{mode,item,price,nonce,stall="",duration=24}){
  if(!Number.isSafeInteger(item)||item<=0||typeof nonce!=='string'||!/^[a-z0-9-]{16,64}$/i.test(nonce))throw Error();
  transaction(()=>{
   if(!run('INSERT OR IGNORE INTO receipt VALUES(?,?)',id,nonce).changes)return;
   expire();
   if(mode==='store'){
    if(!catalog[item-1]||price!==stock[item-1])throw Error();
    if(!run('UPDATE hero SET coins=coins-? WHERE id=? AND coins>=?',price,id,price).changes)throw Error();
    const seal=run('INSERT INTO seal(owner,kind) VALUES(?,?)',id,item-1).lastInsertRowid;
    return run("INSERT INTO sale(item,price,buyer,state) VALUES(?,?,?,'store')",seal,price,id)
   }
   if(mode==='sell'||mode==='wear'){
    if(!one("SELECT 1 FROM seal WHERE owner=? AND id=? AND NOT EXISTS(SELECT 1 FROM sale WHERE item=? AND state='open')",id,item,item))throw Error();
    if(mode==='wear')return run('UPDATE hero SET active=? WHERE id=?',item,id);
    if(!Number.isSafeInteger(price)||price<1||price>1000000)throw Error();
    run('UPDATE hero SET active=NULL WHERE id=? AND active=?',id,item);
    if(!hours.includes(duration)||typeof stall!=='string'||!/^[\p{L}\p{N} +.-]{0,24}$/u.test(stall))throw Error();
    const saleId=run('INSERT INTO sale(item,seller,price) VALUES(?,?,?)',item,id,price).lastInsertRowid;
    return run('INSERT INTO listing VALUES(?,?,?)',saleId,stall.trim(),clock()+duration*3600000)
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
 const bazaarId=process.env.KD_TEST_BAZAAR==='1'?transaction(()=>{
  db.exec('CREATE TABLE IF NOT EXISTS bazaar(id INTEGER PRIMARY KEY, room TEXT, data TEXT)');
  run("INSERT OR IGNORE INTO bazaar VALUES(1,?,'{}')",randomBytes(12).toString('hex'));
  return one('SELECT room FROM bazaar WHERE id=1').room
 }):null;
 function bazaar(actor,cmd){
  if(!bazaarId)throw Error('Pazar kapalı.');
  return transaction(()=>{
   const state=JSON.parse(one('SELECT data FROM bazaar WHERE id=1').data);
   const out=require('../src/bazaar.cjs')(state,String(actor),one('SELECT name FROM hero WHERE id=?',actor).name,cmd,clock());
   if(cmd.op!=='view')run('UPDATE bazaar SET data=? WHERE id=1',JSON.stringify(state));
   return out;
  })
 }
 return {bazaar,bazaarId,issue,login,snapshot,trade,guild,close:()=>db.close(),
 title:id=>catalog[one('SELECT kind FROM hero JOIN seal ON seal.id=active AND owner=hero.id WHERE hero.id=?',id)?.kind]||'',
 win:(round,w,l)=>{if(w&&l&&w!==l)run("INSERT OR IGNORE INTO wins VALUES(?,?,?,date('now'))",round,w,l)}}
}
module.exports={openHan};
if(require.main===module){
 const [file,name,coins,kind]=process.argv.slice(2);
 if(!file||!name)throw Error('Veritabanı ve karakter gerekli');
 const db=openHan(file);console.log(db.issue(name,Number(coins),Number(kind)));db.close()
}
