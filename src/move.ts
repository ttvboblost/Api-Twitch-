import pg from "pg";
import type {Client} from "pg";

// Public Supabase Root 2021 CA, verified against both pooler hostnames.
const poolerCA=`-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----`;
export const mode=process.env.CLIPS_STORAGE || "legacy";
if(!["legacy","probe","maintenance","transfer","studio"].includes(mode)) throw Error("invalid storage mode");
export const studio=mode==="transfer"||mode==="studio";
export function endpoint(raw:string|undefined, destination:boolean){
  if(!raw)throw Error("missing database endpoint");
  const url=new URL(raw);
  const ref=destination?"wxhmdvbsktdtdtzeweru":"cnknqqsyqbegckdxvafy";
  if(!["postgresql:","postgres:"].includes(url.protocol)||url.username!=="postgres."+ref||
     !url.password||!url.hostname.endsWith(".pooler.supabase.com")||url.pathname!=="/postgres"||
     (url.port&&url.port!=="5432")||url.search||url.hash)throw Error("unexpected endpoint");
  return {connectionString:raw,ssl:{rejectUnauthorized:true,ca:poolerCA,servername:url.hostname},connectionTimeoutMillis:12000,max:1};
}
const tables=["users","twitch_accounts","api_keys","user_sessions"] as const;
async function snapshot(client:Client, schema:"public"|"clips", table:typeof tables[number]){
  const key=table==="twitch_accounts"?"user_id":table==="user_sessions"?"sid":"id";
  return (await client.query<{payload:string}>(
    `SELECT row_to_json(r)::text AS payload FROM ${schema}.${table} r ORDER BY ${key}`
  )).rows.map(r=>r.payload);
}
export async function copyAccounts(from:Client,to:Client,check:(a:string,b:string)=>void,commit:boolean){
  await from.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  await to.query("BEGIN");
  for(const c of [from,to]){
    await c.query("SET LOCAL TIME ZONE 'UTC'");
    await c.query("SET LOCAL statement_timeout='12s'");
    await c.query("SET LOCAL lock_timeout='3s'");
  }
  await to.query("LOCK TABLE clips.users,clips.api_keys,clips.twitch_accounts,clips.user_sessions,clips.clips IN EXCLUSIVE MODE");
  if((await to.query("select 1 from clips.clips limit 1")).rowCount) throw Error("history present");
  for(const table of tables){
    if((await to.query(`SELECT 1 FROM clips.${table} LIMIT 1`)).rowCount)throw Error("occupied");
    const data=await snapshot(from,"public",table);
    if(!data.length && table!=="user_sessions")throw Error("empty source");
    for(const payload of data){
      if(table==="twitch_accounts"){
        const row=JSON.parse(payload);
        check(row.access_token,row.refresh_token);
      }
      await to.query(`INSERT INTO clips.${table} SELECT * FROM json_populate_record(NULL::clips.${table},$1::json)`,[payload]);
    }
    const copied=await snapshot(to,"clips",table);
    if(data.length!==copied.length||data.some((p,i)=>p!==copied[i])) throw Error("verification failed");
  }
  for(const name of ["users","api_keys","clips"]){
    const seq=name+"_id_seq";
    const next=(await from.query(`SELECT (last_value+is_called::int)::text AS n FROM public.${seq}`)).rows[0].n;
    if(!/^[1-9][0-9]*$/.test(next)) throw Error("sequence");
    await to.query(`ALTER SEQUENCE clips.${seq} RESTART WITH ${next}`);
  }
  await to.query("CREATE TABLE clips.cutover_v1 (completed_at timestamptz NOT NULL DEFAULT now())");
  await to.query("REVOKE ALL ON clips.cutover_v1 FROM PUBLIC,anon,authenticated,service_role");
  await to.query("ALTER TABLE clips.cutover_v1 ENABLE ROW LEVEL SECURITY");
  await to.query("INSERT INTO clips.cutover_v1 DEFAULT VALUES");
  await from.query("ROLLBACK");
  await to.query(commit?"COMMIT":"ROLLBACK");
}
export async function prepare(source:string,target:string|undefined,check:(a:string,b:string)=>void){
  if(mode==="legacy")return;
  let stage="destination";
  try{
    const dest=new pg.Client(endpoint(target,true));
    try{
      await dest.connect();
      stage="schema";
      const done=(await dest.query("SELECT to_regclass('clips.cutover_v1') IS NOT NULL AS ok")).rows[0].ok;
      if(done && studio)return;
      if(done||mode==="studio")throw Error("invalid phase");
      stage="source";
      const src=new pg.Client(endpoint(source,false));
      try{
        await src.connect();
        stage="comparison";
        await copyAccounts(src,dest,check,mode==="transfer");
        console.info("[CLIPS MOVE] "+(mode==="transfer"?"committed":"verified rollback"));
      }finally{await src.end().catch(()=>{});}
    }finally{await dest.end().catch(()=>{});}
  }catch(e){
    const code=String((e as {code?:string}).code||"");
    console.error("[CLIPS MOVE] stopped at "+stage+" "+(/^[A-Z0-9_]{5,45}$/.test(code)?code:"check"));
    throw Error("storage unavailable");
  }
}
