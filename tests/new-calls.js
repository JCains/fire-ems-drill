// Plays the newest EMS calls at each level, always picking the right answer, and checks
// that each call runs to its debrief with no page errors. Also checks the phone layout.
//   node tests/new-calls.js        (needs Node and Playwright)
const {chromium}=require('playwright');const path=require('path');
const FILE='file://'+path.resolve(__dirname,'../index.html');
const src=require('fs').readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const SC=JSON.parse(src.match(/const SC_E=(\[.*\]);\n/)[1]);
const IDS=process.argv.slice(2).length?process.argv.slice(2):['pph','cn','term'];
(async()=>{const b=await chromium.launch();const errs=[];
  for(const lv of ['E','A','P'])for(const id of IDS){
    const pg=await b.newPage({viewport:{width:1280,height:900}});pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto(FILE);
    await pg.click(`[data-pe="${lv}"]`);await pg.click('#setOk');await pg.click('[data-start="ems"]');
    await pg.click(`.pick[data-sc="${id}"]`);
    const sc=SC.find(s=>s.id===id),good=new Set(sc.steps.flatMap(s=>s.o.filter(o=>o[1]).map(o=>o[0])));
    let n=0,right=0;
    for(;n<12;n++){
      const opts=await pg.$$('.opt');if(!opts.length)break;
      let hit=null;for(const o of opts){const t=(await o.textContent()).trim();if([...good].some(g=>t.includes(g)))hit=o}
      if(hit)right++;await (hit||opts[0]).click();
      const nx=await pg.waitForSelector('#next',{timeout:3000}).catch(()=>null);if(!nx)break;await nx.click();await pg.waitForTimeout(400);
    }
    const done=await pg.evaluate(()=>document.body.innerText.match(/Call complete|What to remember|debrief/i)?.[0]||'');
    console.log(lv,id.padEnd(5),'steps',n,'right',right,done?'-> '+done:'(no debrief?)');
    if(lv==='P'&&id===IDS[IDS.length-1])await pg.screenshot({path:'/tmp/rc-'+id+'.png',fullPage:true});
    await pg.close()}
  const ph=await b.newPage({viewport:{width:390,height:844}});await ph.goto(FILE);
  console.log('phone scrollW',await ph.evaluate(()=>document.documentElement.scrollWidth));
  console.log('errs',JSON.stringify(errs));await b.close()})();
