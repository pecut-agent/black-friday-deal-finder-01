// Card and comparison markup for the deal finder. All deal text is escaped.
import { CHECKED, discountOf, savingOf, verdictOf } from "./data.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const usd = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function dealCard(d) {
  const pct = discountOf(d), v = verdictOf(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.cat)}</span></div>
  <h3>${esc(d.title)}</h3>
  <p class="prices"><strong class="now">${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="pct">${pct}% off</span></p>
  <p class="save">You save ${usd(savingOf(d))}</p>
  <div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
  <p class="verdict ${v.tone}"><b>${v.label}</b> — ${esc(v.why)}</p>
  <p class="note">${esc(d.note)}</p>
  <p class="meta">Checked ${CHECKED} · Read in: ${esc(d.src)}</p>
  <a class="go" href="${esc(d.url)}" rel="noopener">View at ${esc(d.store)} →</a>
</article>`;
}

export function compareStrip(deals) {
  const groups = {};
  for (const d of deals) {
    const key = d.title.replace(/\s*\([^)]*\)\s*$/, "").trim().toLowerCase();
    (groups[key] = groups[key] || []).push(d);
  }
  const multi = Object.values(groups).filter((g) => g.length > 1);
  if (!multi.length) return "";
  const rows = multi.map((g) => {
    const sorted = [...g].sort((a, b) => a.price - b.price);
    const best = sorted[0];
    const parts = sorted.map((d) => `${esc(d.store)} <b>${usd(d.price)}</b>`).join(" · ");
    return `<li><strong>${esc(best.title.replace(/\s*\([^)]*\)\s*$/, ""))}</strong> — ${parts}. Cheapest: <b>${esc(best.store)}</b>.</li>`;
  }).join("");
  return `<h2>Same product, different stores</h2><ul>${rows}</ul>`;
}
