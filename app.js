const $=id=>document.getElementById(id);
const input=$('mediaUrl'), video=$('video'), frame=$('siteFrame'), empty=$('emptyState'), loading=$('loading');
let currentUrl='';
$('year').textContent=new Date().getFullYear();
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
function validUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u:null}catch{return null}}
function directMedia(url){return /\.(mp4|webm|ogg|m3u8)(?:$|[?#])/i.test(url)}
function setMode(s){$('modeLabel').textContent=s}
function showLoading(v){loading.hidden=!v}
function stopCurrent(){video.pause();video.removeAttribute('src');video.load();frame.src='about:blank';video.hidden=true;frame.hidden=true;empty.hidden=true;showLoading(false);$('bufferBar').style.width='0%';$('bufferText').textContent='0%'}
function savePosition(){if(!currentUrl||video.hidden||!Number.isFinite(video.currentTime))return;try{localStorage.setItem('nova:'+currentUrl,String(video.currentTime))}catch{}}
function load(){
 const raw=input.value.trim();const parsed=validUrl(raw);
 if(!parsed){toast('تکایە لینکێکی دروستی https یان http دابنێ');return}
 const url=parsed.href;currentUrl=url;stopCurrent();setMode('LOADING');$('statusText').textContent='لینکەکە پشکنین دەکرێت...';
 if(directMedia(url)){
   video.hidden=false;video.preload='auto';video.src=url;video.load();showLoading(true);
   video.onloadedmetadata=()=>{showLoading(false);setMode('DIRECT VIDEO');$('statusText').textContent='ڤیدیۆ ئامادەیە';try{const p=Number(localStorage.getItem('nova:'+url));if(p>0&&p<video.duration-5)video.currentTime=p}catch{};video.play().catch(()=>toast('بۆ دەستپێکردن دوگمەی Play دابگرە'))};
   video.onwaiting=()=>{showLoading(true);$('statusText').textContent='چاوەڕێی بارکردنی داتای زیاتر...'};
   video.onplaying=()=>{showLoading(false);$('statusText').textContent='فیلم پەخش دەکرێت'};
   video.oncanplay=()=>showLoading(false);
   video.onerror=()=>{showLoading(false);setMode('PLAYBACK ERROR');$('statusText').textContent='ئەم لینکە نەکرا پەخش بکرێت';toast('لینکەکە ڕاستەوخۆ نییە یان سەرچاوەکە ڕێگە نادات')};
 }else{
   frame.hidden=false;frame.src=url;setMode('EXTERNAL SITE');$('statusText').textContent='سایتەکە لە ناو پلەیەر دەکرێتەوە';
   showLoading(true);const timer=setTimeout(()=>showLoading(false),5000);
   frame.onload=()=>{clearTimeout(timer);showLoading(false)};
   toast('ئەگەر سایتەکە ڕێگە بە iframe نەدات، لە دەرەوەی پلەیەر بکەرەوە');
   // External site playback and buffering are controlled by that site.
 }
}
$('loadBtn').addEventListener('click',load);
input.addEventListener('keydown',e=>{if(e.key==='Enter')load()});
$('clearBtn').addEventListener('click',()=>{input.value='';stopCurrent();currentUrl='';setMode('READY');$('statusText').textContent='هیچ ڤیدیۆیەک پەخش ناکرێت'});
$('pasteBtn').addEventListener('click',async()=>{try{input.value=await navigator.clipboard.readText();toast('لینکەکە دانرا')}catch{toast('ڕێگەی کلیپبۆرد نەدرا؛ لینکەکە بە دەست دابنێ')}})
$('retryBtn').addEventListener('click',()=>{if(currentUrl){input.value=currentUrl;load()}else toast('سەرەتا لینکێک دابنێ')});
video.addEventListener('progress',()=>{if(!video.duration||!video.buffered.length)return;let end=0;for(let i=0;i<video.buffered.length;i++){if(video.buffered.start(i)<=video.currentTime+0.5)end=Math.max(end,video.buffered.end(i))}const pct=Math.min(100,Math.round(end/video.duration*100));$('bufferBar').style.width=pct+'%';$('bufferText').textContent=pct+'%'});
video.addEventListener('timeupdate',savePosition);video.addEventListener('pause',savePosition);window.addEventListener('beforeunload',savePosition);
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
