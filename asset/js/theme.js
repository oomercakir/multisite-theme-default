// Küçük etkileşimler. Hepsi eklentidir: bu dosya yüklenmezse sayfa yine okunur ve gezilir.
(() => {
const start = () => {
  const all = (s, k = document) => [...k.querySelectorAll(s)];

  // Telefon menüsü: Escape kapatır
  const toggle = document.getElementById("nav-toggle");
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle?.checked) { toggle.checked = false; toggle.focus(); }
  });

  // Kaydırmalı listelerin ok düğmeleri
  all("[data-arrows]").forEach((box) => {
    const rail = box.closest(".section").querySelector(".rail"), [prev, next] = all("button", box);
    if (!rail) return;
    const sync = () => {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
      box.hidden = prev.disabled && next.disabled;
    };
    const go = (d) => rail.scrollBy({ left: d * rail.firstElementChild.offsetWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    rail.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  });

  // Süzme düğmeleri kartların üst rozetinden oluşur
  all("[data-filters]").forEach((box) => {
    const cards = all("[data-group]", box.parentElement), groups = [...new Set(cards.map((c) => c.dataset.group))];
    if (groups.length < 2) return;
    ["Tümü", ...groups].forEach((name, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = name;
      b.setAttribute("aria-pressed", String(!i));
      b.onclick = () => {
        all("button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        cards.forEach((c) => { c.hidden = i > 0 && c.dataset.group !== name; });
      };
      box.append(b);
    });
    box.hidden = false;
  });

  // Önce ve sonra
  all("[data-before-after] input").forEach((i) => {
    i.oninput = () => i.parentElement.style.setProperty("--split", i.value + "%");
  });

  // Sürekli akan şerit durdurulabilir
  all("[data-marquee-pause]").forEach((b) => {
    b.hidden = false;
    b.onclick = () => {
      const paused = b.closest(".section").querySelector(".marquee").classList.toggle("is-paused");
      b.textContent = paused ? "Devam ettir" : "Durdur";
    };
  });

  // Çalışma saatlerinde bugünü öne çıkar
  all("[data-today]").forEach((p) => {
    const row = p.parentElement.querySelector(`[data-day="${new Date().getDay() || 7}"]`);
    if (!row) return;
    row.classList.add("is-today");
    p.querySelector("span").textContent = "Bugün " + row.querySelector("dd").textContent;
    p.hidden = false;
  });
};
// Dosya sayfaya gömülü geldiğinde (taslak önizleme) gövdenin yüklenmesini bekle
if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
})();
