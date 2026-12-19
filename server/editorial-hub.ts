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
const topicFor = (p: Editorial) => Object.keys(topics).find(t => topics[t].includes(slug(p))) || "Other topics";
const jump = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 18 18 6M8 6h10v10"/></svg>';
const lens = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="5.75"/><path d="m15 15 4.5 4.5"/></svg>';
const art = '<svg class="hub-art" aria-hidden="true" viewBox="0 0 310 190" fill="none"><circle cx="180" cy="95" r="75"/><circle cx="180" cy="95" r="53"/><circle cx="180" cy="95" r="31"/><path d="M33 95h255M180 8v174M126 43l108 104M126 147 234 43"/><rect x="173" y="88" width="14" height="14" rx="2" fill="currentColor"/><circle cx="180" cy="42" r="5" fill="#dec9ff"/><circle cx="233" cy="95" r="5" fill="#bdf5d5"/><circle cx="128" cy="147" r="4" fill="#fff0bb"/></svg>';
function card(entry: Editorial) {
  const readMins = Math.max(1, Math.ceil(entry.body.join(" ").split(/\s+/).length / 220));
  const text = entry.body.join(" ").replace(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g, "").replace(/[*#]/g, "");
  return '<li class="hub-card" data-entry data-format="'+entry.kind+'" data-topic="'+esc(topicFor(entry))+'" data-terms="'+esc((aliases[slug(entry)] || "")+" "+text)+'"><article><div class="hub-meta"><span class="hub-chip">'+(entry.kind==="article"?"Article":"Quick answer")+'</span><span>'+esc(topicFor(entry))+'</span></div><h3><a href="'+esc(entry.path)+'">'+esc(entry.title)+'</a></h3><p>'+esc(entry.description)+'</p><div class="hub-card-foot">'+readMins+' min read'+jump+'</div></article></li>';
}
export function editorialHub() {
  const featured = editorial.find(p=>p.kind==="article") || editorial[0];
  const all = [...new Set(editorial.map(topicFor))].sort();
  return '<main id="main-content" class="writing-hub">'+
    '<section class="hub-hero"><div class="hub-hero-text"><p class="hub-kicker"><span></span> The writing desk · Fasih ur Rehman</p><h1>Technology<br>at work<span>.</span></h1><p class="hub-intro">Practical writing on AI, product delivery and the systems that make them work.</p></div>'+art+'</section>'+
    '<section class="hub-control" data-hub-controls hidden aria-label="Search the writing library"><div class="hub-control-title"><span>Browse the library</span><span>SEARCH / FILTER / DISCOVER</span></div>'+
    '<form role="search" id="writing-search"><div class="hub-query"><label class="hub-sr" for="hub-query">Search articles and answers</label>'+lens+
    '<input id="hub-query" name="q" type="search" autocomplete="off" placeholder="Try ‘DaaS’, ‘audit trail’ or ‘API’" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="hub-suggestions"><button id="hub-search-button" type="submit">Search</button><ul id="hub-suggestions" role="listbox" aria-label="Suggested writing" hidden></ul></div>'+
    '<div class="hub-filters"><label>Topic <select name="topic"><option value="">All topics</option>'+all.map(t=>'<option>'+esc(t)+'</option>').join("")+'</select></label>'+
    '<label>Format <select name="format"><option value="">All formats</option><option value="article">Articles</option><option value="answer">Quick answers</option></select></label>'+
    '<label>Sort by <select name="sort"><option value="relevance">Best match</option><option value="title">Title A–Z</option><option value="short">Shortest read</option></select></label><button id="hub-reset" type="reset">Clear filters</button></div></form></section>'+
    '<aside id="hub-feature" class="hub-feature"><div><p class="hub-kicker">EDITOR’S PICK · '+esc(topicFor(featured))+'</p><h2><a href="'+esc(featured.path)+'">'+esc(featured.title)+'</a></h2><p>'+esc(featured.description)+'</p></div><a class="hub-feature-link" aria-label="Read the featured article" href="'+esc(featured.path)+'">'+jump+'</a></aside>'+
    '<section class="hub-library" id="writing-library"><div class="hub-section-head"><div><p class="hub-kicker">THE LIBRARY</p><h2>All writing</h2></div><p id="hub-count" aria-live="polite" aria-atomic="true">'+editorial.length+' pieces</p></div>'+
    '<div id="hub-empty" hidden><h3>No matching writing</h3><p>Try a shorter search or choose a different topic or format.</p><button id="hub-empty-reset" type="button">Clear search and filters</button></div>'+
    '<ul id="hub-results" class="hub-grid">'+editorial.map(card).join("")+'</ul><button id="hub-more" type="button" hidden>Show more</button></section>'+
    '<nav class="hub-archives" aria-label="More writing"><a href="/notes">Delivery notebook '+jump+'</a><a href="/blog/linkedin">LinkedIn archive '+jump+'</a></nav></main>';
}
