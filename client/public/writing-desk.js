(() => {
  'use strict';
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const stop = new Set(['a','an','the','to','of','and','is','in','for','what','how','does','do','my','when','i','can','you','should','a','how','about','with','difference','between','it','me','explain','tell']);
  const tokens = text => normalize(text).split(' ').filter(Boolean);
  const variants = (a,b) => {
    if (a.length < 4 || Math.abs(a.length-b.length)>1) return false;
    if (a.length>b.length) return variants(b,a);
    let i=0; while(i<a.length&&a[i]===b[i]) i++;
    if (a.length!==b.length) return a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) || (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  };
  function score(entry, value) {
    const q = normalize(value);
    const query = [...new Set(tokens(q))];
    const meaningful = query.filter(t=>!stop.has(t));
    if (!query.length) return -1;
    let total = 0, strongest = 0;
    if (q.length>2 && (entry.title===q || entry.title.startsWith(q))) return 90+q.length;
    for (const term of meaningful.length ? meaningful : query) {
      let match = 0;
      if (entry.titleTokens.has(term)) match = 13;
      else if (entry.metaTokens.has(term)) match = 8;
      else if (term.length>=2 && [...entry.titleTokens].some(w=>w.startsWith(term))) match = 6;
      else if (entry.bodyTokens.has(term)) match = 4;
      else if (term.length>=3 && [...entry.metaTokens].some(w=>w.startsWith(term))) match = 3;
      else if ([...entry.titleTokens,...entry.metaTokens].some(w=>variants(term,w))) match = 1;
      if (!match) return -1;
      total += match;
      strongest = Math.max(strongest, match);
    }
    // Require relevance in the title, description or explicit aliases; incidental body mentions aren't enough.
    const terms=meaningful.length || query.length;
    if (entry.format==='article' && (strongest<6 || total/terms<5)) return -1;
    return total + (entry.title.includes(q) ? 24 : 0);
  }
  const controls = document.querySelector('[data-hub-controls]');
  if(!controls) return;
  const form = controls.querySelector('form');
  const {q:input,topic,format,sort} = form.elements;
  const answersOnly = !format;
  const grid = document.querySelector('#hub-results');
  const answerGrid = document.querySelector('#hub-answer-results');
  const answerLane = document.querySelector('#hub-answer-lane');
  const articleTitle = document.querySelector('#hub-articles-title');
  const libraryTitle = document.querySelector('#hub-library-title');
  const searchAll = document.querySelector('#hub-search-all');
  const fallback = document.querySelector('#hub-grok');
  const promptBox = document.querySelector('#hub-grok-prompt');
  const promptStatus = document.querySelector('#hub-grok-status');
  const suggestions = document.querySelector('#hub-suggestions');
  const empty = document.querySelector('#hub-empty');
  const count = document.querySelector('#hub-count');
  const feature = document.querySelector('#hub-feature');
  const more = document.querySelector('#hub-more');
  const pageSize = 9;
  let limit = pageSize, active = -1, selected = [];
  const all = [...document.querySelectorAll('.hub-grid [data-entry]')].map((el, i) => {
    const link = el.querySelector('h3 a');
    const title = link.textContent;
    return {el,i,link,title:normalize(title),titleTokens:new Set(tokens(title)),
      metaTokens:new Set(tokens(el.querySelector('p').textContent+' '+el.dataset.topic+' '+(el.dataset.aliases||''))),
      bodyTokens:new Set(tokens(el.dataset.terms||'')), format:el.dataset.format, topic:el.dataset.topic,
      read:Number.parseInt(el.querySelector('.hub-card-foot').textContent,10)};
  });
  const params = new URLSearchParams(location.search);
  input.value = (params.get('q') || '').slice(0,120);
  for (const el of [topic,format,sort].filter(Boolean)) {
    if ([...el.options].some(option=>option.value===params.get(el.name))) el.value=params.get(el.name);
  }
  input.maxLength = 120;
  function matches() {
    const hasQuery=Boolean(normalize(input.value));
    return all.filter(e=>(!topic.value || e.topic===topic.value) &&
      (answersOnly || (format?.value ? e.format===format.value : hasQuery || e.format==='article')))
      .map(e=>({e,rank:hasQuery?score(e,input.value):0})).filter(x=>x.rank>=0);
  }
  const laneOrder=(a,b)=>Number(a.e.format==='answer')-Number(b.e.format==='answer');
  function filtered() {
    return matches().sort((a,b)=>laneOrder(a,b) || (sort.value==='title'?a.e.title.localeCompare(b.e.title):
      sort.value==='short'? a.e.read-b.e.read || b.rank-a.rank || a.e.i-b.e.i :
      b.rank-a.rank || a.e.i-b.e.i)).map(x=>x.e);
  }
  function updateUrl() {
    const url=new URL(location.href);
    for(const el of [input,topic,format,sort].filter(Boolean)) {
      const value=el.value.trim();
      if(value && !(el===sort&&value==='relevance')) url.searchParams.set(el.name,value);
      else url.searchParams.delete(el.name);
    }
    if (url.href!==location.href) history.replaceState(null,'',url);
  }
  function display() {
    const result=filtered();
    const shown=result.slice(0,limit);
    const visible=new Set(shown);
    for(const entry of all) entry.el.hidden=!visible.has(entry);
    for(const entry of shown) (entry.format==='answer' && answerGrid ? answerGrid : grid).append(entry.el);
    const hasQuery=Boolean(normalize(input.value));
    const hasArticles=shown.some(entry=>entry.format==='article');
    if (answerLane) answerLane.hidden=!shown.some(entry=>entry.format==='answer');
    articleTitle.hidden=!(hasQuery && hasArticles);
    const hasAnyLocal=all.some(entry=>score(entry,input.value)>=0);
    fallback.hidden=answersOnly || !(hasQuery && result.length===0 && !hasAnyLocal);
    libraryTitle.textContent=hasQuery?'Search results':(answersOnly || format?.value==='answer'?'Browse answers':'Articles');
    if (searchAll) {
      searchAll.hidden=!(hasQuery && result.length===0);
      searchAll.href=searchAll.hidden?'/blog':'/blog?q='+encodeURIComponent(input.value.trim());
    }
    empty.hidden=result.length!==0;
    promptBox.hidden=true;
    promptBox.value='';
    promptStatus.textContent='';
    more.hidden=shown.length===result.length;
    more.textContent=more.hidden?'Show more':'Show more ('+(result.length-shown.length)+' left)';
    if (feature) feature.hidden=Boolean(normalize(input.value)||topic.value||format?.value||sort.value!=='relevance');
    count.textContent=result.length+(answersOnly?(result.length===1?' answer':' answers'):(hasQuery?(result.length===1?' local result':' local results'):(format?.value==='answer'?(result.length===1?' answer':' answers'):(result.length===1?' article':' articles'))))+
      (shown.length<result.length?' · showing '+shown.length:'');
    updateUrl();
  }
  function mark(index) {
    active=index;
    for (const [i,node] of [...suggestions.children].entries()) node.setAttribute('aria-selected',String(i===index));
    if(index<0) input.removeAttribute('aria-activedescendant');
    else {
      const option=suggestions.children[index];
      input.setAttribute('aria-activedescendant',option.id);
      option.scrollIntoView({block:'nearest'});
    }
  }
  function close() {
    suggestions.hidden=true;
    input.setAttribute('aria-expanded','false');
    mark(-1);
  }
  function suggest() {
    if(normalize(input.value).length<2) {close();return;}
    selected=matches().sort((a,b)=>laneOrder(a,b)||b.rank-a.rank||a.e.i-b.e.i).slice(0,5).map(x=>x.e);
    if(!selected.length){close();return;}
    suggestions.replaceChildren(...selected.map((entry,i)=>{
      const node=document.createElement('li');
      node.id='hub-suggestion-'+i;
      node.setAttribute('role','option');
      node.append(document.createTextNode(entry.link.textContent));
      const badge=document.createElement('small');
      badge.textContent=(entry.format==='article'?'Article':'Quick answer')+' · '+entry.topic;
      node.append(badge);
      node.addEventListener('mousedown',ev=>ev.preventDefault());
      node.addEventListener('click',()=>location.assign(entry.link.href));
      return node;
    }));
    suggestions.hidden=false;
    input.setAttribute('aria-expanded','true');
    mark(-1);
  }
  input.addEventListener('input',()=>{limit=pageSize;display();suggest();});
  input.addEventListener('focus',suggest);
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !suggestions.hidden){event.preventDefault();close();return;}
    if(!['ArrowDown','ArrowUp'].includes(event.key)) return;
    if(suggestions.hidden) suggest();
    if(suggestions.hidden) return;
    event.preventDefault();
    const n=selected.length;
    mark(event.key==='ArrowDown'?(active+1)%n:(active<0?n-1:(active-1+n)%n));
  });
  form.addEventListener('focusout',event=>{if(event.relatedTarget!==input) close();});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if (!suggestions.hidden && active>=0) {location.assign(selected[active].link.href);return;}
    close();display();
    document.querySelector('#writing-library').scrollIntoView({block:'start',behavior:'instant'});
  });
  form.addEventListener('change',event=>{if(event.target===input)return;limit=pageSize;close();display();});
  form.addEventListener('reset',event=>{
    event.preventDefault();input.value='';topic.value='';if(format) format.value='';sort.value='relevance';
    limit=pageSize;close();display();input.focus();
  });
  document.querySelector('#hub-empty-reset').addEventListener('click',()=>form.reset());
  document.querySelector('#hub-grok-copy').addEventListener('click',async()=>{
    const query=input.value.trim();
    const request='Research this question: '+query+'\n\nCite primary or official sources with direct links and relevant dates. Distinguish verified facts from inference, note conflicting or outdated evidence, and say explicitly what you could not verify. Do not invent sources.';
    try {
      await navigator.clipboard.writeText(request);
      promptStatus.textContent='Prompt copied. Paste it into Grok when you’re ready.';
    } catch {
      promptBox.value=request;
      promptBox.hidden=false;
      promptBox.select();
      promptStatus.textContent='Copy this prompt manually, then paste it into Grok.';
    }
  });
  more.addEventListener('click',()=>{
    const firstNew=filtered()[limit];
    limit+=pageSize;
    display();
    firstNew?.link.focus({preventScroll:true});
  });
  controls.hidden=false;
  display();
})();
