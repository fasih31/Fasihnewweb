import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { editorialHtml, editorialPaths } from "../server/editorial-html";
import { editorial } from "../shared/editorial";
import { sitemap } from "../server/portfolio-html";

const shell = '<!doctype html><html lang="en"><head><title>Template</title></head><body><div id="root"></div><script type="module" crossorigin src="/assets/index.js"></script></body></html>';

test("editorial hub links every unique essay and answer plus archive", () => {
  const html = editorialHtml(shell, "/blog")!;
  assert.equal(new Set(editorialPaths).size, editorial.length);
  for (const path of editorialPaths) assert.ok(html.includes('href="' + path + '"'), path);
  assert.match(html, /href="\/blog\/linkedin"/);
  assert.match(html, /Quick answers/);
  assert.doesNotMatch(html, /type="module"/);
});
test("article pages render a visible byline, article markup, and self-canonical", () => {
  for (const path of editorialPaths) {
    const html = editorialHtml(shell, path)!;
    assert.match(html, /<article>/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.match(html, /rel="author" href="\/about">Fasih ur Rehman/);
    assert.ok(html.includes('rel="canonical" href="https://iamfasih.com' + path + '"'));
    assert.match(html, /"@type":"BlogPosting"/);
    assert.doesNotMatch(html, /QAPage|FAQPage|type="module"/);
  }
  assert.equal(editorialHtml(shell, "/blog/unrelated-linkedin-post"), undefined);
});
test("sitemap includes the editorial routes without adding a second blog hub", () => {
  const xml = sitemap();
  for (const path of editorialPaths) assert.ok(xml.includes('<loc>https://iamfasih.com' + path + '</loc>'), path);
  assert.equal((xml.match(/<loc>https:\/\/iamfasih\.com\/blog<\/loc>/g) || []).length, 1);
});

test("writing search enhances only the hub and all entries stay crawlable", () => {
  const html = editorialHtml(shell, "/blog")!;
  assert.match(html, /<form role="search" id="writing-search">/);
  assert.match(html, /role="combobox" aria-autocomplete="list"/);
  assert.match(html, /<select name="topic">/);
  assert.match(html, /<select name="format">/);
  assert.match(html, /<select name="sort">/);
  assert.match(html, /<ul id="hub-suggestions" role="listbox"/);
  assert.equal((html.match(/class="hub-card" data-entry/g)||[]).length, editorialPaths.length);
  assert.match(html, /defer src="\/writing-desk.js"/);
  assert.doesNotMatch(editorialHtml(shell, editorialPaths[0])!, /writing-desk\.js/);
});

test("Quick Answers has a crawlable hub, distinct metadata and answer-first details", () => {
  const html = editorialHtml(shell, "/blog/answers")!;
  assert.match(html, /href="https:\/\/iamfasih.com\/blog\/answers"/);
  assert.match(html, /A straight answer first/);
  assert.equal((html.match(/data-format="answer"/g)||[]).length, editorial.filter(entry=>entry.kind==="answer").length);
  assert.doesNotMatch(html, /data-format="article"|<select name="format">/);
  assert.match(html, /HTTP 202 means processing was accepted/);
  assert.match(html, /aria-label="Connect footer"/);
  assert.match(html, /href="\/blog\/linkedin"/);
  const answer=editorialHtml(shell, "/blog/api-accepted-vs-completed")!;
  assert.match(answer, /Short answer<\/h2>/);
  assert.match(answer, /href="\/blog\/answers">← Quick answers/);
  assert.match(answer, /href="https:\/\/learn.microsoft.com/);
  assert.match(sitemap(), /<loc>https:\/\/iamfasih.com\/blog\/answers<\/loc>/);
});

test("writing displays articles first, quick answers in a separate lane, and a privacy-safe research fallback", () => {
  const html=editorialHtml(shell, "/blog")!;
  assert.match(html, /Ask anything/);
  const defaultGrid=html.split('<ul id="hub-results"')[1].split("</ul>")[0];
  assert.equal((defaultGrid.match(/data-format="article"/g)||[]).length, editorial.filter(entry=>entry.kind==="article").length);
  assert.doesNotMatch(defaultGrid,/data-format="answer"/);
  assert.match(html, /id="hub-answer-lane" aria-labelledby="hub-answer-title" hidden/);
  const answerGrid=html.split('<ul id="hub-answer-results"')[1].split("</ul>")[0];
  assert.equal((answerGrid.match(/data-format="answer"/g)||[]).length, editorial.filter(entry=>entry.kind==="answer").length);
  assert.match(html, /id="hub-grok" hidden/);
  assert.match(html, /href="https:\/\/grok\.com\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="hub-grok-copy"/);
  assert.match(editorialHtml(shell, "/blog/answers")!, /id="hub-search-all" href="\/blog" hidden/);
});

test("detail pages have unique jump sections while quick answers stay answer-first", () => {
  for (const entry of editorial) {
    const html=editorialHtml(shell, entry.path)!;
    const ids=[...html.matchAll(/<h2 id="(section-[^"]+)"/g)].map(match=>match[1]);
    assert.equal(new Set(ids).size, ids.length, entry.path);
    if (entry.kind === "article") {
      assert.ok(ids.length >= 3, entry.path);
      assert.match(html, /aria-label="On this page"/);
      for(const id of ids) assert.ok(html.includes('href="#'+id+'"'), entry.path+" #"+id);
    } else {
      assert.match(html, /aria-label="Short answer">/);
      assert.doesNotMatch(html, /aria-label="On this page"/);
      assert.ok(ids.length > 0, entry.path);
    }
  }
});

test("every writing detail has an exact Vercel rewrite before the legacy blog catch-all", () => {
  const {rewrites}=JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
  const fallback=rewrites.findIndex((rule: {source:string})=>rule.source==="/blog/:slug");
  assert.ok(fallback >= 0);
  for(const path of editorialPaths){
    const match=rewrites.slice(0,fallback).filter((rule: {source:string})=>rule.source===path);
    assert.equal(match.length,1,path);
    assert.equal(match[0].destination,"/editorial-render/"+path.split("/").at(-1),path);
  }
});

test("the newest article and answer are listed before older cards without changing the featured slot", () => {
  const lastArticle=[...editorial].reverse().find(entry=>entry.kind==="article")!;
  const lastAnswer=[...editorial].reverse().find(entry=>entry.kind==="answer")!;
  const blog=editorialHtml(shell,"/blog")!;
  const answers=editorialHtml(shell,"/blog/answers")!;
  assert.equal((blog.split('<ul id="hub-results"')[1].match(/<h3><a href="([^"]+)"/)||[])[1],lastArticle.path);
  assert.equal((answers.split('<ul id="hub-results"')[1].match(/<h3><a href="([^"]+)"/)||[])[1],lastAnswer.path);
  assert.ok(blog.split('id="hub-feature"')[1].split("</aside>")[0].includes('href="'+editorial.find(entry=>entry.kind==="article")!.path+'"'));
});
