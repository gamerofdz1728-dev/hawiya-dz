// GET /api/orders/:id/logo?t=ADMIN_TOKEN  -> renvoie l'image du logo
export async function onRequestGet({request,env,params}){
  const t=new URL(request.url).searchParams.get('t');
  if(!env.ADMIN_TOKEN||String(t||'').trim()!==String(env.ADMIN_TOKEN).trim())return new Response('unauthorized',{status:401});
  const r=await env.DB.prepare('SELECT logo FROM orders WHERE id=?').bind(params.id).first();
  if(!r||!r.logo)return new Response('not found',{status:404});
  const m=r.logo.match(/^data:(image\/[a-z+]+|application\/pdf);base64,(.*)$/);
  const bin=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));
  return new Response(bin,{headers:{'content-type':m[1],'cache-control':'private, no-store'}});
}
