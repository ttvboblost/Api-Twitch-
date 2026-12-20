import assert from "node:assert/strict";
import {randomBytes,createHash} from "node:crypto";
import {spawn} from "node:child_process";
import pg from "pg";
import {setTimeout as wait} from "node:timers/promises";

// A fresh CI service container, with no provider credentials or production traffic.
assert.equal(process.env.GITHUB_ACTIONS,"true");
const database="clips_rotation_ci";
const db=new pg.Client({host:"localhost",user:"postgres",password:"local_ci_only",database});
const secret=()=>randomBytes(32).toString("hex");
const origin="http://127.0.0.1:3091";
const child=spawn(process.execPath,["dist/index.js"],{env:{
  PATH:process.env.PATH,NODE_ENV:"test",HOST:"127.0.0.1",PORT:"3091",
  SESSION_SECRET:secret(),TOKEN_ENCRYPTION_KEY:secret(),
  DATABASE_URL:"postgresql://postgres:local_ci_only@localhost:5432/"+database
},stdio:"inherit"});
try{
 await db.connect();
 for(let i=0;i<60;i++){
  if((await fetch(origin+"/health").catch(()=>null))?.ok)break;
  await wait(250);
 }
 assert.equal((await fetch(origin+"/health")).status,200);
 const create=async()=>{
   const key="blc_"+secret();
   const id=(await db.query("INSERT INTO users DEFAULT VALUES RETURNING id")).rows[0].id;
   const hash=createHash("sha256").update(key).digest("hex");
   await db.query("INSERT INTO api_keys(user_id,label,key_hash,key_prefix) VALUES($1,'BOB LOST STUDIO',$2,$3)",[id,hash,key.slice(0,12)]);
   return key;
 };
 const a=await create(),b=await create();
 const call=(key,path,method="GET",body)=>fetch(origin+"/api/studio/management"+path,{method,
  headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body)});
 for(const bot of ["nightbot","streamelements","wizebot","generic"]){
  const reset=id=>call(a,"/keys/"+bot+"/reset","POST",{expectedKeyId:id});
  let current=null;
  for(let i=0;i<2;i++){
    const pair=await Promise.all([reset(current),reset(current)]);
    assert.deepEqual(pair.map(r=>r.status).sort(),[201,409]);
    const saved=await pair.find(r=>r.status===201).json();
    assert.equal(saved.replacedKeyId,current);
    current=saved.apiKey.id;
  }
  assert.equal((await call(b,"/keys/"+current,"DELETE")).status,404);
  assert.equal((await call(a,"/keys/"+current,"DELETE")).status,200);
  assert.equal((await reset(current)).status,409);
  assert.equal((await call(a,"").then(r=>r.json())).keys.length,1);
  console.log("PASS concurrent create, rotate, owner isolation and revoke",bot);
 }
}finally{
 child.kill();
 await db.end();
}
