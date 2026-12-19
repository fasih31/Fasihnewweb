import { editorial, type Editorial } from "../shared/editorial";

const origin = "https://iamfasih.com";
const author = "Fasih ur Rehman";
const hub = "/blog";
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!));
const asMarkup = (s: string) => escape(s).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|\/(?!\/)[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const labelFor = (p: Editorial) => p.kind === "article" ? "Article" : "Quick answer";
export const editorialPaths = editorial.map(entry => entry.path);
const internalLinks = (links: Editorial["links"]) =>
  links.map(({ href, text }) => '<li><a href="' + escape(href) + '">' + escape(text) + '</a></li>').join("");
const card = (article: Editorial) => '<li><article class="card"><p class="label">'+ labelFor(article) +
  '</p><h3><a href="'+escape(article.path)+'">'+escape(article.title)+'</a></h3><p>'+escape(article.description)+'</p></article></li>';

const css = '<style>body{margin:0;background:#f7f8fc;color:#141b31;font:1rem/1.65 system-ui,sans-serif}*{box-sizing:border-box}a{color:#23498e;text-underline-offset:.17em}a:focus-visible{outline:3px solid #386bc8;outline-offset:3px}.skip{position:absolute;left:1rem;top:-8rem;padding:.6rem 1rem;background:#fff}.skip:focus{top:.75rem}header,footer{background:#fff;border-bottom:1px solid #dce2ed}header nav,footer div{max-width:76rem;margin:auto;display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;padding:.95rem clamp(1rem,4vw,2.5rem)}header .brand{font-weight:750;text-decoration:none;color:#141b31;margin-right:auto}header a[aria-current]{font-weight:700}main{max-width:76rem;margin:auto;padding:clamp(2.4rem,6vw,5.25rem) clamp(1rem,4vw,2.5rem)}.intro{font-size:clamp(1.05rem,2vw,1.29rem);max-width:57ch;color:#3b4963}.label{font-weight:750;font-size:.75rem;text-transform:uppercase;letter-spacing:.1em;color:#294d8d;margin:0 0 .55rem}h1,h2,h3{line-height:1.18;letter-spacing:-.025em}h1{font-size:clamp(2.25rem,5vw,4.25rem);margin:.36rem 0 .9rem}h2{font-size:clamp(1.55rem,3vw,2.3rem)}h3{font-size:clamp(1.13rem,2vw,1.35rem);margin:.45rem 0 .55rem}.actions{display:flex;flex-wrap:wrap;gap:.75rem 1.3rem;margin:1.4rem 0 0}.cards{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem}.card{background:white;border:1px solid #dce2ed;border-radius:1rem;padding:1.35rem;height:100%;position:relative}.card:hover,.card:focus-within{border-color:#7893c0}.card h3 a{color:#141b31}.card p:last-child{margin-bottom:0;color:#3b4963}.section{margin-top:2.8rem}.feature{background:#e9effa;border-color:#c4d3eb;margin-top:2rem;max-width:54rem}.feature h2{margin:.35rem 0}.detail{max-width:53rem}.detail h1{font-size:clamp(2rem,5vw,3.6rem)}.byline{color:#3b4963;margin:.5rem 0 2rem}.prose{font-size:clamp(1.05rem,2vw,1.18rem);max-width:67ch}.prose h2{font-size:clamp(1.42rem,3vw,1.86rem);margin-top:2.1rem}.prose p{margin:1.15rem 0}.back{display:inline-block;margin-bottom:1.2rem}.related{margin-top:2.8rem;border-top:1px solid #cfd8e6;padding-top:.6rem}.related ul{padding-left:1.15rem}.related li{margin:.38rem 0}footer{border-top:1px solid #dce2ed;border-bottom:none}@media(max-width:38rem){header nav,footer div{gap:.7rem 1rem}header .brand{flex-basis:100%}.card{padding:1.12rem}}</style>';

function assemble(template: string, title: string, description: string, canonical: string, type: string, schema: object, main: string) {
  const head = '<title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="'+type+'"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+origin+'/profile/fasih.webp"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll("<","\\u003c")+'</script>'+css;
  const header = '<a class="skip" href="#main-content">Skip to content</a><header><nav aria-label="Main"><a class="brand" href="/">Fasih ur Rehman</a><a href="/about">About</a><a href="/blog" aria-current="page">Writing</a><a href="/case-studies">Case studies</a><a href="/contact">Contact</a></nav></header>';
  const footer = '<footer><div><a href="/about">About Fasih</a><a href="/notes">Delivery notebook</a><a href="/blog/linkedin">LinkedIn article archive</a></div></footer>';
  // The editorial pages are complete HTML documents. Do not mount the legacy SPA over them.
  return template.replace(/<script\b(?=[^>]*\btype=["']module["'])[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<title>[\s\S]*?<\/title>/i, () => head)
    .replace('<div id="root"></div>', () => '<div id="root">'+header+main+footer+'</div>');
}

export function editorialHtml(template: string, path: string) {
  if (path !== hub) {
    const article = editorial.find(entry => entry.path === path);
    if (!article) return;
    const canonical = origin + article.path;
    const body = article.body.map(block => block.startsWith("### ")
      ? "<h2>"+asMarkup(block.slice(4))+"</h2>"
      : "<p>"+asMarkup(block)+"</p>").join("");
    const graph = { "@context":"https://schema.org","@type":"BlogPosting",headline:article.title,
      description:article.description, url:canonical, mainEntityOfPage:canonical,
      image:origin+"/profile/fasih.webp", author:{"@type":"Person","@id":origin+"/#fasih",name:author,url:origin+"/about"} };
    const main = '<main id="main-content" class="detail"><article><a class="back" href="/blog">← All writing</a><p class="label">'+labelFor(article)+'</p><h1>'+
      escape(article.title)+'</h1><p class="byline">By <a rel="author" href="/about">'+escape(author)+'</a></p><div class="prose">'+body+
      '</div><aside class="related" aria-label="Related reading"><h2>Read next</h2><ul>'+internalLinks(article.links)+'</ul></aside></article></main>';
    return assemble(template, article.searchTitle, article.description, canonical, "article", graph, main);
  }
  const title = "Technology writing and practical answers | Fasih ur Rehman";
  const desc = "Articles and quick answers by Fasih ur Rehman on enterprise AI, product delivery and telecom.";
  const featured = editorial[0];
  const main = '<main id="main-content"><p class="label">Writing by Fasih ur Rehman</p><h1>Technology at work</h1><p class="intro">'+desc+
    '</p><nav class="actions" aria-label="Writing sections"><a href="#articles">Articles</a><a href="#quick-answers">Quick answers</a><a href="/notes">Delivery notebook</a><a href="/blog/linkedin">LinkedIn archive</a></nav>'+
    '<article class="card feature"><p class="label">Featured article</p><h2><a href="'+escape(featured.path)+'">'+escape(featured.title)+'</a></h2><p>'+escape(featured.description)+'</p></article>'+
    '<section class="section" id="articles"><h2>Articles</h2><ul class="cards">'+editorial.filter(a => a.kind === "article" && a !== featured).map(card).join("")+'</ul></section>'+
    '<section class="section" id="quick-answers"><h2>Quick answers</h2><ul class="cards">'+editorial.filter(a => a.kind === "answer").map(card).join("")+'</ul></section></main>';
  return assemble(template,title,desc,origin+hub,"website",{"@context":"https://schema.org","@type":"CollectionPage",name:title,url:origin+hub,description:desc},main);
}
