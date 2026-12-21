const {chromium}=require('/opt/npm-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errs=[];const P=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(p.url()+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(p.url()+' '+m.text())});return p};
const B='http://localhost:5100/';
let p=await P(1440,900);
await p.goto(B+'index.html?instant');await p.waitForTimeout(900);await p.screenshot({path:'c/h0.png'});
await p.waitForTimeout(3500);await p.screenshot({path:'c/h1.png'});
await p.click('[data-enter="0"]');await p.waitForTimeout(1500);
for(const v of [0.3,0.55,0.85,1]){await p.evaluate(v=>{const H=document.getElementById('stage').offsetHeight-innerHeight;scrollTo(0,H*v)},v);await p.waitForTimeout(3000);await p.screenshot({path:'c/h'+v+'.png'});}
await p.mouse.move(720,450);await p.waitForTimeout(1200);await p.screenshot({path:'c/hHover.png'});
await p.goto(B+'work.html?view=wall');await p.waitForTimeout(4000);await p.screenshot({path:'c/wall.png'});
await p.goto(B+'work.html?view=spiral');await p.waitForTimeout(4000);await p.screenshot({path:'c/spiral.png'});
await p.goto(B+'project.html?p=ember');await p.waitForTimeout(2000);await p.screenshot({path:'c/proj.png'});
await p.evaluate(()=>scrollTo(0,innerHeight*1.1));await p.waitForTimeout(800);await p.screenshot({path:'c/proj2.png'});
await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(2000);await p.screenshot({path:'c/projEnd.png'});
await p.goto(B+'pricing.html');await p.waitForTimeout(1500);await p.screenshot({path:'c/pr0.png'});
await p.evaluate(()=>document.getElementById('build').scrollIntoView());await p.waitForTimeout(500);
await p.check('#brief input[value=immersive]');await p.check('#brief input[value="Online store or catalogue"]');await p.fill('input[name=brand]','Northward');await p.waitForTimeout(900);await p.screenshot({path:'c/pr1.png'});
const href=await p.getAttribute('.estGo','href');console.log('WA:',decodeURIComponent(href).slice(0,140));
await p.goto(B+'studio.html');await p.waitForTimeout(1500);await p.screenshot({path:'c/st0.png'});
await p.evaluate(()=>document.getElementById('trail').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
const tb=await p.evaluate(()=>{const r=document.getElementById('trail').getBoundingClientRect();return[r.left,r.top,r.width,r.height]});
for(let i=0;i<12;i++){await p.mouse.move(tb[0]+80+i*90,tb[1]+tb[3]/2+Math.sin(i)*120);await p.waitForTimeout(60)}await p.screenshot({path:'c/st1.png'});
await p.goto(B+'contact.html');await p.waitForTimeout(1500);await p.screenshot({path:'c/ct0.png'});
await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(2200);await p.screenshot({path:'c/ct1.png'});
// transition: click Pricing link from contact
await p.evaluate(()=>scrollTo(0,0));await p.click('.links a[href="pricing.html"]');await p.waitForTimeout(450);await p.screenshot({path:'c/dive1.png'});await p.waitForTimeout(1300);await p.screenshot({path:'c/dive2.png'});
// mobile
const m=await P(390,844);await m.goto(B+'pricing.html');await m.waitForTimeout(1500);await m.screenshot({path:'c/m_pr.png'});
await m.goto(B+'work.html');await m.waitForTimeout(3500);await m.screenshot({path:'c/m_work.png'});
await m.goto(B+'project.html?p=fade');await m.waitForTimeout(1500);await m.screenshot({path:'c/m_proj.png'});
const ov=await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth);console.log('mobile overflow',ov);
console.log(errs.filter(e=>!/404|favicon/.test(e)).slice(0,10).join('\n')||'no errors');await b.close()})()
