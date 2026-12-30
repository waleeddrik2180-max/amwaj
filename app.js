const S = window.SITE, $ = (q) => document.querySelector(q), cart = new Map();
const sar = (n) => `${n.toLocaleString("en")} ريال`;
const items = Object.values(S.menu).flat();

$("#tabs").innerHTML = Object.keys(S.menu).map((k, i) => `<a href="#s${i}">${k}</a>`).join("");
$("#list").innerHTML = Object.entries(S.menu).map(([name, list], s) => `
  <section class="sec" id="s${s}">
    <h2>${name}</h2>
    <div class="grid${list.length < 5 || s === 0 ? " big" : ""}">${list.map(([img, title, opts, ovals]) => {
      const id = items.findIndex((x) => x[1] === title);
      return `<article class="item${img ? "" : " plain"}">
        ${img ? `<div class="ph${img.endsWith("webp") ? " cut" : ""}"><img src="img/${img}" alt="${title}" loading="lazy">${ovals.map(([x, y, w], i) =>
          `<span class="oval" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w + 2}%">${opts[i][1].toLocaleString("en")}</span>`).join("")}</div>` : ""}
        <h3>${title}</h3>
        <div class="opts">${opts.map(([size, price, cal], o) => `
          <button type="button" data-id="${id}.${o}" aria-label="أضف ${title} ${size}، ${sar(price)}">
            <span>${size ? `${size} ` : ""}<b>${sar(price)}</b>${cal ? `<small>${cal} سعرة</small>` : ""}</span><i aria-hidden="true">+</i>
          </button>`).join("")}</div>
      </article>`;
    }).join("")}</div>
  </section>`).join("");

const line = (key) => {
  const [i, o] = key.split("."), [, title, opts] = items[i], [size, price] = opts[o];
  return { name: size ? `${title}، ${size}` : title, price };
};
function draw() {
  const rows = [...cart].map(([key, n]) => ({ key, n, ...line(key) }));
  const total = rows.reduce((t, r) => t + r.n * r.price, 0), n = rows.reduce((t, r) => t + r.n, 0);
  $("#tray").hidden = !n;
  $("#count").textContent = n;
  $("#sum").textContent = $("#total").textContent = sar(total);
  $("#lines").innerHTML = rows.map((r) => `<li><div><strong>${r.name}</strong><span>${sar(r.n * r.price)}</span></div>
    <button type="button" data-key="${r.key}" data-by="-1" aria-label="نقّص ${r.name}">−</button><b>${r.n}</b><button type="button" data-key="${r.key}" data-by="1" aria-label="زيد ${r.name}">+</button></li>`).join("");
  $("#send").href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`السلام عليكم، أبي أطلب:\n${rows.map((r) => `${r.n} × ${r.name}: ${sar(r.n * r.price)}`).join("\n")}\nالمجموع: ${sar(total)}`)}`;
  document.querySelectorAll("[data-id]").forEach((b) => {
    const c = cart.get(b.dataset.id);
    b.classList.toggle("on", !!c);
    b.lastElementChild.textContent = c || "+";
  });
  if (!n && $("#cart").open) $("#cart").close();
}
const change = (key, by) => {
  const n = (cart.get(key) || 0) + by;
  n > 0 ? cart.set(key, n) : cart.delete(key);
  draw();
};
$("#list").onclick = (e) => {
  const b = e.target.closest("[data-id]");
  if (b) change(b.dataset.id, 1);
};
$("#lines").onclick = (e) => {
  const b = e.target.closest("[data-key]");
  if (!b) return;
  const { key, by } = b.dataset;
  change(key, +by);
  $(`#lines [data-key="${key}"][data-by="${by}"]`)?.focus();
};
$("#tray").onclick = () => $("#cart").showModal();
$("#close").onclick = () => $("#cart").close();
$("#cart").onclick = (e) => e.target === $("#cart") && $("#cart").close();
document.querySelectorAll("[data-tel]").forEach((a) => (a.href = `tel:${S.phone}`));
$("#tel").textContent = S.phone;

// القسم اللي قدام الزبون يتعلّم في الشريط
const mark = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  document.querySelectorAll("#tabs a").forEach((a) => {
    const on = a.hash === `#${e.target.id}`;
    a.classList.toggle("on", on);
    if (on) $("#tabs").scrollTo({ left: a.offsetLeft - ($("#tabs").clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  });
}), { rootMargin: "-25% 0px -70% 0px" });
document.querySelectorAll(".sec").forEach((s) => mark.observe(s));
draw();
