"use strict";

window.SGBGarden = (() => {
  const W = 960, H = 570, X = 480, Y = 370;
  const beds = [
    {n:1,x:303,y:284,walk:[480,282],corners:[[207,232],[431,232],[421,344],[154,344]]},
    {n:2,x:656,y:284,walk:[480,310],corners:[[529,232],[753,232],[806,344],[539,344]]},
    {n:3,x:276,y:463,walk:[480,449],corners:[[150,397],[420,397],[410,530],[91,530]]},
    {n:4,x:681,y:463,walk:[480,477],corners:[[540,397],[810,397],[869,530],[550,530]]},
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const svg=(tag,attrs)=>`<${tag} ${attrs}/>`;
  const coords=pts=>pts.map(a=>a.join(",")).join(" ");
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=value;return n;};
  function scenery(){
    const p=[];
    p.push('<svg class="gd-land" viewBox="0 0 960 570" aria-hidden="true">');
    p.push('<defs><linearGradient id="gdGrass" x2="0" y2="1"><stop stop-color="#8da955" stop-opacity="0"/><stop offset=".14" stop-color="#a8b969"/><stop offset=".56" stop-color="#a8bb65"/><stop offset="1" stop-color="#819d53"/></linearGradient><linearGradient id="gdSoil" x2="0" y2="1"><stop stop-color="#ae7d50"/><stop offset="1" stop-color="#825339"/></linearGradient><linearGradient id="gdPath" x2="0" y2="1"><stop stop-color="#efcf97"/><stop offset="1" stop-color="#d4ac70"/></linearGradient></defs>');
    p.push('<path fill="url(#gdGrass)" d="M0 188Q135 174 247 197T477 204T734 187T960 189V570H0Z"/>');
    for(let i=0;i<200;i++){
      const x=(i*157+18)%960,y=209+(i*137%359);
      p.push(svg("ellipse",`cx="${x}" cy="${y}" rx="${2+i%6}" ry="${1+i%3}" fill="${i%2?"#d7dc9c":"#637d48"}" opacity="${.1+(i%4)*.022}"`));
    }
    p.push('<path d="M-10 542Q227 537 482 546T978 541L978 568Q745 570 488 566T-10 567Z" fill="#cba267" stroke="#a88855" stroke-width="2.5"/>');
    p.push('<path d="M484 193L458 217 445 349 130 337 111 397 444 390 437 570H523L516 390 849 397 830 337 515 349 502 217Z" fill="url(#gdPath)" stroke="#c29d61" stroke-width="3" stroke-linejoin="round"/>');
    p.push('<path d="M116 379Q480 362 844 379M480 220L480 350M480 391V561" fill="none" stroke="#ffe1a1" stroke-width="2" stroke-dasharray="7 9" opacity=".42"/>');
    for(const b of beds){
      const [a,c,d,e]=b.corners;
      p.push(svg("polygon",`points="${coords(b.corners.map(([x,y])=>[x+8,y+10]))}" fill="#58663b" opacity=".30"`));
      p.push(svg("polygon",`points="${coords([a,c,[d[0],d[1]+8],[e[0],e[1]+8]])}" fill="#69462f" stroke="#654232" stroke-width="3"`));
      p.push(svg("polygon",`points="${coords(b.corners)}" fill="url(#gdSoil)" stroke="#e3b577" stroke-width="5" stroke-linejoin="round"`));
      for(let row=1;row<=5;row++){
        const t=row/6,[lx,ly]=lerp(a,e,t),[rx,ry]=lerp(c,d,t), bump=b.n<3?3:5;
        p.push(svg("path",`d="M${lx+12} ${ly} Q${(lx+rx)/2} ${ly-bump} ${rx-12} ${ry}" fill="none" stroke="#634029" stroke-width="${b.n<3?4:5}" stroke-linecap="round" opacity=".58"`));
        p.push(svg("path",`d="M${lx+14} ${ly-3} Q${(lx+rx)/2} ${ly-bump-3} ${rx-14} ${ry-3}" fill="none" stroke="#d7a675" stroke-width="2" stroke-linecap="round" opacity=".58"`));
      }
    }
    for(let i=0;i<100;i++){
      const x=(i*131+31)%960,y=212+(i*73%355);
      if((x<145||(x>815)||(y<226&&x<451)||(y<226&&x>522))&&(y<365||x<70||x>895)){
        p.push(svg("path",`d="M${x} ${y}l-4 -6m4 6v-8m0 8l5 -5" fill="none" stroke="${i%3===0?"#dce3a0":"#678c4d"}" stroke-width="1.7" stroke-linecap="round"`));
        if(i%7===0)p.push(svg("circle",`cx="${x+4}" cy="${y-6}" r="2" fill="#fbdb91"`));
      }
    }
    for(const [x,y] of [[108,248],[145,224],[812,224],[852,242],[890,264],[65,315],[901,355],[57,475],[900,503]]){
      p.push(`<g transform="translate(${x} ${y})"><ellipse cx="5" cy="5" rx="23" ry="7" fill="#526d41" opacity=".34"/><path d="M-2 4h5l2-21H-3z" fill="#80603f"/><path d="M-23-19c-7-12 3-21 13-22 5-9 23-10 30 1 13 2 16 15 8 24-7 10-40 12-51-3Z" fill="#668d4f" stroke="#577644" stroke-width="2"/><path d="M-20-26c-1-12 9-17 15-14 7-8 22-5 25 4 6 1 8 5 8 9-10-5-16-5-22-1-12-4-17-2-26 2Z" fill="#a6c170"/></g>`);
    }
    return p.join("")+'</svg>';
  }
  function mount(root,api){
    const stage=make("div","gd-stage");
    stage.tabIndex=0;
    stage.setAttribute("aria-label","도심 텃밭. 길을 선택하거나 방향키로 걸을 수 있어요.");
    stage.innerHTML=scenery();
    const place=(n,x,y)=>{n.style.left=x/W*100+"%";n.style.top=y/H*100+"%";};
    const hud=make("div","gd-hud");hud.append(make("b","","호숫가 텃밭"),make("small","","도심 속 네 구획"));stage.append(hud);
    const player=make("div","gd-actor gd-player"), feet=make("div","gd-feet"), art=make("div","gd-art");
    art.innerHTML=api.playerMarkup || '<span class="gd-avatar-fallback">나</span>';
    player.append(feet,art);
    stage.append(player);
    const badge=make("div","gd-feedback","흙길을 눌러 걸어가 봐");badge.setAttribute("aria-live","polite");
    const cursor=make("div","gd-destination");cursor.hidden=true;stage.insertBefore(cursor,player);
    const toolMarkup = [
      '<svg viewBox="0 0 32 26"><path fill="none" stroke="#285355" stroke-width="2.5" d="M9 13Q8 3 18 4q6 0 6 8M24 15l6-5"/><path d="M10 12h13l2 10H8Z" fill="#68a5a2" stroke="#285355" stroke-width="1.6"/><path d="m24 15 5-8 2 1-4 9" fill="#9cc3ae" stroke="#285355" stroke-width="1.4"/><path d="M28 7h4" stroke="#285355" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 32 29"><path d="M7 25 24 5" stroke="#65422b" stroke-width="4" stroke-linecap="round"/><path d="M7 25 24 5" stroke="#d5a05f" stroke-width="2" stroke-linecap="round"/><path d="m19 4 9-2 3 5-9 2Z" fill="#99a9aa" stroke="#435459" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    ];
    const cartMarkup='<svg viewBox="0 0 60 40"><path d="m17 24-14-6m16 11L3 22" stroke="#654831" stroke-width="2.7" stroke-linecap="round"/><path d="M14 14h42l-5 18H20Z" fill="#bd8753" stroke="#654831" stroke-width="2"/><path d="M20 22h31m-27 5h25" stroke="#e9ad68" stroke-width="1.4"/><path d="M20 14c-1-10 7-12 14-3 3-9 12-9 18 3" fill="#77a957" stroke="#516e44" stroke-width="1.6"/><circle cx="30" cy="14" r="4" fill="#e7934f"/><circle cx="43" cy="13" r="3.5" fill="#df734d"/><circle cx="41" cy="32" r="6" fill="#524936"/><circle cx="41" cy="32" r="2.2" fill="#d4ab6e"/></svg>';
    const fieldActor=make("div","gd-actor gd-worker");
    const figure=make("span","gd-worker-figure");
    const tool=make("span","gd-worker-tool");
    const cart=make("span","gd-worker-cart");
    const workerImg=make("img","gd-worker-img");
    workerImg.alt="";
    tool.setAttribute("aria-hidden","true");
    cart.setAttribute("aria-hidden","true");
    cart.innerHTML=cartMarkup;
    figure.append(workerImg,tool,cart,make("i","gd-work-fx"));
    const fieldName=make("span","gd-worker-name");
    fieldActor.append(make("div","gd-feet"),figure,fieldName);
    stage.append(fieldActor);
    const tractor=make("div","gd-tractor");
    tractor.setAttribute("aria-hidden","true");
    tractor.innerHTML='<svg viewBox="0 0 100 52"><ellipse cx="50" cy="46" rx="44" ry="5" fill="#4b482b" opacity=".28"/><path d="M21 34h62l8 5H12z" fill="#6a5640" stroke="#4c3e2d" stroke-width="2"/><path d="M27 14h34l11 20H22Z" fill="#581f26" stroke="#542f25" stroke-width="2"/><path d="M27 13 45 8h28l-9 11H26Z" fill="#df7361" stroke="#6c372c" stroke-width="2"/><path d="M61 19h24l5 15H62Z" fill="#b94a43" stroke="#66372d" stroke-width="2"/><path d="M82 20h6l3 8h-8z" fill="#ffe1a1"/><path d="M46 13v-7h6" fill="none" stroke="#4d463b" stroke-width="3" stroke-linecap="round"/><path d="m27 21-12-8H6M17 16 8 21" fill="none" stroke="#564232" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="35" r="12" fill="#343836" stroke="#252b27" stroke-width="2"/><circle cx="37" cy="35" r="5" fill="#eabd7c"/><circle cx="78" cy="36" r="9" fill="#343836" stroke="#252b27" stroke-width="2"/><circle cx="78" cy="36" r="3.7" fill="#eabd7c"/><path class="gd-wheel-mark" d="M37 28v14m-7-7h14m34-5v12m-6-6h12" stroke="#848878" stroke-width="1" opacity=".75"/></svg>';
    const driver=make("img","gd-driver-img"); driver.alt="";
    const driverName=make("span","gd-driver-name");
    tractor.append(driver,driverName);
    stage.insertBefore(tractor,player);
    let assignedDriver=false;
    const route=[
      {x:238,y:359,wait:2200,task:"water"},
      {x:687,y:359,wait:2000,task:"hoe"},
      {x:609,y:386,wait:900,task:"cart"},
      {x:260,y:386,wait:1200,task:"cart"},
    ];
    const pacing=route.map((p,i)=>{
      const next=route[(i+1)%route.length];
      return {...p,next,walk:Math.max(420,Math.hypot(p.x-next.x,p.y-next.y)/(p.task==="cart"?116:160)*1000)};
    });
    const cycle=pacing.reduce((sum,p)=>sum+p.wait+p.walk,0);
    let ambientRaf=0, ambientOrigin=0;
    let pos=[480,548], target=pos, queue=[], last=0, raf=0, goalLabel="";
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    function paintAmbient(now){
      if(!ambientOrigin)ambientOrigin=now;
      const elapsed=now-ambientOrigin;
      if(!fieldActor.hidden){
        let at=reduced?0:elapsed%cycle, stop=pacing[0];
        for(const p of pacing){
          if(at<p.wait+p.walk){stop=p;break;}
          at-=p.wait+p.walk;
        }
        const moving=!reduced && at>=stop.wait;
        const q=moving?Math.min(1,(at-stop.wait)/stop.walk):0;
        const wx=stop.x+(stop.next.x-stop.x)*q, wy=stop.y+(stop.next.y-stop.y)*q;
        place(fieldActor,wx,wy);fieldActor.dataset.x=wx.toFixed(1);
        fieldActor.dataset.phase=moving?"walk":"work";
        fieldActor.classList.toggle("is-left", moving ? stop.next.x<stop.x : stop.task!=="hoe");
        if(fieldActor.dataset.task!==stop.task){
          fieldActor.dataset.task=stop.task;
          tool.innerHTML=stop.task==="cart"?"":toolMarkup[stop.task==="water"?0:1];
          tool.hidden=stop.task==="cart";
          cart.hidden=stop.task!=="cart";
        }
      }
      const drive=elapsed%10600;
      tractor.hidden=!assignedDriver||(!reduced&&drive>8900);
      if(!tractor.hidden){
        const q=reduced?.24:drive/8900, reverse=!reduced&&Math.floor(elapsed/10600)%2===1;
        const tx=reverse?W+65-q*(W+130):-65+q*(W+130);
        place(tractor,tx,554);tractor.dataset.x=tx.toFixed(1);
        tractor.classList.toggle("is-left",reverse);
      }
      ambientRaf=requestAnimationFrame(paintAmbient);
    }

    function paint(){place(player,...pos);player.dataset.x=pos[0].toFixed(1);player.dataset.y=pos[1].toFixed(1);}
    function step(now){
      const dt=Math.min(.042,(now-(last||now))/1000);last=now;
      const dx=target[0]-pos[0],dy=target[1]-pos[1], dist=Math.hypot(dx,dy);
      if(dist<=Math.max(1,dt*330)){pos=target;paint();if(queue.length){target=queue.shift();}
        else {player.classList.remove("is-moving");cursor.hidden=true;raf=0;last=0;if(goalLabel)badge.textContent=goalLabel;return;}}
      else{pos=[pos[0]+dx/dist*dt*330,pos[1]+dy/dist*dt*330];paint();if(Math.abs(dx)>4)player.classList.toggle("is-left",dx<0);}
      raf=requestAnimationFrame(step);
    }
    function project(x,y){
      const v=[X,clamp(y,218,550)], h=[clamp(x,132,828),Y];
      return Math.hypot(x-v[0],y-v[1])<=Math.hypot(x-h[0],y-h[1])?v:h;
    }
    function walk(goal,label){
      goalLabel=label||"";
      if(raf)cancelAnimationFrame(raf);last=0;
      if(reduced){pos=goal;paint();cursor.hidden=true;player.classList.remove("is-moving");if(goalLabel)badge.textContent=goalLabel;return;}
      queue=(Math.abs(pos[0]-goal[0])<1.5||Math.abs(pos[1]-goal[1])<1.5)?[goal]:[[X,Y],goal];
      target=queue.shift();
      place(cursor,...goal);cursor.hidden=false;
      player.classList.add("is-moving");
      raf=requestAnimationFrame(step);
    }
    paint();
    for(const b of beds){
      const n=make("button","gd-plot",b.n+"번 밭");n.type="button";n.dataset.plot=String(b.n);
      place(n,b.x,b.y);stage.append(n);
      n.addEventListener("click",ev=>{ev.stopPropagation();walk(b.walk,b.n+"번 밭 앞에 도착했어");});
    }
    stage.addEventListener("click",e=>{
      if(e.target.closest("button"))return;
      const rect=stage.getBoundingClientRect();
      walk(project((e.clientX-rect.left)/rect.width*W,(e.clientY-rect.top)/rect.height*H));
    });
    stage.addEventListener("keydown",e=>{
      const move={ArrowUp:[0,-38],ArrowDown:[0,38],ArrowLeft:[-45,0],ArrowRight:[45,0]}[e.key];
      if(!move||e.target!==stage)return;
      e.preventDefault();
      walk(project(pos[0]+move[0],pos[1]+move[1]));
    });
    const crew=make("section","gd-crew");
    const header=make("div","gd-crew-head");
    const count=make("span","gd-crew-count");header.append(make("h3","","텃밭 직원"),count);
    const slots=make("div","gd-slots"), selects=[];
    for(let i=0;i<2;i++){
      const label=make("label","gd-slot");
      const select=make("select");select.dataset.gardenSlot=String(i);select.setAttribute("aria-label",i===0?"경운기 직원":"밭일 직원");
      label.append(make("span","",i===0?"경운기":"밭일"),select);slots.append(label);selects.push(select);
      select.addEventListener("change",()=>{api.setSlot(i,select.value);refreshCrew();});
    }
    const note=make("p","gd-crew-note");
    crew.append(header,slots,note);
    function refreshCrew(){
      const {choices, assigned}=api.readCrew();
      count.textContent=`${assigned.filter(Boolean).length} / 2명`;
      note.textContent=choices.length?"대기 중인 직원만 배치할 수 있어.":"대기 중인 직원이 없어. 직원 채용이나 매장 배치를 먼저 확인해 봐.";
      selects.forEach((sel,i)=>{
        sel.replaceChildren(new Option("미배치",""));
        for(const person of choices){if(person.name!==assigned[1-i])sel.add(new Option(person.name,person.name));}
        sel.value=assigned[i]||"";
        const person=choices.find(x=>x.name===sel.value);
        if(i===0){
          assignedDriver=Boolean(person);
          if(person){driver.src=person.image||"";driverName.textContent=person.name;}
        }else{
          fieldActor.hidden=!person;
          if(person){workerImg.src=person.image||"";fieldName.textContent=person.name;}
        }
      });
    }
    const scene=make("div","gd-layout"), view=make("div","gd-view");
    view.append(stage,badge);scene.append(view,crew);
    refreshCrew();root.append(scene);
    ambientRaf=requestAnimationFrame(paintAmbient);
    return ()=>{if(raf)cancelAnimationFrame(raf);if(ambientRaf)cancelAnimationFrame(ambientRaf);};
  }
  return {mount};
})();
