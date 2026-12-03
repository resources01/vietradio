(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],d=document.documentElement;
/* true = tôn trọng 'Giảm chuyển động' của hệ điều hành (sẽ tắt toàn bộ chạy tự động) */
const RESPECT_REDUCED_MOTION=false,reduce=RESPECT_REDUCED_MOTION&&matchMedia('(prefers-reduced-motion:reduce)').matches,save=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
/* Light / Dark */
const tb=$('#themeBtn'),setT=t=>{d.dataset.bsTheme=t;save('vr-theme',t);tb.innerHTML=`<i class="fa-solid fa-${t=='dark'?'sun':'moon'}"></i>`};
setT(d.dataset.bsTheme);tb.onclick=()=>setT(d.dataset.bsTheme=='dark'?'light':'dark');
/* Đóng menu mobile sau khi chọn */
$$('#nav .nav-link').forEach(a=>a.addEventListener('click',()=>bootstrap.Collapse.getInstance($('#nav'))?.hide()));
/* Player: mỗi đài có thể có NHIỀU link (cách nhau bằng khoảng trắng), lỗi link nào thì tự thử link kế tiếp */
const au=$('#audio'),pb=$('#pBtn'),pt=$('#pTitle'),ps=$('#pSub'),L={hou:'Houston 1560 AM',dfw:'Dallas 1480 AM'};let st='hou',urls=[],ui=0,tm;
const tryNext=()=>{clearTimeout(tm);if(ui>=urls.length){ps.textContent='Không phát được – kiểm tra link stream hoặc mạng';return}
 au.src=urls[ui++];ps.textContent=`Đang kết nối… (${ui}/${urls.length})`;
 au.play().catch(e=>{if(e.name=='NotAllowedError')ps.textContent='Trình duyệt chặn tự phát – bấm nút Play'});
 tm=setTimeout(()=>{if(au.paused||au.readyState<3)tryNext()},9000)};
const play=title=>{if(title)pt.textContent=title;urls=(au.dataset[st]||'').split(/\s+/).filter(Boolean);ui=0;tryNext()};
au.addEventListener('error',tryNext);
au.addEventListener('playing',()=>{clearTimeout(tm);ps.textContent='LIVE · '+L[st]});
pb.onclick=()=>au.paused?play():au.pause();
au.onplay=()=>pb.innerHTML='<i class="fa-solid fa-pause"></i>';au.onpause=()=>pb.innerHTML='<i class="fa-solid fa-play"></i>';
$$('[data-st]').forEach(b=>b.onclick=()=>{st=b.dataset.st;$$('[data-st]').forEach(x=>x.classList.toggle('on',x==b));if(!au.paused)play()});
/* Dữ liệu Shows */
const box=$('#showData'),base=box.dataset.imgBase;
const shows=$$('li',box).map((li,i)=>({n:li.textContent.trim(),i,...li.dataset})),n=shows.length;
const card=s=>`<article class="show" style="--h:${s.i*19};--k:${s.i}" tabindex="0" role="button" aria-label="Nghe trực tiếp: ${s.n}" data-i="${s.i}"><div class="ph" style="background-image:url('${base+s.img}')"></div><i class="fa-solid fa-play go"></i><div class="meta"><small>${s.days}</small><h3>${s.n}</h3><span><i class="fa-regular fa-clock"></i> ${s.time}</span></div></article>`;
const html=a=>a.map(card).join(''),dup=a=>html(a)+html(a);
/* Kéo chuột / vuốt tay (pointer events) */
const dragX=(el,h,mouseOnly)=>{let on=0,sx=0,mv=0;
 el.addEventListener('pointerdown',e=>{if(e.button||(mouseOnly&&e.pointerType!='mouse'))return;on=1;mv=0;sx=e.clientX;h.start()});
 addEventListener('pointermove',e=>{if(!on)return;const x=e.clientX-sx;if(Math.abs(x)>6)mv=1;if(mv)h.move(x)});
 const up=()=>{if(on){on=0;h.end()}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault();mv=0}},true)};
/* Dải cuộn ngang: tự chạy + kéo chuột + vuốt tay */
const strip=(el,speed,snap,isP)=>{let hold=0,dr=0,x=0,s0=0;const pause=ms=>hold=performance.now()+ms;
 el.addEventListener('touchstart',()=>pause(3000),{passive:true});el.addEventListener('touchend',()=>pause(2500),{passive:true});
 dragX(el,{start:()=>{dr=1;s0=el.scrollLeft;el.classList.add('grabbing');el.style.scrollSnapType='none'},move:x=>el.scrollLeft=s0-x,end:()=>{dr=0;el.classList.remove('grabbing');pause(2500);el.style.scrollSnapType=''}},1);
 if(reduce)return;
 if(snap)setInterval(()=>{if(isP()||dr||performance.now()<hold)return;const w=el.firstElementChild.firstElementChild.offsetWidth+20;el.scrollLeft+w>el.scrollWidth-el.clientWidth-4?el.scrollTo({left:0,behavior:'smooth'}):el.scrollBy({left:w,behavior:'smooth'})},3000);
 else{x=el.scrollLeft=el.scrollWidth/2;(function f(){const h=el.scrollWidth/2,s=el.scrollLeft;
  if(s>=1.5*h)el.scrollLeft=x=s-h;else if(s<h/2)el.scrollLeft=x=s+h;
  if(!isP()&&!dr&&performance.now()>hold){x+=speed;el.scrollLeft=x}else x=el.scrollLeft;requestAnimationFrame(f)})()}};
/* Carousel theo chỉ số (coverflow, fan, dial, cylinder, wheel, accordion): tự chạy 3s + kéo/vuốt */
const carousel=(stage,fx,step,R,isP)=>{const cards=$$('.show',stage);let a=0,a0=0,t;
 const pos=()=>{cards.forEach((c,k)=>{let o=((k-a)%n+n)%n;if(o>n/2)o-=n;const b=Math.abs(o);c.style.setProperty('--o',o.toFixed(3));c.style.setProperty('--a',b.toFixed(3));c.classList.toggle('act',b<.5);c.classList.toggle('far',b>R);if(fx=='accordion')c.style.order=Math.round(o)+30});if(fx=='wheel')stage.style.setProperty('--rot',(-a*360/n)+'deg')};
 const run=()=>{clearInterval(t);if(!reduce)t=setInterval(()=>{if(isP())return;a=Math.round(a)+1;pos()},3000)};
 dragX(stage,{start:()=>{a0=a;clearInterval(t);stage.classList.add('drag')},move:x=>{a=a0-x/step;pos()},end:()=>{stage.classList.remove('drag');a=Math.round(a);pos();run()}});
 stage.addEventListener('click',e=>{const c=e.target.closest('.show');if(c){a=Math.round(a+parseFloat(c.style.getPropertyValue('--o')));pos()}});
 pos();run()};
const IDX={coverflow:[150,3],fan:[70,3],dial:[264,3],cylinder:[210,4],wheel:[160,99],accordion:[74,5]};
$$('.shows').forEach(sec=>{const fx=sec.dataset.fx,stage=$('.stage',sec);stage.classList.add('fx-'+fx);
 const isP=()=>sec.classList.contains('paused'),pz=document.createElement('button');pz.className='pz';pz.setAttribute('aria-label','Tạm dừng / chạy');pz.innerHTML='<i class="fa-solid fa-pause"></i>';pz.onclick=()=>{const p=sec.classList.toggle('paused');pz.innerHTML=`<i class="fa-solid fa-${p?'play':'pause'}"></i>`};$('h2',sec).append(pz);
 if(IDX[fx]){stage.classList.add('idx');stage.style.setProperty('--n',n);stage.innerHTML=`<div class="track">${html(shows)}</div>`;carousel(stage,fx,...IDX[fx],isP)}
 else if(fx=='lanes'){stage.innerHTML=[shows,[...shows].reverse()].map(a=>`<div class="strip"><div class="track">${dup(a)}</div></div>`).join('');$$('.strip',stage).forEach((s,i)=>strip(s,i?-.5:.5,0,isP))}
 else{stage.innerHTML=`<div class="strip"><div class="track">${fx=='cassette'?html(shows):dup(shows)}</div></div>`;strip($('.strip',stage),fx=='clothes'?.6:.8,fx=='cassette',isP)}
 stage.addEventListener('click',e=>{const c=e.target.closest('.show');c&&play(shows[c.dataset.i].n)});
 stage.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('.show')){e.preventDefault();e.target.click()}});
});
})();
