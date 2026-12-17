import { noCache,hasConfiguration,isValidPassword,createSessionCookie } from '../_auth.js';
export default function handler(req,res){
 noCache(res);
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 if(!hasConfiguration())return res.status(503).json({error:'Admin credentials not configured'});
 const password=(typeof req.body==='object'?req.body?.password:undefined);
 if(!isValidPassword(password))return res.status(401).json({error:'Incorrect password'});
 res.setHeader('Set-Cookie',createSessionCookie());
 return res.status(200).json({ok:true});
}
