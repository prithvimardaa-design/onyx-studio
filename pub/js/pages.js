import{a as g,b as k,c as v,e as y,f as r,h as $,j as w,o as u,p as m}from"./chunk-XKAI6GRY.js";var f=document.body.dataset.page;if(f==="project"){let e=$(new URLSearchParams(location.search).get("p")),c=r.indexOf(e),i=r[(c+1)%r.length],l={Streetwear:[["Drop page","Countdown, release and sold-out states for each limited run."],["Product pages","One page per piece, the photography doing the selling."],["WhatsApp ordering","Size and colour land in your chat, ready to confirm."]],Lifestyle:[["Routine builder","Pick your skin type, get the order to use things in."],["Product pages","Texture close-ups that open as you scroll."],["Online store","Cart and checkout that match the brand."]],Caf\u00E9:[["Menu","Easy to update, readable on a phone at the table."],["Table booking","Pick a time on the page, confirmed on WhatsApp."],["The room","Photos of the space so people know the vibe before they come."]],Salon:[["Services","Every service with its time, price and the tools it takes."],["Slot booking","Two taps to pick a slot, lands in WhatsApp."],["Team","Who cuts, what they are known for."]]};document.title=`${e.name} \xB7 Onyx\xAE`,g("main").innerHTML=`
  <header class="pHero">
    <img src="img/${e.imgs[0]}.webp" alt="${e.name} concept, ${e.kind.toLowerCase()}" class="pHeroImg" data-par>
    <div class="pHeroShade"></div>
    <div class="pHeroText wrap"><p class="kicker">${e.kind} \xB7 Concept</p><h1 class="h1 pTitle"><span>${e.name}</span></h1></div>
  </header>
  <section class="band pIntro">
    <p class="kicker">The idea</p>
    <p class="h2" data-reveal>${e.line}</p>
    <p class="body" data-reveal>${e.more}</p>
  </section>
  <section class="pBig"><img src="img/${e.imgs[1]}.webp" alt="" data-par></section>
  <section class="band">
    <p class="kicker">What the site does</p>
    <ol class="feat">${l[e.kind].map(([s,o],d)=>`<li><span class="fn">0${d+1}</span><h3>${s}</h3><p>${o}</p></li>`).join("")}</ol>
    <p class="note">A self-initiated concept. The live demo site for this niche is being built next.</p>
    <a class="btn solid mag" href="${y(`Hi Onyx, I run a ${e.kind.toLowerCase()} brand and liked the ${e.name} concept.`)}" target="_blank" rel="noopener"><span class="in">Want one like this?</span></a>
  </section>
  <a class="pNext" href="project.html?p=${i.id}" data-cursor="Next">
    <span class="kicker">Next concept</span><span class="h1">${i.name}</span>
    <img src="img/${i.imgs[0]}.webp" alt="">
  </a>`,sessionStorage.getItem("onyx:grow")&&(sessionStorage.removeItem("onyx:grow"),document.documentElement.classList.remove("dived")),m({current:"work.html"}),requestAnimationFrame(()=>document.body.classList.add("in"));let p=k("[data-par]");addEventListener("scroll",()=>p.forEach(s=>{let o=s.parentElement.getBoundingClientRect();s.style.transform=`translateY(${(-o.top*.18).toFixed(1)}px) scale(1.12)`}),{passive:!0})}if(f==="studio"){u(),m({current:"studio.html",ribbon:!0});let e=g("#trail"),c=0,i=0,l=0,p=r.flatMap(t=>t.imgs),s=(t,n,h)=>{if(Math.hypot(t-c,n-i)<Math.min(90,e.clientWidth*.16))return;c=t,i=n;let a=document.createElement("img");a.src=`img/${p[l++%p.length]}.webp`,a.alt="",a.style.left=t+"px",a.style.top=n+"px",a.style.rotate=Math.random()*10-5+"deg",e.appendChild(a),setTimeout(()=>a.remove(),1e3),h&&l%2&&w(500+Math.random()*300,.03,"sine",.015)},o=!0,d=!1;e.addEventListener("pointermove",t=>{let n=e.getBoundingClientRect();o=!1,s(t.clientX-n.left,t.clientY-n.top,!0)}),e.addEventListener("pointerleave",()=>o=!0),new IntersectionObserver(([t])=>d=t.isIntersecting).observe(e),v||(function t(n){if(requestAnimationFrame(t),!o||!d)return;let h=e.clientWidth,a=e.clientHeight,b=n/1100;s(h/2+Math.sin(b)*h*.34,a/2+Math.sin(b*2)*a*.26,!1)})(0)}f==="contact"&&(u(),m({current:"contact.html"}));
