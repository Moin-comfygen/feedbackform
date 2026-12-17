import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(415).json({error:'JSON required'});
 try{
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
  if(!body||typeof body!=='object'||Array.isArray(body))return res.status(400).json({error:'Invalid submission'});
  if(body.website)return res.status(200).json({ok:true});
  const activities=Array.isArray(body.activities)?body.activities.filter(s=>typeof s==='string'&&/^a(?:10|[0-9])$/.test(s)).slice(0,11):[];
  const rating=x=>[1,2,3,4,5].includes(x)?x:null;
  const choice=(x,allowed)=>typeof x==='string'&&allowed.includes(x)?x:null;
  const record={id:randomUUID(),submittedAt:new Date().toISOString(),activities,consultation:rating(body.consultation),demo:rating(body.demo),fit:choice(body.fit,['f0','f1','f2']),permission:choice(body.permission,['p0','p1']),language:choice(body.language,['en','hi'])||'en'};
  const path='feedback/'+record.submittedAt.replace(/[:.]/g,'-')+'-'+record.id+'.json';
  await put(path,JSON.stringify(record),{access:'private',contentType:'application/json',addRandomSuffix:false});
  return res.status(201).json({ok:true,id:record.id});
 }catch(error){console.error('Feedback save failed',error?.message);return res.status(500).json({error:'Unable to save your response'});}
}
