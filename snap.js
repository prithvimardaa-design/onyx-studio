const {chromium}=require('/opt/npm-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:5100/work.html?held');await p.addStyleTag({content:'#cursor,.tagFloat{display:none!important}'});await p.waitForTimeout(6000);await p.screenshot({path:'pub/tex/good.png'});
console.log(errs.join('\n')||'ok');await b.close()})()
