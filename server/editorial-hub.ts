import { editorial, type Editorial } from "../shared/editorial";

const esc = (text: string) => text.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const topics: Record<string,string[]> = {
  "AI & automation": ["ai-workflow-outcome-verification","when-should-ai-agents-ask-for-approval","ai-to-human-handoff-customer-support","choose-first-enterprise-ai-pilot","what-an-ai-audit-trail-should-record"],
  "Platforms & delivery": ["product-architect-vs-project-manager","lead-to-order-vs-order-to-delivery","api-accepted-vs-completed"],
  "Telecom & devices": ["device-as-a-service-lifecycle","device-as-a-service-vs-leasing"],
};
const aliases: Record<string,string> = {
  "ai-workflow-outcome-verification":"agent reliability automation retry retries invoice idempotency reconcile",
  "when-should-ai-agents-ask-for-approval":"human in the loop HITL permissions guardrails",
  "ai-to-human-handoff-customer-support":"help desk escalation handover contact centre service",
  "choose-first-enterprise-ai-pilot":"proof of concept POC MVP feasibility success criteria",
  "what-an-ai-audit-trail-should-record":"observability governance logs logging auditability",
  "product-architect-vs-project-manager":"product ownership roadmap project management",
  "lead-to-order-vs-order-to-delivery":"L2O O2D fulfilment fulfillment quoting order management",
  "api-accepted-vs-completed":"HTTP 202 asynchronous response status polling events",
  "device-as-a-service-lifecycle":"DaaS device-as-a-service telecom device management procurement",
  "device-as-a-service-vs-leasing":"DaaS leasing equipment rental subscription hardware",
};
const slug = (p: Editorial) => p.path.split("/").at(-1) || "";
const topicFor = (p: Editorial) => p.topic || Object.keys(topics).find(t => topics[t].includes(slug(p))) || "Other topics";
const jump = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 18 18 6M8 6h10v10"/></svg>';
const lens = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="5.75"/><path d="m15 15 4.5 4.5"/></svg>';
const art = '<svg class="hub-art" aria-hidden="true" viewBox="0 0 310 190" fill="none"><circle cx="180" cy="95" r="75"/><circle cx="180" cy="95" r="53"/><circle cx="180" cy="95" r="31"/><path d="M33 95h255M180 8v174M126 43l108 104M126 147 234 43"/><rect x="173" y="88" width="14" height="14" rx="2" fill="currentColor"/><circle cx="180" cy="42" r="5" fill="#dec9ff"/><circle cx="233" cy="95" r="5" fill="#bdf5d5"/><circle cx="128" cy="147" r="4" fill="#fff0bb"/></svg>';
export const quickAnswersPath = "/blog/answers";
const shortAnswers: Record<string,string> = {
  "when-should-ai-agents-ask-for-approval":"Ask before the agent makes a binding commitment, moves money or changes access. Preparing a draft generally does not need the same approval.",
  "device-as-a-service-vs-leasing":"Leasing is how you pay for the device. Device as a Service can also cover setup, support, refresh and return, depending on the contract.",
  "product-architect-vs-project-manager":"A product architect defines how the product fits together. A project manager coordinates the people, risks and dependencies needed to deliver it.",
  "lead-to-order-vs-order-to-delivery":"Lead-to-order gets a customer from interest to an accepted order. Order-to-delivery gets that order fulfilled, activated or handed over.",
  "api-accepted-vs-completed":"HTTP 202 means processing was accepted, not that the work finished. Check the service’s status endpoint or completion event for the outcome.",
  "what-an-ai-audit-trail-should-record":"Record the trigger, the proposed action, the approval, what actually ran and the evidence that confirmed its outcome.",
};
const plain=(text:string)=>text.replace(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g,"").replace(/[*#]/g,"").trim();
function card(entry: Editorial, showAnswer: boolean) {
  const readMins = Math.max(1, Math.ceil(entry.body.join(" ").split(/\s+/).length / 220));
  const text = plain(entry.body.join(" "));
  const answer=entry.shortAnswer || shortAnswers[slug(entry)] || plain(entry.body[0] || entry.description).replace(/^My answer:\s*/i,"");
  return '<li class="hub-card" data-entry data-format="'+entry.kind+'" data-topic="'+esc(topicFor(entry))+'" data-aliases="'+esc(entry.terms || aliases[slug(entry)] || "")+'" data-terms="'+esc(text)+'"><article><div class="hub-meta"><span class="hub-chip">'+(entry.kind==="article"?"Article":"Quick answer")+'</span><span>'+esc(topicFor(entry))+'</span></div><h3><a href="'+esc(entry.path)+'">'+esc(entry.title)+'</a></h3><p>'+esc(showAnswer?answer:entry.description)+'</p><div class="hub-card-foot">'+readMins+' min read'+(showAnswer?'<a href="'+esc(entry.path)+'" aria-label="Read full answer: '+esc(entry.title)+'">Full answer '+jump+'</a>':jump)+'</div></article></li>';
}
export function editorialHub(answersOnly = false) {
  // Show the latest additions first in the dedicated answer directory; keep article and feature order stable.
  const entries=answersOnly?editorial.filter(p=>p.kind==="answer").sort((a,b)=>Number(Boolean(b.shortAnswer))-Number(Boolean(a.shortAnswer))):editorial;
  const featured = editorial.find(p=>p.kind==="article") || editorial[0];
  const all = [...new Set(entries.map(topicFor))].sort();
  return '<main id="main-content" class="writing-hub'+(answersOnly?' answer-library':'')+'">'+
    '<section class="hub-hero"><div class="hub-hero-text"><p class="hub-kicker"><span></span> The writing desk · Fasih ur Rehman</p><h1>'+(answersOnly?'Quick answers':'Technology<br>at work')+'<span>.</span></h1><p class="hub-intro">'+(answersOnly?'A straight answer first. Examples and context when you want them.':'Practical writing on AI, product delivery and the systems that make them work.')+'</p></div>'+art+'</section>'+
    '<section class="hub-control" data-hub-controls hidden aria-label="Search the writing library"><div class="hub-control-title"><span>'+(answersOnly?'Search quick answers':'Ask anything')+'</span><span>SEARCH / FILTER / DISCOVER</span></div>'+
    '<form role="search" id="writing-search"><div class="hub-query"><label class="hub-sr" for="hub-query">'+(answersOnly?'Search quick answers':'Ask anything')+'</label>'+lens+
    '<input id="hub-query" name="q" type="search" autocomplete="off" placeholder="'+(answersOnly?'Search a practical question…':'Ask a question or search a topic…')+'" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="hub-suggestions"><button id="hub-search-button" type="submit">Search</button><ul id="hub-suggestions" role="listbox" aria-label="Suggested writing" hidden></ul></div>'+
    '<div class="hub-filters"><label>Topic <select name="topic"><option value="">All topics</option>'+all.map(t=>'<option>'+esc(t)+'</option>').join("")+'</select></label>'+
    (answersOnly?'':'<label>Format <select name="format"><option value="">All formats</option><option value="article">Articles</option><option value="answer">Quick answers</option></select></label>')+
    '<label>Sort by <select name="sort"><option value="relevance">Best match</option><option value="title">Title A–Z</option><option value="short">Shortest read</option></select></label><button id="hub-reset" type="reset">Clear filters</button></div></form></section>'+
    '<nav class="hub-views" aria-label="Writing sections"><a href="/blog"'+(!answersOnly?' aria-current="page"':'')+'>Articles</a><a href="'+quickAnswersPath+'"'+(answersOnly?' aria-current="page"':'')+'>Quick answers <span>'+editorial.filter(p=>p.kind==="answer").length+'</span></a></nav>'+
    (answersOnly?'':'<aside id="hub-feature" class="hub-feature"><div><p class="hub-kicker">EDITOR’S PICK · '+esc(topicFor(featured))+'</p><h2><a href="'+esc(featured.path)+'">'+esc(featured.title)+'</a></h2><p>'+esc(featured.description)+'</p></div><a class="hub-feature-link" aria-label="Read the featured article" href="'+esc(featured.path)+'">'+jump+'</a></aside>')+
    '<section class="hub-library" id="writing-library"><div class="hub-section-head"><div><p class="hub-kicker">'+(answersOnly?'SHORT READS':'THE LIBRARY')+'</p><h2 id="hub-library-title">'+(answersOnly?'Browse answers':'Articles')+'</h2></div><p id="hub-count" aria-live="polite" aria-atomic="true">'+(answersOnly?entries.length:entries.filter(p=>p.kind==="article").length)+(answersOnly?' answers':' articles')+'</p></div>'+
    '<div id="hub-empty" hidden><h3>No matches</h3><p>Try a shorter search or clear the topic and format filters.</p><button id="hub-empty-reset" type="button">Clear search and filters</button>'+(answersOnly?'<a id="hub-search-all" href="/blog" hidden>Search articles and answers</a>':'')+'</div>'+
    '<h3 class="hub-lane-title" id="hub-articles-title" hidden>Matching articles</h3><ul id="hub-results" class="hub-grid">'+entries.filter(entry=>answersOnly||entry.kind==="article").map(entry=>card(entry,answersOnly)).join("")+'</ul>'+
    (answersOnly?'':'<section id="hub-answer-lane" aria-labelledby="hub-answer-title" hidden><h3 class="hub-lane-title" id="hub-answer-title">Matching quick answers</h3><ul id="hub-answer-results" class="hub-grid">'+entries.filter(entry=>entry.kind==="answer").map(entry=>card(entry,true)).join("")+'</ul><a class="hub-answer-directory" href="'+quickAnswersPath+'">Browse all quick answers '+jump+'</a></section>')+
    '<button id="hub-more" type="button" hidden>Show more</button>'+
    '<aside id="hub-grok" hidden aria-label="External research option"><h3>Ask Grok for sources</h3><p>No useful match in the library. To keep researching, open Grok in a new tab and paste a prompt asking for primary sources. This site doesn’t send your question or verify Grok’s answer.</p><div class="hub-grok-actions"><button id="hub-grok-copy" type="button">Copy source-request prompt</button><a href="https://grok.com/" target="_blank" rel="noopener noreferrer">Open Grok (external) '+jump+'</a></div><p id="hub-grok-status" role="status"></p><textarea id="hub-grok-prompt" aria-label="Source-request prompt" readonly hidden></textarea></aside></section>'+
    '<nav class="hub-archives" aria-label="More writing"><a href="/notes">Delivery notebook '+jump+'</a><a href="/blog/linkedin">LinkedIn archive '+jump+'</a></nav></main>';
}
