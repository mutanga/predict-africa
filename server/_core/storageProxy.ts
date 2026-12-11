import type { Express } from 'express';
import { ENV } from './env';
export function isPublicStorageKey(key: string) {
  let decoded=key;
  for(let i=0;i<3;i++) {
    if (!decoded.startsWith('public/') || /[\\\x00-\x1f\x7f]/.test(decoded) || decoded.split('/').some(s=>s===''||s==='.'||s==='..')) return false;
    try {decoded=decodeURIComponent(decoded);} catch{return false;}
  }
  return true;
}
export function registerStorageProxy(app: Express) {
  app.get<{0:string}>('/manus-storage/*', async (req,res)=>{
    const key=req.params[0];
    if(!key||!isPublicStorageKey(key)){res.status(404).send('Not Found');return;}
    if(!ENV.forgeApiUrl||!ENV.forgeApiKey){res.status(503).send('Storage not configured');return;}
    try {
      const url=new URL('v1/storage/presign/get',ENV.forgeApiUrl.replace(/\/+$/,'')+'/');url.searchParams.set('path',key);
      const response=await fetch(url,{headers:{Authorization:`Bearer ${ENV.forgeApiKey}`}});
      if(!response.ok){res.status(502).send('Storage unavailable');return;}
      const result=await response.json() as {url?:string};
      if(!result.url){res.status(502).send('Storage unavailable');return;}
      res.set('Cache-Control','no-store').redirect(307,result.url);
    }catch{res.status(502).send('Storage unavailable');}
  });
}
