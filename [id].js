// /api/orders/:id (PATCH statut, DELETE commande) et /api/orders/:id/logo via [[path]] non requis : logo en query
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const auth=(r,e)=>{let v=r.headers.get('x-admin-token')||'';try{v=decodeURIComponent(v)}catch{}return !!e.ADMIN_TOKEN&&v.trim()===String(e.ADMIN_TOKEN).trim()};

export async function onRequestPatch({request,env,params}){
  if(!auth(request,env))return J({error:'unauthorized'},401);
  const p=await request.json();
  if(typeof p.status==='string')await env.DB.prepare('UPDATE orders SET status=? WHERE id=?').bind(p.status,params.id).run();
  return J({ok:true});
}
export async function onRequestDelete({request,env,params}){
  if(!auth(request,env))return J({error:'unauthorized'},401);
  await env.DB.prepare('DELETE FROM orders WHERE id=?').bind(params.id).run();
  return J({ok:true});
}
