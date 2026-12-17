// The Terminal (idea C): two tabs, each a command. Copy puts it on the clipboard, then types it
// and what it prints, shortened; Reduce Motion shows it all at once.
// The section is src/components/home/Install.astro.
export function terminal() {
  const term = document.querySelector<HTMLElement>("[data-term]")!, body = term.querySelector<HTMLElement>(".tm-body")!, copy = term.querySelector<HTMLButtonElement>(".tm-copy")!;
  const P = '<span class="p">~ %</span> ', label = copy.querySelector("span")!, esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // each tab: its command (what Copy copies) and how it plays, a prompt line ($) or what it prints
  const TABS: Record<string, { cmd: string; play: string[] }> = {
    brew: { cmd: term.dataset.brew!, play: ["$" + term.dataset.brew,
      '<span class="d">==> Downloading https://github.com/saaquiblabs/curtain/releases/…</span>',
      '<span class="d">==> Installing Cask curtain</span>',
      '<span class="d">    builds Curtain.app on this Mac, signed with its own certificate</span>',
      "==> Moving App 'Curtain.app' to '/Applications/Curtain.app'",
      '<span class="y">🍺  curtain was successfully installed!</span>'] },
    src: { cmd: term.dataset.src!, play: [
      "$" + term.dataset.src!.split("\n")[0], "<span class=\"d\">Cloning into 'curtain'...</span>",
      "$" + term.dataset.src!.split("\n")[1],
      "~$" + term.dataset.src!.split("\n")[2],
      '<span class="d"># builds Curtain.app, signed with a local certificate, and opens it</span>',
      '<span class="y">Curtain is in your menu bar.</span>'] },
  };
  const caret = '<span class="caret"></span>', still = matchMedia("(prefers-reduced-motion: reduce)");
  const prompt = (l: string) => l.startsWith("~$") ? P.replace("~", "~/curtain") : P;
  const cmdOf = (l: string) => l.replace(/^~?\$/, "");
  let tab = "brew", run = 0;
  // like a real Terminal, the newest line stays in view
  const show = (html: string) => { body.innerHTML = html; body.scrollTop = body.scrollHeight; };
  const idle = () => { const l = TABS[tab].play[0]; show(prompt(l) + esc(cmdOf(l)) + caret); };
  const wait = (ms: number) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
  const type = async () => {
    const me = ++run; let html = "";
    for (const l of TABS[tab].play) {
      if (me !== run) return;
      if (/^~?\$/.test(l)) {
        const c = cmdOf(l), pr = prompt(l);
        if (!still.matches) for (let i = 0; i <= c.length; i += 2) { if (me !== run) return; show(html + pr + esc(c.slice(0, i)) + caret); await wait(18); }
        html += pr + esc(c) + "\n"; show(html + caret); await wait(260);
      } else { await wait(380); if (me !== run) return; html += l + "\n"; show(html + caret); }
    }
    show(html + (tab === "src" ? P.replace("~", "~/curtain") : P) + caret);
  };
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(TABS[tab].cmd); } catch { /* still show it */ }
    copy.dataset.done = ""; label.textContent = "Copied"; setTimeout(() => { delete copy.dataset.done; label.textContent = "Copy"; }, 1800);
    type();
  });
  for (const b of term.querySelectorAll<HTMLButtonElement>("[data-tab]")) b.addEventListener("click", () => {
    tab = b.dataset.tab!; run++;
    for (const x of term.querySelectorAll("[data-tab]")) x.setAttribute("aria-selected", String(x === b));
    copy.dataset.umamiEvent = tab === "brew" ? "copy-brew" : "copy-source"; type();
  });
  idle();
  // the first time it comes into view it installs itself once, so it's never an empty window
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); type(); } }, { threshold: .6 }).observe(term);
}
