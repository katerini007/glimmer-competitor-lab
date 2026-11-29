import { webcrypto as c } from 'crypto';
import fs from 'fs';
const [,, inPath, outPath, password] = process.argv;
const enc = new TextEncoder();
const html = fs.readFileSync(inPath);
const salt = c.getRandomValues(new Uint8Array(16));
const iv = c.getRandomValues(new Uint8Array(12));
const ITER = 200000;
const baseKey = await c.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'}, baseKey, {name:'AES-GCM',length:256}, false, ['encrypt']);
const ct = new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv}, key, html));
const b64 = u => Buffer.from(u).toString('base64');
const page = `<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Glimmer Competitor Lab</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Montserrat:wght@300;500&display=swap" rel="stylesheet">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F5EFEB;color:#103B46;font:300 15px/1.6 Montserrat,-apple-system,sans-serif}
.box{background:#FBF8F6;border:1px solid #E2D8D1;border-radius:2px;padding:40px 32px;width:min(92vw,380px);text-align:center}
h1{font:500 32px/1.15 "Cormorant Garamond",Georgia,serif;color:#786C64;margin:0 0 8px}p{color:#4E6A71;font-size:12.5px;margin:0 0 22px}
input{width:100%;padding:12px 14px;border-radius:2px;border:1px solid #E2D8D1;background:#fff;color:#103B46;font:inherit;box-sizing:border-box}
button{margin-top:12px;width:100%;padding:13px;border:0;border-radius:2px;background:#154C5A;color:#F5EFEB;font:500 11px Montserrat,sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.err{color:#8A4B38;font-size:12.5px;min-height:18px;margin-top:10px}</style></head>
<body><div class=box><h1>Glimmer Competitor Lab</h1><p>Private analysis. Enter the password to view.</p>
<form id=f><input id=p type=password placeholder="Password" autofocus autocomplete=off><button>View dashboard</button><div class=err id=e></div></form></div>
<script>
const SALT="${b64(salt)}",IV="${b64(iv)}",CT="${b64(ct)}",ITER=${ITER};
const dec=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
document.getElementById('f').addEventListener('submit',async ev=>{ev.preventDefault();const e=document.getElementById('e');e.textContent='Decrypting…';
try{const bk=await crypto.subtle.importKey('raw',new TextEncoder().encode(document.getElementById('p').value),'PBKDF2',false,['deriveKey']);
const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:dec(SALT),iterations:ITER,hash:'SHA-256'},bk,{name:'AES-GCM',length:256},false,['decrypt']);
const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:dec(IV)},k,dec(CT));
const html=new TextDecoder().decode(pt);document.open();document.write(html);document.close();
}catch(x){e.textContent='Wrong password.';}});
</script></body></html>`;
fs.writeFileSync(outPath, page);
console.log('wrote', outPath, Math.round(page.length/1024)+'KB');
