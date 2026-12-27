(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=window.matchMedia('(prefers-reduced-motion: reduce)');
  var calm=function(){return still.matches};
  function wait(ms){return new Promise(function(ok){setTimeout(ok,ms)})}
  // Runs fn once, the first time the element is properly on screen.
  function seen(el,fn,amount){
    if(!('IntersectionObserver' in window)){fn(el);return}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();fn(el)}})},{threshold:amount||.4});
    io.observe(el);
  }
  // Runs a few other words through a black block before it settles on its own.
  function flick(blk,words){
    if(calm()||!words.length)return Promise.resolve();
    var f=document.createElement('span');f.className='fl';f.setAttribute('aria-hidden','true');
    blk.appendChild(f);blk.classList.add('run');
    var i=0;
    return (function next(){
      if(i>=words.length){blk.classList.remove('run');f.remove();return Promise.resolve()}
      f.style.transform='';f.textContent=words[i++];
      var room=blk.clientWidth-2*f.offsetLeft;if(f.offsetWidth>room)f.style.transform='scaleX('+room/f.offsetWidth+')';
      return wait(150).then(next);
    })();
  }
  function svg(kind){
    var d={strike:['0 0 100 40','M2 24C14 12 30 28 47 19S80 12 98 20',1],circle:['0 0 100 60','M66 4C36 -1 4 8 3 30S30 58 55 57S98 48 97 27S62 2 34 7',1],under:['0 0 100 20','M2 11C20 4 38 14 58 8S86 6 98 10',1],tick:['0 0 60 60','M6 34C12 40 18 46 23 53C30 34 40 18 55 6',0]}[kind];
    return '<svg class="mark m-'+kind+'" viewBox="'+d[0]+'"'+(d[2]?' preserveAspectRatio="none"':'')+' aria-hidden="true"><path class="halo" d="'+d[1]+'"/><path d="'+d[1]+'"/></svg>';
  }

  $$('h1 [data-flick]').forEach(function(b){var w=b.dataset.flick.split('|');flick(b,w.slice(0,-1).concat(w.slice(0,-1)))});
  $$('.pu').forEach(function(p){p.classList.add('draw');seen(p,function(){p.classList.add('in')},.9)});
  $$('.wrong').forEach(function(w){seen(w,function(){w.classList.add('in')},.45)});

  /* ---------- home: words being guessed, one at a time ---------- */
  var stage=$('#stage');
  if(stage){
    var tray=$$('#tray span'), verdict=$('#verdict'), go=$('#guess'), box=$('#machine');
    // [words already there], then each guess: [three candidates, index of the one it picks]
    var scripts=[
      {start:'Bake a cake! Grandma',guess:[[['said','just','is'],1],[['baked','called','turned'],2],[['eighty.','left.','red.'],1]],mark:'strike',right:0,say:"Confident and wrong happen together more often than you'd think.",hear:'The right word was eighty.'},
      {start:"It's raining, so",guess:[[['take','bring','wear'],0],[['the','your','my'],1],[['coat.','boots.','umbrella.'],2]],mark:'tick',say:'Correct, stated with total confidence.'},
      {start:'A very well-read',guess:[[['autocomplete,','library,','person,'],0],[['but','not','and'],1],[['a','the','one'],0],[['tool.','mind.','book.'],1]],mark:'under',say:"We say this a lot. It's the single most useful way to remember how these tools behave."}
    ];
    var at=-1, busy=false, cake=$('#cake');
    function word(t){var s=document.createElement('span');s.className='word';s.textContent=t;stage.appendChild(s);stage.appendChild(document.createTextNode(' '));return s}
    function run(speak){
      if(busy)return;busy=true;go.setAttribute('aria-disabled','true');
      at=(at+1)%scripts.length;
      var sc=scripts[at], pace=calm()?0:1;
      stage.textContent='';verdict.textContent='';cake.classList.remove('in');stage.classList.toggle('cakey',sc.right!==undefined);
      sc.start.split(' ').forEach(word);
      var i=0,full=sc.start,prev=null;
      function step(){
        if(i>=sc.guess.length)return finish();
        var g=sc.guess[i++],t=g[0][g[1]];
        tray.forEach(function(k,n){k.textContent=g[0][n].replace(/[.,]$/,'');k.classList.remove('on')});
        if(prev&&!prev.keep){prev.el.replaceWith(Object.assign(document.createElement('span'),{className:'word',textContent:prev.t}))}
        var sl=document.createElement('span');sl.className='slot';sl.innerHTML='<span class="blk"><span class="w"></span></span>';
        $('.w',sl).textContent=t;stage.appendChild(sl);stage.appendChild(document.createTextNode(' '));
        full+=' '+t;prev={el:sl,t:t,keep:t==='autocomplete,'};
        var others=g[0].filter(function(x){return x!==t});
        return (pace?flick($('.blk',sl),others):Promise.resolve()).then(function(){tray[g[1]].classList.add('on');return wait(430*pace)}).then(step);
      }
      function finish(){
        prev.el.insertAdjacentHTML('beforeend',svg(sc.mark));
        // Wrong: hold it, dead certain, for a beat. Then the pen arrives.
        return wait(sc.right!==undefined?650*pace:60).then(function(){
          prev.el.classList.add('in');return wait(380*pace)}).then(function(){
          if(sc.right!==undefined){tray[sc.right].insertAdjacentHTML('beforeend',svg('circle'));cake.classList.add('in')}
          verdict.innerHTML=(speak?'<span class="sr">'+full+' </span>':'')+'<span>'+sc.say+(sc.hear?'<span class="sr"> '+sc.hear+'</span>':'')+'</span>';
          go.textContent=at===scripts.length-1?'Start again':'Guess another';
          go.removeAttribute('aria-disabled');busy=false;
        });
      }
      return wait(250*pace).then(step);
    }
    go.addEventListener('click',function(){run(true)});
    run(false);
  }

  /* ---------- moving pictures: vectors; query, key, value; training ---------- */
  $$('.fig').forEach(function(fig){
    var n=+fig.dataset.n, lis=$$('.steps li',fig), next=$('.next-s',fig), back=$('.back-s',fig), live=$('[aria-live]',fig), cur=0, token=0;
    var training=fig.id==='training', digits=$$('.t-dig text',fig), tw=$('.t-word',fig), tx=$('.t-x',fig);
    function show(k,speak){
      cur=k;token++;var mine=token;
      fig.dataset.step=k;
      lis.forEach(function(li,i){var on=i===Math.max(k,1)-1;li.classList.toggle('on',on);var b=$('.stp',li);if(on)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
      back.setAttribute('aria-disabled',String(k<=1));
      next.textContent=k>=n?'Start again':'Next step';
      if(speak)live.textContent='Step '+k+' of '+n+'. '+$('h4',lis[k-1]).textContent+'. '+$('p',lis[k-1]).textContent;
      if(training)train(k,mine);
    }
    function train(k,mine){
      fig.classList.remove('trying');tx.classList.remove('on');
      if(k===1&&!calm()){
        var t=0;(function tickle(){if(mine!==token||t++>16)return;digits.forEach(function(d){if(Math.random()<.45)d.textContent=Math.floor(Math.random()*10)});setTimeout(tickle,120)})();
      }
      if(k===3)tw.textContent='sandwich';
      if(k===4){
        if(calm()){tw.textContent='umbrella';return}
        var tries=['sandwich','homework','raincoat','umbrella'],i=0;fig.classList.add('trying');
        (function again(){
          if(mine!==token)return;
          tw.textContent=tries[i];tx.classList.remove('on');
          if(i===tries.length-1){fig.classList.remove('trying');return}
          setTimeout(function(){if(mine!==token)return;tx.classList.add('on');setTimeout(function(){i++;again()},450)},550);
        })();
      }
    }
    lis.forEach(function(li,i){$('.stp',li).addEventListener('click',function(){show(i+1,true)})});
    next.addEventListener('click',function(){show(cur>=n?1:cur+1,true)});
    back.addEventListener('click',function(){if(cur>1)show(cur-1,true)});
    show(calm()?1:0);
    if(!calm())seen($('.fs',fig),function(){if(cur===0)setTimeout(function(){if(cur===0)show(1)},500)},.6);
  });

  /* ---------- how much should you trust this? ---------- */
  var range=$('#range');
  if(range){
    var hi='Stable, settled facts: dates, definitions, things with one clear answer.', lo='Anything recent, contested, or personal: medical, legal, financial, or where real experts disagree.';
    var qs=[["What's the capital of the United States?",hi,'Higher trust'],['Explain how photosynthesis works.',hi,'Higher trust'],["What's in the news today?",lo,'Lower trust'],['Is this safe with my medication?',lo,'Lower trust']];
    var tq=$('#tq'), td=$('#td'), tb=$('#trustbox');
    var set=function(){
      var q=qs[range.value-1];
      tq.textContent='“'+q[0]+'”';tb.dataset.v=range.value;
      if(td.textContent!==q[1])td.textContent=q[1];
      range.setAttribute('aria-valuetext',q[2]+': '+q[0]);
    };
    range.addEventListener('input',set);set();
  }

  /* ---------- spot it: AI or not? ---------- */
  var spot=$('#spot');
  if(spot){
    var out=$('#spot-r'), said=$('#spot-t'), live=$('#spot-live'), again=$('#spot-again'), quote=$('[data-ai=true] blockquote'), plain=quote.textContent, run2=0, last;
    $$('.pick',spot).forEach(function(b){b.addEventListener('click',function(){
      var art=b.closest('article'), right=art.dataset.ai==='true', mine=++run2;last=b;
      quote.textContent='';
      var ws=plain.split(' ').map(function(w,i){if(i)quote.appendChild(document.createTextNode(' '));var s=document.createElement('span');s.className='q';s.textContent=w;quote.appendChild(s);return s});
      said.innerHTML=right
        ?'<p><strong class="vd">You got it.</strong> Passage A was written by AI. What gave it away?</p>'
        :'<p><strong class="vd">It fooled you.</strong> Passage A, the personal one, was written by AI. What made B seem less human?</p>';
      live.textContent=said.textContent;
      // The result takes the place of the button that was pressed.
      var y=b.getBoundingClientRect().top;
      art.appendChild(out);out.hidden=false;spot.classList.add('done');
      window.scrollBy({top:out.getBoundingClientRect().top-y,behavior:'instant'});
      again.focus({preventScroll:true});
      var low=out.getBoundingClientRect().bottom-innerHeight+20;
      if(low>0)window.scrollBy({top:low,behavior:calm()?'auto':'smooth'});
      if(calm()){ws.forEach(function(s){s.classList.add('on')});return}
      var i=0;(function sweep(){if(mine!==run2)return;for(var k=0;k<2&&i<ws.length;k++)ws[i++].classList.add('on');if(i<ws.length)setTimeout(sweep,40)})();
    })});
    again.addEventListener('click',function(){run2++;quote.textContent=plain;spot.classList.remove('done');live.textContent='';out.hidden=true;last.focus({preventScroll:true});$('#spot-it').scrollIntoView({block:'start'})});
  }

  /* ---------- 1848 or 1852 ---------- */
  var pair=$('#pair');
  if(pair){
    var pv=$('#pair-v'), pb=$('#pair-btn'), p1=$('#pick1');
    var reveal=function(on,cl,lead){
      pair.classList.toggle('done',on);p1.style.visibility=on?'hidden':'';
      $$('.cl',pair).forEach(function(c){var m=on&&c===cl;c.classList.toggle('mine',!!m);$('.vd',c).textContent=m?lead:''});
      pb.textContent=on?'Hide the answer':'Show which one is right';
      pv.textContent=on?(lead||'')+' “The treaty was signed in 1848.” Correct, stated with total confidence. “The treaty was signed in 1852.” Wrong, stated with the exact same confidence.':'';
    };
    $$('.yr',pair).forEach(function(b){b.addEventListener('click',function(){
      if(pair.classList.contains('done'))return;
      var cl=b.parentNode;reveal(true,cl,cl.classList.contains('right')?'Right.':'Not quite.');
      var r=cl.getBoundingClientRect(),head=innerWidth>1330?70:0;
      if(r.bottom>innerHeight)window.scrollBy({top:Math.min(r.bottom-innerHeight+12,r.top-head),behavior:calm()?'auto':'smooth'});
      else if(r.top<head)window.scrollBy({top:r.top-head,behavior:calm()?'auto':'smooth'});
    })});
    pb.addEventListener('click',function(){reveal(!pair.classList.contains('done'))});
  }

  /* ---------- myth or fact? ---------- */
  var quiz=$('#quiz');
  if(quiz){
    var items=$$('li',quiz), end=$('#quiz-end'), score=0;
    var goTo=function(i,focus){
      items.forEach(function(li,k){li.classList.toggle('cur',k===i)});
      quiz.hidden=i>=items.length;end.hidden=i<items.length;
      if(i>=items.length)$('.qs',end).textContent="That's all five. You got "+score+' of 5.';
      if(focus){(i<items.length?$('.qs',items[i]):end).focus({preventScroll:true});$('#myth-or-fact').scrollIntoView({block:'start'})}
    };
    items.forEach(function(li,i){
      $$('[data-pick]',li).forEach(function(b){b.addEventListener('click',function(){
        if(li.classList.contains('done'))return;
        var ok=b.dataset.pick===li.dataset.answer;if(ok)score++;
        $('.vd',li).textContent=ok?'Right.':'Not quite.';
        b.classList.add('mine');b.setAttribute('aria-pressed','true');
        $('[data-pick='+li.dataset.answer+']',li).classList.add('correct');
        li.classList.add('done');
        // Bring the answer and the next button into view, but keep the buttons just pressed.
        var low=$('.nx',li).getBoundingClientRect().bottom+20-innerHeight, room=$('.mf',li).getBoundingClientRect().top-(innerWidth>1330?84:14);
        if(low>0)window.scrollBy({top:Math.min(low,room),behavior:calm()?'auto':'smooth'});
      })});
      $('.nx button',li).addEventListener('click',function(){goTo(i+1,true)});
    });
    $('#quiz-again').addEventListener('click',function(){
      score=0;items.forEach(function(li){li.classList.remove('done');$('.vd',li).textContent='';$$('[data-pick]',li).forEach(function(b){b.classList.remove('mine','correct');b.removeAttribute('aria-pressed')})});goTo(0,true);
    });
    goTo(0);
  }

  /* ---------- printing ---------- */
  var root=document.documentElement;
  $$('[data-print]').forEach(function(b){b.addEventListener('click',function(){root.classList.add('only3');window.print()})});
  var opened=[];
  window.addEventListener('beforeprint',function(){opened=$$('details:not([open])');opened.forEach(function(d){d.open=true})});
  window.addEventListener('afterprint',function(){root.classList.remove('only3');opened.forEach(function(d){d.open=false})});

  // A link straight to an explainer opens it.
  function openHash(){var d=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS')d.open=true}
  window.addEventListener('hashchange',openHash);openHash();
})();
