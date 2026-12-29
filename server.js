const http = require('http');
const port = process.env.PORT || 3000;
function clientIp(req){
  const xff = req.headers['x-forwarded-for'];
  if(xff) return String(xff).split(',')[0].trim();
  return req.headers['x-real-ip'] || req.socket.remoteAddress || '';
}
const page = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>IP 查询 · 智澜</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:linear-gradient(160deg,#0b1220,#123524);color:#e8f5ee;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{width:min(560px,100%);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:36px 32px;backdrop-filter:blur(12px);box-shadow:0 24px 60px rgba(0,0,0,.4)}
h1{margin:0 0 6px;font-size:20px;font-weight:600;letter-spacing:.08em}
.sub{color:#9fc7ae;font-size:13px;margin-bottom:28px}
.label{font-size:12px;color:#9fc7ae;letter-spacing:.15em}
.ip{font-size:clamp(30px,7vw,44px);font-weight:700;margin:8px 0 4px;word-break:break-all;color:#7ee2a8}
.geo{font-size:16px;margin-bottom:24px}
.rows{border-top:1px solid rgba(255,255,255,.12)}
.row{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px}
.row span:first-child{color:#9fc7ae;flex:none}.row span:last-child{text-align:right;word-break:break-all}
button{margin-top:24px;width:100%;padding:13px;border:0;border-radius:14px;background:#17a34a;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
button:active{transform:scale(.99)}
.foot{margin-top:16px;text-align:center;color:#6f927c;font-size:12px}
</style></head><body><div class="card">
<h1>IP 查询</h1><div class="sub">智澜 · 你的公网出口地址</div>
<div class="label">公网 IP</div><div class="ip" id="ip">检测中…</div>
<div class="geo" id="geo"></div>
<div class="rows">
<div class="row"><span>运营商</span><span id="isp">-</span></div>
<div class="row"><span>浏览器</span><span id="ua">-</span></div>
<div class="row"><span>语言</span><span id="lang">-</span></div>
<div class="row"><span>时间</span><span id="time">-</span></div>
</div>
<button onclick="copyIp()">复制 IP</button>
<div class="foot">DeployVera 免费主机 · 24 小时在线</div>
</div><script>
let myIp='';
function friendlyUa(ua){
  let os='未知系统';
  if(/Windows NT 10/.test(ua))os='Windows 10/11';
  else if(/Windows/.test(ua))os='Windows';
  else if(/Android/.test(ua))os='Android';
  else if(/iPhone|iPad/.test(ua))os='iOS';
  else if(/Mac OS X/.test(ua))os='macOS';
  else if(/Linux/.test(ua))os='Linux';
  let b='未知浏览器',m;
  if(m=ua.match(/Edg\\/([\\d.]+)/))b='Edge '+m[1].split('.')[0];
  else if(m=ua.match(/OPR\\/([\\d.]+)/))b='Opera '+m[1].split('.')[0];
  else if(m=ua.match(/Firefox\\/([\\d.]+)/))b='Firefox '+m[1].split('.')[0];
  else if(m=ua.match(/Chrome\\/([\\d.]+)/))b='Chrome '+m[1].split('.')[0];
  else if(m=ua.match(/Version\\/([\\d.]+).*Safari/))b='Safari '+m[1].split('.')[0];
  return b+' · '+os;
}
fetch('/api').then(r=>r.json()).then(d=>{
  myIp=d.ip;document.getElementById('ip').textContent=d.ip||'未知';
  document.getElementById('ua').textContent=friendlyUa(navigator.userAgent);
  document.getElementById('lang').textContent=navigator.language;
  document.getElementById('time').textContent=new Date().toLocaleString('zh-CN');
  return fetch('https://ipapi.co/'+encodeURIComponent(d.ip)+'/json/');
}).then(r=>r.json()).then(g=>{
  if(g&&!g.error){document.getElementById('geo').textContent=[g.country_name,g.region,g.city].filter(Boolean).join(' · ');
  document.getElementById('isp').textContent=g.org||'-';}
}).catch(()=>{});
function copyIp(){if(myIp)navigator.clipboard.writeText(myIp).then(()=>{event.target.textContent='已复制';setTimeout(()=>event.target.textContent='复制 IP',1500);});}
</script></body></html>`;
http.createServer((req,res)=>{
  if(req.url==='/api'){
    res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify({ip:clientIp(req)}));
  }else{
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    res.end(page);
  }
}).listen(port,()=>console.log('listening',port));
