const version="53b327a3e20bf6efbf4a";
const resources=[{"path":"/assets/index-hhymBZ6r.js","integrity":"sha256-wdjmtLsz3D3LHkO59EFB9iEnrC9yHirggjwQKwTPDf4="},{"path":"/assets/index-ur-PjqSQ.css","integrity":"sha256-XKzKaJwXyrky1OgsvPNUSAhdqDRpaJrfHfZPHwKQ0zE="},{"path":"/content/essays.json","integrity":"sha256-VI+qjg5UZGKWCJQBL/neuRgx2kAhG5cD8aTUoBZ3Zc8="},{"path":"/content/layout.json","integrity":"sha256-uclMlJgDzgQsk0k+RyC8V4uYytZPSuO/grzkSg1yyJs="},{"path":"/content/novels.json","integrity":"sha256-T1PNoYwrqgwDVLtfmj7L5e0Sq02OEbqHPC8RFhICuUU="},{"path":"/content/poems.json","integrity":"sha256-0FCwKuoCWyk6ag+Ipk8TRh6YzeUs4IkbQ5YlHuWn0e8="},{"path":"/content/readings.json","integrity":"sha256-T1PNoYwrqgwDVLtfmj7L5e0Sq02OEbqHPC8RFhICuUU="},{"path":"/content/reviews.json","integrity":"sha256-UDukUfNjA7+Sg6meCqP+XA7iXyZhTjTxDUBAoefO6MU="},{"path":"/content/site.json","integrity":"sha256-lXFq0YfYJBSdQ3p0O6XUOGCtp/Q9FIgrE5o0MUVuNNc="},{"path":"/content/ui.json","integrity":"sha256-a2heTDK1W1bfhm2mTnoDdPgIWpCtDZK/0Q2FN6hxjjw="},{"path":"/fonts/huiwen-mincho.woff2","integrity":"sha256-JKK6FWJzQ7SyhK0HYXFgSEp2upEjuKE120NFoBUt0Xg="},{"path":"/fonts/title.woff2","integrity":"sha256-IypATw9Sp2sebND77EHKzoDxgEPVF3vuznQjwHbY6cI="},{"path":"/index.html","integrity":"sha256-2UdSZ5/aAadNat5Wa1p9fJfKUc9S7582WrjF9Zq8dts="},{"path":"/manifest.webmanifest","integrity":"sha256-6A6jeo5ZHp3BDoJsc3xepP6llqOAUX14dVdzQjZ3SzE="},{"path":"/mian-180.png","integrity":"sha256-n45MIXhdfppR3yyze+FNZgK9Z6oOk4fWnkX6fs5T10g="},{"path":"/mian-192.png","integrity":"sha256-nSTILFynS+eHlfI97fkkO1nhvC/hDXpFZliFIsKRJEM="},{"path":"/mian-512.png","integrity":"sha256-S3F8fx49+DByA5V7aMJ91A69pVXYlgVZyr8eAINh9Ws="},{"path":"/mian-maskable.png","integrity":"sha256-Dj9Jel8o87F1gCDprLxL7FQtn1Yn+EnW3Hz0OI0KOt4="},{"path":"/mian.svg","integrity":"sha256-sqhXrL7Dw2pcFYsEnJd3WDqbQhYrV5xiKBHe1V9crbA="},{"path":"/section-dew.webp","integrity":"sha256-oGLvLfNiPb0fviunZQt0auIb2nQVSNRaov8zbaPfuRM="}];
// version 和 resources 来自实际发布的访客版文件，不记录浏览历史。
const prefix='xumiantang-public-'
const bucket=prefix+version
const allowed=new Set(resources.map(item=>item.path))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(bucket)
    await cache.addAll(resources.map(({path,integrity})=>new Request(path,{
      cache:'reload',credentials:'omit',redirect:'error',integrity
    })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==bucket)
    await Promise.all(old.map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch',event=>{
  const req=event.request
  const url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('Authorization'))return
  if(url.pathname==='/content/mobile.json'&&!url.search){
    event.respondWith((async()=>{
      const cache=await caches.open(bucket)
      try{
        const result=await fetch(req,{cache:'no-cache'})
        if(result.ok)await cache.put(req,result.clone())
        return result
      }catch(error){const hit=await cache.match(req);if(hit)return hit;throw error}
    })())
    return
  }
  const page=req.mode==='navigate' && /^\/(?:index\.html|(?:poetry|essays)(?:\/[~\w-]+)?\/?|(?:novel|readings|reviews|about)\/?)?$/.test(url.pathname)
  if(!page && (!allowed.has(url.pathname)||url.search))return
  event.respondWith((async()=>{
    const hit=await caches.match(page?'/index.html':url.pathname,{cacheName:bucket})
    if(page || url.pathname.startsWith('/content/')){
      try{
        const response=await fetch(req,{cache:'no-cache'})
        if(response.status<500 || !hit)return response
      }catch(error){if(!hit)throw error}
    }
    return hit||fetch(req)
  })())
})
