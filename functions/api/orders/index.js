// Cloudflare Pages Function: /api/orders  (binding D1 : DB ; secret : ADMIN_TOKEN)
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const auth=(r,e)=>{let v=r.headers.get('x-admin-token')||'';try{v=decodeURIComponent(v)}catch{}return !!e.ADMIN_TOKEN&&v.trim()===String(e.ADMIN_TOKEN).trim()};

export async function onRequestPost({request,env}){
  let d;try{d=await request.json()}catch{return J({error:'bad json'},400)}
  if(!d||!d.name||!/^0[567]\d{8}$/.test(String(d.phone||'')))return J({error:'invalid'},400);
  const logo=typeof d.logo==='string'&&/^data:(image\/[a-z+]+|application\/pdf);base64,/.test(d.logo)&&d.logo.length<700000?d.logo:null;
  delete d.logo;
  const id='o'+Date.now()+Math.random().toString(36).slice(2,6);
  await env.DB.prepare('INSERT INTO orders (id,at,status,data,logo) VALUES (?,?,?,?,?)')
    .bind(id,Date.now(),'جديدة',JSON.stringify(d),logo).run();
  return J({ok:true,id});
}

export async function onRequestGet({request,env}){
  if(!auth(request,env))return J({error:'unauthorized',tokenSet:!!env.ADMIN_TOKEN,dbBound:!!env.DB},401);
  try{
    const {results}=await env.DB.prepare('SELECT id,at,status,data,(logo IS NOT NULL) AS hasLogo FROM orders ORDER BY at DESC LIMIT 500').all();
    return J(results.map(r=>({...JSON.parse(r.data),id:r.id,at:r.at,status:r.status,hasLogo:!!r.hasLogo})));
  }catch(e){return J({error:'db',detail:String(e&&e.message||e),dbBound:!!env.DB},500)}
}

// DELETE /api/orders?purge=images  -> supprime seulement les images (les commandes restent)
export async function onRequestDelete({request,env}){
  if(!auth(request,env))return J({error:'unauthorized'},401);
  const m=new URL(request.url).searchParams.get('purge');
  if(m==='all')await env.DB.prepare('DELETE FROM orders').run();
  else if(m==='images')await env.DB.prepare('UPDATE orders SET logo=NULL').run();
  else return J({error:'bad'},400);
  return J({ok:true});
}
