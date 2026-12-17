const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"../editor");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const js=["app.js","mindmap-editor.js"].map(p=>fs.readFileSync(path.join(root,p),"utf8"));
test("every imperative HTML control referenced by JavaScript exists in the page",()=>{
  const ids=new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]));
  const referenced=new Set(js.flatMap(src=>Array.from(src.matchAll(/\$\("([^"]+)"\)/g),m=>m[1])));
  const missing=[...referenced].filter(id=>!ids.has(id));
  assert.deepEqual(missing,[],"missing DOM elements (fatal initialization error)");
});
test("OAuth session is captured before optional editor scripts are loaded",()=>{
  const bootstrap=html.indexOf("sessionStorage.setItem(\"notes-session\"");
  const cherry=html.indexOf("cherry-markdown.js");
  const main=html.indexOf("app.js?v=");
  assert.ok(bootstrap>0&&bootstrap<cherry&&cherry<main);
});
test("restore image upload input and ensure login is independent of JS handlers",()=>{
  assert.match(html,/<input id="uploadInput" type="file"/);
  assert.match(html,/<a id="loginBtn"[^>]+href="https:\/\/aosp-notes-api\.maoqb\.workers\.dev\/auth\/start"/);
});

test('expand ancestors and center the selected article without scrolling the document', async () => {
  const { positionActiveSidebar } = await import('../.vitepress/theme/sidebar-position.mjs')
  const clicked = []
  const sidebar = {
    scrollTop: 200, clientHeight: 600,
    getBoundingClientRect: () => ({ top: 40 }),
    querySelector: () => active
  }
  function folder(name, parentElement) {
    return { parentElement, matches: () => true,
      querySelector: () => ({ click: () => clicked.push(name) }) }
  }
  const parent = folder('outer', sidebar)
  const child = folder('inner', parent)
  const active = {
    parentElement: { parentElement: child },
    isConnected: true, getClientRects: () => [1],
    getBoundingClientRect: () => ({ top: 520, height: 32 })
  }
  const doc = { querySelector: () => sidebar }
  await positionActiveSidebar(doc, async () => assert.deepEqual(clicked, ['inner', 'outer']))
  assert.equal(sidebar.scrollTop, 396)
  await positionActiveSidebar(doc, async () => { active.isConnected = false })
  assert.equal(sidebar.scrollTop, 396)
  await positionActiveSidebar({ querySelector: () => null }, async () => {})
  await positionActiveSidebar(doc, async () => {}, () => false)
  assert.equal(sidebar.scrollTop, 396)
})

test('draw.io full-screen layout retains the iframe, close button and save handlers', () => {
  const read = file => fs.readFileSync(path.join(__dirname, '../editor', file), 'utf8')
  const html = read('index.html'), css = read('style.css'), js = read('app.js')
  assert.match(html, /<dialog id="diagramDialog"/)
  assert.match(html, /id="drawioFrame"/)
  assert.match(html, /id="diagramCancel"/)
  assert.match(css, /#diagramDialog\{position:fixed;inset:0;[^}]*width:100%;height:100%;max-width:none;max-height:none/)
  assert.match(css, /#diagramDialog\[open\]\{display:flex;flex-direction:column\}/)
  assert.match(css, /#diagramDialog iframe\{[^}]*flex:1 1 0;min-height:0/)
  assert.match(js, /writeFile\(task\.sourcePath,task\.xml,task\.sha\)/)
  assert.match(js, /writeFile\(task\.svgPath,svg,task\.svgSha,true\)/)
  assert.match(js, /\$\("diagramDialog"\)\.addEventListener\("cancel"/)
})
