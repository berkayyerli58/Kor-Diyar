const test=require('node:test'),assert=require('node:assert/strict');
const {openHan}=require('../server/han.cjs');
const nonce=()=>crypto.randomUUID();
test('Timed stalls release the seal and reject stale buyers even without a refresh',t=>{
 let now=1000;
 const d=openHan(':memory:',()=>now);t.after(()=>d.close());
 const a=d.login('Berkay',d.issue('Berkay',500,0)).id,b=d.login('Ece',d.issue('Ece',500,1)).id;
 const item=d.snapshot(a).bag[0].id;
 const post={mode:'sell',item,price:80,nonce:nonce(),stall:'Kor Pazarı',duration:6};
 assert.throws(()=>d.trade(a,{...post,duration:0}));
 assert.throws(()=>d.trade(a,{...post,stall:'<i>'}));
 d.trade(a,post);
 const s=d.snapshot(b).shop[0];
 assert.equal(s.stall,post.stall);assert.equal(s.expires,now+21600000);
 now=s.expires;
 assert.throws(()=>d.trade(b,{mode:'buy',item:s.id,price:s.price,nonce:nonce()}));
 assert.equal(d.snapshot(a).bag[0].id,item);assert.equal(d.snapshot(b).hero.coins,500);
 assert.equal(d.snapshot(a).expired.length,1);
});
test('Server prices and replay protection on cosmetic purchases',t=>{
 const d=openHan(':memory:');t.after(()=>d.close());
 const a=d.login('Ece',d.issue('Ece',300,1)).id;
 const buy={mode:'store',item:1,price:250,nonce:nonce()};
 assert.throws(()=>d.trade(a,{...buy,price:1}));
 assert.throws(()=>d.trade(a,{...buy,item:9}));
 d.trade(a,buy);d.trade(a,buy);
 assert.throws(()=>d.trade(a,{...buy,nonce:nonce()}));
 const s=d.snapshot(a);assert.equal(s.bag.length,2);assert.equal(s.hero.coins,50);assert.equal(s.history.length,1)
});
test('Counter binds total to the offer and restores quantity after a bulk purchase',()=>{
 const src=require('node:fs').readFileSync(require.resolve('../src/game_items.js'),'utf8');
 let price=2,ask,paid=[],preview=false;
 const scope={P:{gold:120},kdShopRows:()=>[{sku:'x',type:'silah',st:'x',name:'test',price,art:()=>''}],dead:false,sysKind:'shop',kdVendorNear:()=>true,kdShopTab:'al',kdShopQty:1,kdShopWhy:()=>'',NPC_OPEN_ID:()=>1,kdSor:d=>ask=d,esc:String,fmt:String,kdTrade:null,log:()=>{},kdFitting:()=>preview=true,paid};
 const run=Function(...Object.keys(scope),src.slice(src.indexOf('function kdCounterAsk('))+'\nfunction kdBuy(){paid.push(kdShopQty)}return kdCounterAsk')(...Object.values(scope));
 run('x',{ctrlKey:true});assert.ok(preview);assert.equal(ask,undefined);
 run('x',{shiftKey:true});assert.match(ask.html,/Kalan bakiye 20/);
 price=3;ask.ok();assert.deepEqual(paid,[]);
 price=2;run('x',{shiftKey:true});ask.ok();run('x',{});ask.ok();assert.deepEqual(paid,[50,1])
});
