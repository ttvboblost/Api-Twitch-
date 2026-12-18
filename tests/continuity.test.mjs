import {checkContinuity} from '../dist/continuity.js';
import assert from "node:assert/strict";
import test from "node:test";
for(const mode of ["success","timeout","rollback","connect","malformed"]){
 test("continuity "+mode,async()=>{
 const lines=[],sql=[];let released;
 const log=console.info,warn=console.warn;
 try{
 console.info=console.warn=x=>lines.push(x);
 await checkContinuity({connect:async()=>{
 if(mode==="connect")throw Error("PRIVATE");
 return {release:d=>{released=d},query:async q=>{
 sql.push(q);
 if(q==="ROLLBACK"&&mode==="rollback"||q.includes("SELECT")&&mode==="timeout")throw Error("PRIVATE");
 return {rows:[{accounts:true,twitch:true,studio:false,history:true,linked:false,owners_ok:mode==="malformed"?"PRIVATE":true,secret:"PRIVATE"}]};
 }};
 }});
 }finally{console.info=log;console.warn=warn}
 assert.equal(lines.length,1);
 assert.ok(!lines[0].includes("PRIVATE"));
 assert.equal(lines[0].includes("unavailable"),["connect","timeout","malformed"].includes(mode));
 if(mode!=="connect"){
 assert.equal(sql[0],"BEGIN READ ONLY");assert.equal(sql.at(-1),"ROLLBACK");
 assert.equal(released,mode==="rollback");
 assert.doesNotMatch(sql.join(" "),/\b(DELETE|UPDATE|INSERT|DROP|CREATE|ALTER|access_token|key_hash|email)\b/i);
 }
 });
}
