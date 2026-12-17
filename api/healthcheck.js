import {put,list,get,del} from '@vercel/blob';
import {randomUUID,timingSafeEqual,createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(String(s||'')).digest();
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const a=hash(req.query?.key), b=hash(process.env.HEALTHCHECK_SECRET);
 if(req.method!=='GET'||!process.env.HEALTHCHECK_SECRET||!timingSafeEqual(a,b))return res.status(404).json({error:'Not found'});
 const name='healthchecks/'+randomUUID()+'.json'; let blob;
 try {
   blob=await put(name,JSON.stringify({test:true}),{access:'private',contentType:'application/json',addRandomSuffix:false});
   const page=await list({prefix:'healthchecks/'});
   const item=await get(blob.url,{access:'private'});
   const data=item?JSON.parse(await new Response(item.stream).text()):null;
   await del(blob.url);
   return res.status(200).json({ok:data?.test===true&&page.blobs.some(x=>x.pathname===name),put:!!blob.url,listed:page.blobs.some(x=>x.pathname===name),read:data?.test===true,deleted:true});
 } catch(e){console.error('Healthcheck failed',e.message);try{if(blob)await del(blob.url)}catch{}return res.status(500).json({ok:false,stage:'private-store-io',error:e.message});}
}