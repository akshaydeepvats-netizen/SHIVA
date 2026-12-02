/* SHIVA live background: Ganga flow-field particles, aurora curtains and a slowly turning mandala (the mandala is CSS). */
(function(){
  var A=document.getElementById('bgA'),P=document.getElementById('bgP');
  if(!A||!P||!A.getContext||!P.getContext)return;
  var ac=A.getContext('2d'),pc=P.getContext('2d');
  var W=1,H=1,dpr=1,N=0,parts=[],mouse={x:-9999,y:-9999,on:false};
  var dark=true,raf=0,t0=performance.now(),lastTheme=-9999,lastFrame=0,avg=16,lastAdj=0;
  var reduce=false;
  try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}

  function readTheme(){
    try{
      var c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if(c&&c.length>=3)dark=(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255<0.5;
    }catch(e){}
  }
  function spawn(anywhere){
    var x=Math.random()*W,y=Math.random()*H;
    var life=Math.round(260+Math.random()*420);
    return {x:x,y:y,px:x,py:y,s:0.55+Math.random()*0.95,ph:Math.random()*6.28,life:anywhere?Math.round(Math.random()*life):life,max:life};
  }
  function size(){
    W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);
    dpr=Math.min(window.devicePixelRatio||1,1.5);
    P.width=Math.round(W*dpr);P.height=Math.round(H*dpr);
    A.width=Math.max(2,Math.round(W/6));A.height=Math.max(2,Math.round(H/6));
    pc.setTransform(dpr,0,0,dpr,0,0);
    N=Math.round(Math.min(220,Math.max(70,W*H/9000)));
    while(parts.length<N)parts.push(spawn(true));
    parts.length=N;
  }
  function angle(x,y,t){
    return Math.sin(x*0.0019+t*0.00018)*1.7+Math.cos(y*0.0023-t*0.00014)*1.7+Math.sin((x+y)*0.0009+t*0.0001)*1.2+0.35;
  }
  function step(p,t){
    var a=angle(p.x,p.y,t),sp=p.s*1.15,vx=Math.cos(a)*sp,vy=Math.sin(a)*sp;
    if(mouse.on){
      var dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy;
      if(d2<32400){var d=Math.sqrt(d2)+0.01,f=(1-d/180)*2.4;vx+=(-dy/d)*f+(dx/d)*f*0.5;vy+=(dx/d)*f+(dy/d)*f*0.5;}
    }
    p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy;p.life--;
    if(p.life<=0||p.x<-20||p.x>W+20||p.y<-20||p.y>H+20){var n=spawn(false);p.x=p.px=n.x;p.y=p.py=n.y;p.s=n.s;p.ph=n.ph;p.life=p.max=n.life;}
  }
  function drawParticles(t){
    pc.globalCompositeOperation='destination-out';
    pc.fillStyle='rgba(0,0,0,0.07)';
    pc.fillRect(0,0,W,H);
    pc.globalCompositeOperation=dark?'lighter':'source-over';
    pc.lineWidth=1.7;pc.lineCap='round';
    for(var i=0;i<parts.length;i++){
      var p=parts[i];step(p,t);
      var fade=Math.min(1,p.life/60,(p.max-p.life)/40);
      if(fade<=0)continue;
      var h=Math.round(190+150*(0.5+0.5*Math.sin(p.ph+t*0.0003)));
      pc.strokeStyle=dark?'hsla('+h+',95%,66%,'+(fade*0.95).toFixed(2)+')':'hsla('+h+',85%,42%,'+(fade*0.55).toFixed(2)+')';
      pc.beginPath();pc.moveTo(p.px,p.py);pc.lineTo(p.x,p.y);pc.stroke();
    }
  }
  var COLS=['92,225,255','155,123,255','255,106,169'];
  function drawAurora(t){
    var w=A.width,h=A.height;
    ac.setTransform(1,0,0,1,0,0);
    ac.globalCompositeOperation='source-over';
    ac.clearRect(0,0,w,h);
    ac.globalCompositeOperation=dark?'lighter':'source-over';
    var base=dark?0.34:0.3;
    for(var k=0;k<3;k++){
      var yc=h*(0.22+0.28*k)+Math.sin(t*0.00012+k*2)*h*0.08,amp=h*(0.14+0.04*k),th=h*(0.2+0.05*k);
      for(var x=0;x<w;x++){
        var u=x/w;
        var off=Math.sin(u*5.2+t*0.00031+k*1.7)*amp+Math.sin(u*11+t*0.0005+k)*amp*0.35;
        var curtain=0.55+0.45*Math.sin(u*9+t*0.00045+k*2.3);
        var y=yc+off,g=ac.createLinearGradient(0,y-th,0,y+th);
        g.addColorStop(0,'rgba('+COLS[k]+',0)');
        g.addColorStop(0.5,'rgba('+COLS[k]+','+(base*curtain).toFixed(3)+')');
        g.addColorStop(1,'rgba('+COLS[k]+',0)');
        ac.fillStyle=g;ac.fillRect(x,y-th,1.2,th*2);
      }
    }
  }
  function frame(now){
    var t=now-t0,dt=now-lastFrame;lastFrame=now;
    if(now-lastTheme>1000){readTheme();lastTheme=now;}
    drawAurora(t);drawParticles(t);
    if(dt>0&&dt<200){
      avg=avg*0.95+dt*0.05;
      if(avg>26&&N>60&&now-lastAdj>1500){N=Math.max(60,Math.round(N*0.8));parts.length=N;lastAdj=now;}
    }
    raf=requestAnimationFrame(frame);
  }
  function still(){
    readTheme();drawAurora(6000);
    for(var s=0;s<240;s++)drawParticles(s*16);
  }
  function start(){
    cancelAnimationFrame(raf);
    size();readTheme();
    if(reduce){still();return;}
    raf=requestAnimationFrame(frame);
  }
  var rt=0;
  window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(start,200);});
  window.addEventListener('pointermove',function(e){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;},{passive:true});
  window.addEventListener('pointerleave',function(){mouse.on=false;},{passive:true});
  window.addEventListener('blur',function(){mouse.on=false;});
  try{
    var mq=window.matchMedia('(prefers-color-scheme: dark)');
    var re=function(){readTheme();if(reduce)still();};
    if(mq.addEventListener)mq.addEventListener('change',re);
  }catch(e){}
  start();
})();
