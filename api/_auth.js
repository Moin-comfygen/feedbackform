import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
const COOKIE = 'comfygen_admin_session';
const DAY = 24 * 60 * 60;
const hash = value => createHash('sha256').update(value).digest();
function equals(a,b){const x=hash(a);const y=hash(b);return timingSafeEqual(x,y);}
function signature(payload){return createHmac('sha256',process.env.ADMIN_SESSION_SECRET||'missing-key').update(payload).digest('hex');}
export function hasConfiguration(){return !!(process.env.ADMIN_PASSWORD&&process.env.ADMIN_SESSION_SECRET);}
export function isValidPassword(password){return hasConfiguration()&&typeof password==='string'&&equals(password,process.env.ADMIN_PASSWORD);}
export function createSessionCookie(){const expiry=Math.floor(Date.now()/1000)+DAY;const payload='v1.'+expiry;return COOKIE+'='+payload+'.'+signature(payload)+'; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age='+DAY;}
export function clearSessionCookie(){return COOKIE+'=; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=0';}
export function isAuthorized(req){
 if(!hasConfiguration())return false;
 const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));
 if(!raw)return false;
 const value=raw.slice(COOKIE.length+1);const match=/^(v1\.\d+)\.([0-9a-f]{64})$/.exec(value);
 if(!match)return false;
 const exp=Number(match[1].slice(3));
 if(!Number.isSafeInteger(exp)||exp<Math.floor(Date.now()/1000))return false;
 return equals(match[2],signature(match[1]));
}
export function noCache(res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');}
