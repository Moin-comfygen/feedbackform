import { list, get } from '@vercel/blob';
import { noCache, isAuthorized } from '../_auth.js';
export default async function handler(req,res){
 noCache(res);
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 if(!isAuthorized(req))return res.status(401).json({error:'Unauthorized'});
 try{
  let cursor;const all=[];
  do{
   const page=await list({prefix:'feedback/',limit:1000,...(cursor?{cursor}:{})});
   all.push(...page.blobs);
   cursor=page.hasMore?page.cursor:undefined;
  }while(cursor&&all.length<3000);
  all.sort((a,b)=>String(b.pathname).localeCompare(String(a.pathname)));
  const records=[];
  for(let i=0;i<all.length;i+=20){
   const batch=await Promise.all(all.slice(i,i+20).map(async blob=>{
    try{const file=await get(blob.url,{access:'private'});if(!file)return null;return JSON.parse(await new Response(file.stream).text());}
    catch(err){console.error('Cannot read feedback record',err?.message);return null;}
   }));
   records.push(...batch.filter(Boolean));
  }
  return res.status(200).json({records,total:records.length,truncated:all.length>=3000});
 }catch(err){console.error('Feedback admin load failed',err?.message);return res.status(500).json({error:'Could not load responses'});}
}
