// Renders the Run the Call shorts in tools/shorts.js.
// Needs Node with Playwright and ffmpeg. From the repo root:
//   node tools/make-shorts.js          all of them
//   node tools/make-shorts.js 3 7      just these
// Output in shorts/: run-the-call-NN.mp4 (1080x1920, 30 fps, H.264, silent AAC track for your voice), run-the-call-NN.srt, script.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const os=require('os');const {execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'shorts'),FPS=15;
const ALL=require('./shorts.js');const want=process.argv.slice(2).map(Number);
const secs=t=>Math.max(2.8,Math.round((t.split(/\s+/).length/2.6+1.3)*10)/10);
const ts=s=>{const ms=Math.round(s*1000),p=(n,w=2)=>String(n).padStart(w,'0');return `${p(Math.floor(ms/3600000))}:${p(Math.floor(ms/60000)%60)}:${p(Math.floor(ms/1000)%60)},${p(ms%1000,3)}`};
const L='ABCD';

// timeline: each step has what's on screen, how long it holds, and what to say
function plan(s){const say=(k,text,dur)=>({k,text,dur:dur||secs(text)});
 const opts=s.ch.map((c,i)=>L[i]+', '+c).join('. ');
 return[say('hook',s.hook),say('dispatch','Dispatch: '+s.dispatch),say('scene',s.scene),
  say('q',s.q+' '+opts+'.',secs(s.q+' '+opts)+.5),...[5,4,3,2,1].map(n=>({k:'cd',n,text:'',dur:1})),
  say('ans','It\'s '+L[s.ans]+': '+s.ch[s.ans]+'. '+s.why),say('keep',s.keep),
  say('end','Run more calls like this for free. Link in bio. Follow your local protocols.',4.2)]}

const STAGE=`<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#141618;color:#f1f3f4;font-family:Barlow,sans-serif;position:relative}
.top{position:absolute;top:100px;left:60px;right:60px;height:100px;display:flex;align-items:center;gap:20px}
.tag{background:#d7261e;color:#fff;font:700 44px "Barlow Condensed";padding:6px 20px;border-radius:8px;letter-spacing:.04em}
.num{font:700 54px "Barlow Condensed"}.lvl{margin-left:auto;font:700 34px "Barlow Condensed";color:#c3c9cd;border:3px solid #49525a;border-radius:40px;padding:6px 22px}
.cd{margin-left:auto;width:110px;height:110px;border-radius:50%;border:8px solid #f2b400;display:grid;place-items:center;font:700 66px "Barlow Condensed"}
.hook{position:absolute;top:420px;left:70px;right:70px;font:700 118px/1.02 "Barlow Condensed"}
.hook small{display:block;font:600 44px Barlow;color:#aab2b7;margin-top:40px}
.card{position:absolute;top:230px;left:44px;right:44px;background:#fff;color:#16181a;border-radius:30px;overflow:hidden}
.ch{padding:30px 40px 24px;background:#f3f4f5}.ch h1{margin:0;font:700 64px/1.02 "Barlow Condensed"}.ch p{margin:6px 0 0;font:600 34px "Barlow Condensed";color:#5c646a}
.mon{background:#0b0d0c;color:#fff;padding:22px 40px 0;display:grid;grid-template-columns:repeat(4,1fr);gap:10px 18px}
.mon div span{display:block;font:500 28px Barlow;color:#a9b2b0}.mon b{font:700 70px/1 "Barlow Condensed"}
.hr{color:#4cf08a}.bp{color:#ff6f7d}.sp{color:#5fd4ff}.rr{color:#ffd166}.bg{color:#f3f3f3}
canvas{display:block;grid-column:1/-1;margin:6px -40px 0;width:calc(100% + 80px)}
.fire{background:#16110d;color:#fff;padding:26px 40px;display:grid;grid-template-columns:1fr 1fr;gap:18px 30px}
.fire span{display:block;font:500 28px Barlow;color:#c9bfb4}.fire b{font:700 44px/1.1 "Barlow Condensed"}.fire .hot{color:#ffb35c}
.body{padding:30px 40px 36px}
.body p{margin:0;font-size:42px;line-height:1.32}.body p b{font-weight:600}
.q{font:700 58px/1.05 "Barlow Condensed";margin:6px 0 20px}
.o{display:flex;gap:22px;align-items:center;border:3px solid #dde1e4;border-radius:20px;padding:16px 24px;margin-top:14px;font-size:40px;line-height:1.2}
.o i{font:700 40px "Barlow Condensed";font-style:normal;background:#eef0f2;border-radius:12px;min-width:62px;height:62px;display:grid;place-items:center;flex:none}
.o.dim{opacity:.32}.o.ok{border-color:#1d9a4a;background:#e9f8ef}.o.ok i{background:#1d9a4a;color:#fff}
.why{margin-top:22px;font-size:38px;line-height:1.3;color:#2b3135}
.keep{border-left:10px solid #d7261e;padding:8px 0 8px 26px;font:700 56px/1.1 "Barlow Condensed"}
.lab{font:700 30px "Barlow Condensed";letter-spacing:.07em;color:#d7261e;margin-bottom:10px}
.end{position:absolute;top:520px;left:70px;right:70px}.end h1{font:700 124px/1 "Barlow Condensed";margin:0}.end p{font-size:50px;line-height:1.3;color:#c9cfd2;margin:36px 0 0}
.foot{position:absolute;bottom:90px;left:60px;right:60px;font-size:28px;color:#8b9499;text-align:center}
</style></head><body><div id="root"></div><script>
const L='ABCD',e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let S,st,cv;
// one beat of ECG at a given position 0..1 of the beat
const beat=x=>{const g=(m,w,a)=>a*Math.exp(-((x-m)**2)/(2*w*w));return g(.18,.025,.12)-g(.30,.008,.12)+g(.32,.009,1)-g(.345,.01,.25)+g(.55,.05,.28)};
function draw(t){if(!cv)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.fillStyle='#0b0d0c';c.fillRect(0,0,W,H);
 c.strokeStyle='rgba(76,240,138,.12)';c.lineWidth=1;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
 const bp=60/S.mon.hr,pxs=260,head=(t*pxs)%W;c.strokeStyle='#4cf08a';c.lineWidth=5;c.lineJoin='round';c.beginPath();
 for(let x=0;x<W;x++){if(Math.abs(x-head)<26)continue;const sx=x<=head?t-(head-x)/pxs:t-(head+W-x)/pxs,ph=((sx%bp)+bp)%bp/bp,y=H*.72-beat(ph)*H*.62;
  if(x===0||Math.abs(x-head)===26||x===head+26)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
function cardHtml(){const s=S,mon=s.mon?'<div class="mon"><div><span>HR</span><b class="hr">'+s.mon.hr+'</b></div><div><span>BP</span><b class="bp">'+(s.mon.bp||'--')+'</b></div><div><span>SpO2</span><b class="sp">'+s.mon.spo2+'%</b></div><div><span>'+(s.mon.bgl?'Glucose':'Resp')+'</span><b class="'+(s.mon.bgl?'bg':'rr')+'">'+(s.mon.bgl||s.mon.rr)+'</b></div><canvas width="1072" height="150"></canvas></div>'
 :'<div class="fire"><div><span>Time</span><b>'+e(s.fire.time)+'</b></div><div><span>Wind</span><b>'+e(s.fire.wind)+'</b></div><div><span>Building</span><b class="hot">'+e(s.fire.bldg)+'</b></div><div><span>Conditions</span><b class="hot">'+e(s.fire.cond)+'</b></div></div>';
 return '<div class="card"><div class="ch"><h1>'+e(s.title)+'</h1><p>'+e(s.cat)+' · '+e(s.lvl)+'</p></div>'+mon+'<div class="body" id="b"></div></div>'}
window.show=(s,step)=>{S=s;st=step;const top=k=>'<div class="top"><span class="tag">RUN THE CALL</span><span class="num">#'+s.id+'</span>'+(k==='cd'?'<span class="cd">'+step.n+'</span>':'<span class="lvl">'+e(s.lvl)+'</span>')+'</div>';
 const foot='<div class="foot">Training scenario. Follow your local protocols and medical direction.</div>';const k=step.k;let h;
 if(k==='hook')h=top(k)+'<div class="hook">'+e(s.hook)+'<small>'+e(s.cat)+' call · '+e(s.lvl)+' level</small></div>';
 else if(k==='end')h=top(k)+'<div class="end"><h1>Run the call.</h1><p>More calls like this, free, on your phone. Link in bio.</p><p style="font-size:40px">EMT, AEMT, Paramedic and Firefighter levels.</p></div>';
 else h=top(k)+cardHtml();
 document.getElementById('root').innerHTML=h+foot;cv=document.querySelector('canvas');const b=document.getElementById('b');if(!b)return;
 const opt=(m)=>s.ch.map((c,i)=>'<div class="o '+(m&&i===s.ans?'ok':m?'dim':'')+'"><i>'+L[i]+'</i><span>'+e(c)+'</span></div>').join('');
 if(k==='dispatch')b.innerHTML='<p><b>Dispatch:</b> '+e(s.dispatch)+'</p>';
 else if(k==='scene')b.innerHTML='<p><b>On scene:</b> '+e(s.scene)+'</p>';
 else if(k==='q'||k==='cd')b.innerHTML='<div class="q">'+e(s.q)+'</div>'+opt(false);
 else if(k==='ans')b.innerHTML='<div class="q">'+e(s.q)+'</div>'+opt(true)+'<div class="why">'+e(s.why)+'</div>';
 else if(k==='keep')b.innerHTML='<div class="lab">REMEMBER</div><div class="keep">'+e(s.keep)+'</div>';
 // shrink the body text if it overflows the screen
 const cd=document.querySelector('.card');let f=1;while(cd.getBoundingClientRect().bottom>1780&&f>.55){f-=.04;b.style.zoom=f}};
window.frame=t=>draw(t);
document.fonts.ready.then(()=>document.body.dataset.ready=1);
</script></body></html>`;

function writeMd(script){const mm=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
 const out=['# Run the Call shorts','','Vertical shorts (1080×1920, 30 fps) from the run cards: a dispatch, a live monitor or scene strip, a question with four choices, a 5-second countdown, the answer and one thing to remember. Every short says to follow local protocols.','',
 'The content sticks to national standards (NREMT scope, AHA, NFPA and IFSTA) so it holds up for viewers anywhere, not just under UH protocols.','',
 'Each short comes with:','','- `run-the-call-NN.mp4`: the video, with a silent audio track ready for your voice.','- `run-the-call-NN.srt`: captions timed to the video.','- The voiceover script and post text below.','',
 '## How to finish one','','1. Open the MP4 in CapCut.','2. Record your voiceover, reading the lines below at the times shown. Say it your own way.','3. Stay quiet during the countdown, or say "Comment your answer." That pause is what gets comments.','4. Optional: a low music bed at about 10% volume.','5. Export at 1080×1920 and post to YouTube Shorts, TikTok, Instagram Reels and Facebook Reels with the text below.','',
 'Put the app link in each profile\'s bio. To change a script, edit `tools/shorts.js` and run `node tools/make-shorts.js 4` to re-render short 4 (needs Node, Playwright and ffmpeg).',''];
 for(const r of script){const s=ALL.find(x=>x.id===r.id);if(!s)continue;
  out.push('---','',`## #${s.id}: ${s.title}`,'',`**Length:** ${r.len} s · **Level:** ${s.lvl} · **Answer:** ${r.answer}`,'',
   `**Title:** ${s.hook} Run the Call #${s.id}`,'','**Voiceover**','','| Time | Say |','|---|---|',...r.lines.map(l=>`| ${mm(l.t)} | ${l.say.replace(/\|/g,'/')} |`),'',
   '**Description**','',`${s.dispatch} What would you do? Comment your answer before the reveal. Training scenario only: follow your local protocols and medical direction.`,'',s.tags,'')}
 fs.writeFileSync(path.join(OUT,'SCRIPTS.md'),out.join('\n'))}

(async()=>{
 const list=ALL.filter(s=>!want.length||want.includes(s.id));if(!list.length){console.log('nothing matches');process.exit(1)}
 fs.mkdirSync(OUT,{recursive:true});
 const sj=path.join(OUT,'script.json'),script=fs.existsSync(sj)?JSON.parse(fs.readFileSync(sj,'utf8')).filter(x=>!list.some(s=>s.id===x.id)):[];
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const stage=path.join(os.tmpdir(),'rtc-stage.html');fs.writeFileSync(stage,STAGE);await pg.goto('file://'+stage);await pg.waitForFunction(()=>document.body.dataset.ready);
 for(const s of list){const steps=plan(s),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rtc-'));let n=0,t=0;const srt=[],lines=[];
  for(const st of steps){await pg.evaluate(([s,st])=>window.show(s,st),[s,st]);
   const fr=Math.round(st.dur*FPS);for(let i=0;i<fr;i++){await pg.evaluate(x=>window.frame(x),t+i/FPS);await pg.screenshot({path:path.join(tmp,String(n++).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88})}
   if(st.text){srt.push(`${srt.length+1}\n${ts(t)} --> ${ts(t+st.dur-.05)}\n${st.text}\n`);lines.push({t:Math.round(t*10)/10,say:st.text})}t+=st.dur}
  const name='run-the-call-'+String(s.id).padStart(2,'0');
  execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(FPS),'-i',path.join(tmp,'%05d.jpg'),'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-shortest','-r','30','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-movflags','+faststart',path.join(OUT,name+'.mp4')]);
  fs.writeFileSync(path.join(OUT,name+'.srt'),srt.join('\n'));fs.rmSync(tmp,{recursive:true});
  script.push({id:s.id,file:name+'.mp4',len:Math.round(t*10)/10,answer:L[s.ans]+', '+s.ch[s.ans],lines});console.log(name,Math.round(t*10)/10+' s',n+' frames')}
 script.sort((a,b)=>a.id-b.id);fs.writeFileSync(sj,JSON.stringify(script,null,1));writeMd(script);await b.close();if(errs.length){console.log(errs);process.exit(1)}})();
