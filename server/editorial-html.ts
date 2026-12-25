import { editorialHub, quickAnswersPath } from "./editorial-hub";
import { editorial, type Editorial } from "../shared/editorial";

const origin = "https://iamfasih.com";
const author = "Fasih ur Rehman";
const hub = "/blog";
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!));
const asMarkup = (s: string) => escape(s).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|\/(?!\/)[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const labelFor = (p: Editorial) => p.kind === "article" ? "Article" : "Quick answer";
export const editorialPaths = editorial.map(entry => entry.path);
export const editorialIndexPaths = [quickAnswersPath];
const internalLinks = (links: Editorial["links"]) =>
  links.map(({ href, text }) => '<li><a href="' + escape(href) + '">' + escape(text) + '</a></li>').join("");
const css = '<style>body{margin:0;background:#f7f8fc;color:#141b31;font:1rem/1.65 system-ui,sans-serif}*{box-sizing:border-box}a{color:#23498e;text-underline-offset:.17em}a:focus-visible{outline:3px solid #386bc8;outline-offset:3px}.skip{position:absolute;left:1rem;top:-8rem;padding:.6rem 1rem;background:#fff}.skip:focus{top:.75rem}header,footer{background:#fff;border-bottom:1px solid #dce2ed}header nav,footer div{max-width:76rem;margin:auto;display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;padding:.95rem clamp(1rem,4vw,2.5rem)}header .brand{font-weight:750;text-decoration:none;color:#141b31;margin-right:auto}header a[aria-current]{font-weight:700}main{max-width:76rem;margin:auto;padding:clamp(2.4rem,6vw,5.25rem) clamp(1rem,4vw,2.5rem)}.intro{font-size:clamp(1.05rem,2vw,1.29rem);max-width:57ch;color:#3b4963}.label{font-weight:750;font-size:.75rem;text-transform:uppercase;letter-spacing:.1em;color:#294d8d;margin:0 0 .55rem}h1,h2,h3{line-height:1.18;letter-spacing:-.025em}h1{font-size:clamp(2.25rem,5vw,4.25rem);margin:.36rem 0 .9rem}h2{font-size:clamp(1.55rem,3vw,2.3rem)}h3{font-size:clamp(1.13rem,2vw,1.35rem);margin:.45rem 0 .55rem}.actions{display:flex;flex-wrap:wrap;gap:.75rem 1.3rem;margin:1.4rem 0 0}.cards{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem}.card{background:white;border:1px solid #dce2ed;border-radius:1rem;padding:1.35rem;height:100%;position:relative}.card:hover,.card:focus-within{border-color:#7893c0}.card h3 a{color:#141b31}.card p:last-child{margin-bottom:0;color:#3b4963}.section{margin-top:2.8rem}.feature{background:#e9effa;border-color:#c4d3eb;margin-top:2rem;max-width:54rem}.feature h2{margin:.35rem 0}.detail{max-width:53rem}.detail h1{font-size:clamp(2rem,5vw,3.6rem)}.byline{color:#3b4963;margin:.5rem 0 2rem}.prose{font-size:clamp(1.05rem,2vw,1.18rem);max-width:67ch}.prose h2{font-size:clamp(1.42rem,3vw,1.86rem);margin-top:2.1rem}.prose p{margin:1.15rem 0}.back{display:inline-block;margin-bottom:1.2rem}.related{margin-top:2.8rem;border-top:1px solid #cfd8e6;padding-top:.6rem}.related ul{padding-left:1.15rem}.related li{margin:.38rem 0}footer{border-top:1px solid #dce2ed;border-bottom:none}@media(max-width:38rem){header nav,footer div{gap:.7rem 1rem}header .brand{flex-basis:100%}.card{padding:1.12rem}}</style>';

function assemble(template: string, title: string, description: string, canonical: string, type: string, schema: object, main: string) {
  const head = '<title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="'+type+'"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+origin+'/profile/fasih.webp"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll("<","\\u003c")+'</script>'+css+'<link rel="stylesheet" href="/writing-desk.css">'+(type==="website" ? '<script defer src="/writing-desk.js"></script>' : '');
  const writingCurrent = canonical===origin+hub;
  const answersCurrent = canonical===origin+quickAnswersPath;
  const header = '<a class="skip" href="#main-content">Skip to content</a><header><nav aria-label="Main"><a class="brand" href="/">Fasih ur Rehman</a><a href="/case-studies">Case studies</a><a href="/blog"'+(writingCurrent?' aria-current="page"':'')+'>Writing</a><a href="/blog/answers"'+(answersCurrent?' aria-current="page"':'')+'>Quick answers</a><a href="/resume">Résumé</a><a href="/contact">Contact</a></nav></header>';
  const footer = '<footer class="writing-footer"><div class="writing-footer-inner"><div class="writing-footer-brand"><a href="/">Fasih ur Rehman</a><p>Product architecture, enterprise delivery and technology writing.</p></div><nav aria-label="Writing footer"><h2>Writing</h2><a href="/blog">All writing</a><a href="/blog/answers">Quick answers</a><a href="/notes">Delivery notebook</a><a href="/blog/linkedin">LinkedIn archive</a></nav><nav aria-label="Portfolio footer"><h2>Portfolio</h2><a href="/about">About</a><a href="/case-studies">Case studies</a><a href="/research">Research</a><a href="/resume">Résumé</a></nav><nav aria-label="Connect footer"><h2>Connect</h2><a href="/contact">Contact</a><a href="https://www.linkedin.com/in/fasihurrehman-pm">LinkedIn</a><a href="https://github.com/fasih31">GitHub</a></nav></div></footer>';
  // The editorial pages are complete HTML documents. Do not mount the legacy SPA over them.
  return template.replace(/<script\b(?=[^>]*\btype=["']module["'])[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<title>[\s\S]*?<\/title>/i, () => head)
    .replace('<div id="root"></div>', () => '<div id="root">'+header+main+footer+'</div>');
}

export function editorialHtml(template: string, path: string) {
  if (path !== hub && path !== quickAnswersPath) {
    const article = editorial.find(entry => entry.path === path);
    if (!article) return;
    const canonical = origin + article.path;
    const isAnswer=article.kind==="answer";
    const lead=isAnswer && article.body[0] && !article.body[0].startsWith("### ") && /^\*\*My answer:\*\*/i.test(article.body[0])
      ? article.body[0].replace(/^\*\*My answer:\*\*\s*/i,"") : "";
    const headingIds = new Map<string, number>();
    const toc: { id: string; text: string }[] = [];
    const body = (lead ? article.body.slice(1) : article.body).map(block => {
      if (!block.startsWith("### ")) return "<p>"+asMarkup(block)+"</p>";
      const text = block.slice(4);
      const slug = text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      const count = (headingIds.get(slug) || 0) + 1;
      headingIds.set(slug, count);
      const id = "section-" + slug + (count === 1 ? "" : "-" + count);
      toc.push({ id, text });
      return '<h2 id="'+id+'">'+asMarkup(text)+'</h2>';
    }).join("");
    const contents = !isAnswer && toc.length >= 3 ? '<nav class="article-contents" aria-label="On this page"><p>On this page</p><ul>'+
      toc.map(({id,text})=>'<li><a href="#'+id+'">'+escape(text)+'</a></li>').join("")+'</ul></nav>' : "";
    const graph = { "@context":"https://schema.org","@type":"BlogPosting",headline:article.title,
      description:article.description, url:canonical, mainEntityOfPage:canonical,
      ...(article.writtenOn ? {dateCreated:article.writtenOn} : {}), image:origin+"/profile/fasih.webp", author:{"@type":"Person","@id":origin+"/#fasih",name:author,url:origin+"/about"} };
    const parentPath = isAnswer ? quickAnswersPath : hub;
    const parentName = isAnswer ? "Quick answers" : "All writing";
    const breadcrumb = {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:origin+"/"},{"@type":"ListItem",position:2,name:parentName,item:origin+parentPath},{"@type":"ListItem",position:3,name:article.title,item:canonical}]};
    const written = article.writtenOn ? ' · Written <time datetime="'+escape(article.writtenOn)+'">'+escape(new Date(article.writtenOn+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}))+'</time>' : "";
    const main = '<main id="main-content" class="detail"><article><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a class="back" href="'+parentPath+'">← '+parentName+'</a></nav><p class="label">'+labelFor(article)+'</p><h1>'+
      escape(article.title)+'</h1><p class="byline">By <a rel="author" href="/about">'+escape(author)+'</a>'+written+'</p>'+contents+'<div class="prose">'+(lead?'<section class="quick-answer-lead" aria-label="Short answer"><h2>Short answer</h2><p>'+asMarkup(lead)+'</p></section>':'')+body+
      '</div><aside class="related" aria-label="Related reading"><h2>Read next</h2><ul>'+internalLinks(article.links)+'</ul></aside></article></main>';
    return assemble(template, article.searchTitle, article.description, canonical, "article", [graph,breadcrumb], main);
  }
  const answersOnly=path===quickAnswersPath;
  const title = answersOnly ? "Quick answers on AI and product delivery | Fasih ur Rehman" : "Technology writing and practical answers | Fasih ur Rehman";
  const desc = answersOnly ? "Short answers to practical questions about AI automation, technical product delivery, APIs and Device as a Service." : "Articles and quick answers by Fasih ur Rehman on enterprise AI, product delivery and telecom.";
  const main = editorialHub(answersOnly);
  return assemble(template,title,desc,origin+path,"website",{"@context":"https://schema.org","@type":"CollectionPage",name:title,url:origin+path,description:desc},main);
}
