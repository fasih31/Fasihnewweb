import { useLocation } from "wouter";
import { linkedinProfileUrl, resources } from "@shared/profile";
import { AuthButton } from "./auth-dialog";
import { ThemeToggle } from "./theme-toggle";

const groups = [
  { title: "Work", links: [
    ["About me", "/about"], ["Career history", "/career"], ["Résumé", "/resume"],
    ["Case studies", "/case-studies"], ["Domain experience", "/expertise"],
    ["Innovation Lab", "/innovation-lab"], ["Independent projects", "/projects"],
    ["Device-order demo", "/demo/device-order"], ["Education", "/education"],
  ] },
  { title: "Writing", links: [
    ["Writing library", "/blog"], ["Quick answers", "/blog/answers"],
    ["Delivery notebook", "/notes"], ["Notebook RSS", "/notebook.xml"],
    ["Published research", "/research"], ["LinkedIn article archive", "/blog/linkedin"],
  ] },
  { title: "Connect", links: [
    ["Contact", "/contact"], ["LinkedIn", linkedinProfileUrl], ["GitHub", "https://github.com/fasih31"],
    ["Portfolio guide", "/ask"], ["Personal resources", "/resources"],
  ] },
] as const;
export function Footer() {
  const [path]=useLocation();
  const resource=resources.find(item=>item.path===path);
  return <>{resource && <section className="resource-return" aria-label="Related portfolio pages"><div className="folio-width">
    <h2>Elsewhere in my portfolio</h2><nav aria-label="Related reading">
      <a href="/resources">Browse personal resources ↗</a>
      {path.startsWith("/tools/") ? <a href="/tools">All tools ↗</a> : <a href="/notes">Read my delivery notes ↗</a>}
      <a href="/career">Explore my career ↗</a>
    </nav></div></section>}<footer className="folio-footer"><div className="folio-width">
    <p className="folio-brand">Fasih ur Rehman</p>
    <nav className="folio-footer-links" aria-label="Footer navigation">
      {groups.map(({ title, links }) => <div key={title}>
        <h2>{title}</h2>
        <ul>{links.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
      </div>)}
    </nav>
    <div className="footer-settings"><small>© {new Date().getFullYear()} Fasih ur Rehman</small><ThemeToggle /><AuthButton /></div>
  </div></footer></>;
}
