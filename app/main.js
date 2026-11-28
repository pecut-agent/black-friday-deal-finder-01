// Finder logic: search, category/store/discount/verdict filters and sorting.
// Filter state can also arrive as URL query parameters (?q=&cat=&store=&disc=&sort=)
// so a shared link opens on the same view.
import { deals, discountOf, savingOf, verdictOf } from "./data.js";
import { dealCard, compareStrip } from "./views.js";

const $ = (id) => document.getElementById(id);
const rank = { "Deep cut": 0, "Strong price": 1, "Solid sale": 2, "Routine sale": 3 };

function fillSelect(el, values, allLabel) {
  el.innerHTML = `<option value="">${allLabel}</option>` + values.map((v) => `<option>${v}</option>`).join("");
}
fillSelect($("cat"), [...new Set(deals.map((d) => d.cat))].sort(), "All categories");
fillSelect($("store"), [...new Set(deals.map((d) => d.store))].sort(), "All stores");

const params = new URLSearchParams(location.search);
for (const [key, id] of [["q", "q"], ["cat", "cat"], ["store", "store"], ["disc", "disc"], ["verd", "verd"], ["sort", "sort"]]) {
  if (params.has(key)) $(id).value = params.get(key);
}

const stores = new Set(deals.map((d) => d.store)).size;
const deep = deals.filter((d) => verdictOf(d).label === "Deep cut").length;
$("stats").innerHTML =
  `<span><b>${deals.length}</b> checked deals</span><span><b>${stores}</b> stores</span>` +
  `<span><b>${deep}</b> deep cuts (55%+ off)</span><span>Prices checked <b>28 Nov 2026</b></span>`;

function current() {
  const q = $("q").value.trim().toLowerCase();
  const cat = $("cat").value, store = $("store").value;
  const disc = Number($("disc").value), verd = $("verd").value, sort = $("sort").value;
  const shown = deals.filter((d) =>
    (!q || (d.title + " " + d.store + " " + d.cat).toLowerCase().includes(q)) &&
    (!cat || d.cat === cat) && (!store || d.store === store) &&
    discountOf(d) >= disc && (!verd || verdictOf(d).label === verd));
  const by = {
    verdict: (a, b) => rank[verdictOf(a).label] - rank[verdictOf(b).label] || discountOf(b) - discountOf(a),
    pct: (a, b) => discountOf(b) - discountOf(a),
    save: (a, b) => savingOf(b) - savingOf(a),
    price: (a, b) => a.price - b.price
  };
  return shown.sort(by[sort] || by.verdict);
}

function render() {
  const shown = current();
  $("grid").innerHTML = shown.map(dealCard).join("");
  $("empty").hidden = shown.length > 0;
  $("compare").innerHTML = compareStrip(shown);
  $("compare").hidden = !$("compare").innerHTML;
  const bits = [];
  if ($("q").value.trim()) bits.push("search “" + $("q").value.trim() + "”");
  if ($("cat").value) bits.push($("cat").value);
  if ($("store").value) bits.push($("store").value);
  if (Number($("disc").value)) bits.push($("disc").value + "% off or more");
  if ($("verd").value) bits.push($("verd").value);
  $("count").textContent = "Showing " + shown.length + " of " + deals.length + " deals" + (bits.length ? " · " + bits.join(" · ") : " · sorted by best verdict");
  window.__shotReady = true;
}

for (const id of ["q", "cat", "store", "disc", "verd", "sort"]) $(id).addEventListener("input", render);
$("clear").addEventListener("click", () => {
  $("q").value = ""; $("cat").value = ""; $("store").value = "";
  $("disc").value = "0"; $("verd").value = ""; $("sort").value = "verdict"; render();
});
render();
