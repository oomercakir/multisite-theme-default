// Kaydırma hareketleri. GSAP yalnız bu dosyada kullanılır; dosya silinse de tema çalışır.
// "Canlı": sahneler ve sabitlenen bölümler (geniş ekran). "Sakin": yalnız kısa girişler.
(() => {
const start = () => {
  const root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || window !== parent) return;
  const all = (s, k = document) => [...k.querySelectorAll(s)], one = (s, k = document) => k.querySelector(s);
  const full = root.dataset.motion === "full";
  // Betik geç geldiyse ziyaretçi sayfayı görmüştür: ilk ekranı yeniden oynatma
  const early = performance.now() < 2500;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.8 });

  const headerH = () => (one(".site-header--sticky") ? one(".site-header--sticky").offsetHeight : 0);
  const center = { transformOrigin: "50% 50%" };
  const words = (el) => SplitText.create(el, { type: "words", aria: "none" }).words;
  const lines = (el, vars) => SplitText.create(el, {
    type: "lines", mask: "lines", linesClass: "line", aria: "none", autoSplit: true,
    onSplit: (s) => gsap.from(s.lines, { yPercent: 110, stagger: 0.08, ...vars }),
  });
  const inView = (el) => el.getBoundingClientRect().top < innerHeight;

  // Açılış sahnesi: şekil ekranı kaplar, ardından söz gelir
  function pinScene(section) {
    const statement = one(".statement__text", section), art = one(".scene__art", section);
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: one(".scene__inner", section), pin: true, scrub: 0.6, start: () => "top " + headerH(), end: "+=190%", invalidateOnRefresh: true },
    });
    tl.to(one(".scene__intro", section), { yPercent: -18, autoAlpha: 0, duration: 0.22 }, 0);
    if (section.matches(".scene--blocks")) {
      const grid = [7, 12];
      tl.to(art, { clipPath: "inset(0 0 0 0%)", duration: 0.45, ease: "power1.inOut" }, 0.03)
        .to(all(".tile", section), { rotation: (i) => (i % 2 ? 180 : -90), ...center, duration: 0.45, stagger: { grid, from: "end", amount: 0.12 } }, 0.03)
        .fromTo(all(".tile__cover", section), { scale: 0, ...center }, { scale: 1, duration: 0.16, stagger: { grid, from: "random", amount: 0.26 } }, 0.36);
    } else if (section.matches(".scene--window")) {
      tl.to(art, { clipPath: "inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)", duration: 0.4, ease: "power1.inOut" }, 0.02)
        .to(one(".scene__dusk", section), { opacity: 0.85, duration: 0.45 }, 0.15)
        .to(one(".scene__sun", section), { attr: { cy: 230, r: 150 }, duration: 0.6 }, 0)
        .to(all(".scene__layer", section), { y: (i, el) => -el.dataset.lift, duration: 0.5, ease: "power1.in" }, 0.3);
    } else if (section.matches(".scene--table")) {
      const plate = { x: -330, svgOrigin: "1130 450" };
      tl.to(one(".scene__plate", section), { ...plate, scale: 3.6, duration: 0.6, ease: "power2.in" }, 0.1)
        .to(one(".scene__food", section), { ...plate, rotation: 80, duration: 0.42 }, 0.1)
        .to(all(".scene__bite", section), { x: (i) => Math.cos(i * 1.3) * 1250, y: (i) => Math.sin(i * 1.3) * 1000, rotation: (i) => i * 60, ...center, duration: 0.35, ease: "power2.in" }, 0.4)
        .to(all(".scene__outer", section), { y: (i, el) => -420 * el.dataset.depth, rotation: 60, ...center, duration: 0.5 }, 0);
    } else {
      tl.to(art, { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power1.inOut" }, 0.03)
        .fromTo(one("img", art), { scale: 1.12 }, { scale: 1, duration: 0.7 }, 0)
        .to(one(".scene__shade", section), { opacity: 1, duration: 0.25 }, 0.45);
    }
    tl.from(words(statement), { opacity: 0.001, y: 24, duration: 0.06, stagger: { amount: 0.2 } }, 0.72).to({}, { duration: 0.12 });
  }

  // Yatay sahne: liste sayfa kayarken yana akar; klavye ile gelinen kart görünür kalır
  function pinReel(section, cleanup) {
    const rail = one(".rail", section), pin = one(".reel__pin", section);
    if (!rail) return;
    const travel = () => Math.max(0, rail.scrollWidth - innerWidth);
    rail.tabIndex = -1;
    rail.scrollLeft = 0;
    const move = gsap.to(rail, { x: () => -travel(), ease: "none", scrollTrigger: { trigger: pin, pin: true, scrub: 0.5, start: () => "top " + headerH(), end: () => "+=" + travel(), invalidateOnRefresh: true } });
    all(".reel__item", rail).forEach((item) => {
      gsap.fromTo(one(".media > .art, .media > img", item), { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: item, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
      const focus = () => {
        if (!item.matches(":focus-visible")) return;
        const st = move.scrollTrigger, x = Math.min(travel(), Math.max(0, item.offsetLeft - innerWidth * 0.3));
        rail.scrollLeft = pin.scrollLeft = 0;
        scrollTo({ top: st.start + (x / (travel() || 1)) * (st.end - st.start) });
      };
      item.addEventListener("focus", focus);
      cleanup.push(() => item.removeEventListener("focus", focus));
    });
    cleanup.push(() => { rail.tabIndex = 0; });
  }

  const still = "(prefers-reduced-motion: no-preference)";
  gsap.matchMedia().add({ wide: `(min-width: 901px) and ${still}`, narrow: `(max-width: 900px) and ${still}` }, (ctx) => {
    const live = full && ctx.conditions.wide, cleanup = [];
    if (live) root.classList.add("is-live");

    if (early) {
      const h1 = one(".scene h1, .page-header h1, .hero h1");
      if (h1) lines(h1, { stagger: 0.09, duration: 1 });
      all(".scene--blocks .tile__in").forEach((t, i) => t.animate(
        [{ scale: 0, rotate: "-90deg" }, { scale: 1, rotate: "0deg" }],
        { duration: 850, delay: (11 - (i % 12)) * 55 + Math.floor(i / 12) * 35, easing: "cubic-bezier(.2,0,0,1)", fill: "backwards" }));
      if (one(".scene--table")) {
        gsap.from(all(".scene__plate circle"), { attr: { r: 0 }, duration: 1.1, stagger: 0.08 });
        gsap.from(all(".scene__bite > g"), { scale: 0, ...center, stagger: 0.04, delay: 0.35 });
      }
      if (one(".scene__sun")) gsap.from(".scene__sun", { attr: { cy: 760 }, duration: 1.8, ease: "power2.out" });
    }

    // Sayfa sırasıyla kurulur: sabitlenen bölümler sonrakilerin konumunu kaydırır
    all("main .section").forEach((section) => {
      const scene = section.matches(".scene");
      if (scene) {
        const statement = one(".scene__statement", section);
        if (live && statement) return pinScene(section);
        if (statement) gsap.from(one(".statement__text", section), { opacity: 0.2, y: 30, scrollTrigger: { trigger: statement, start: "top 85%", end: "top 45%", scrub: true } });
        return;
      }
      if (live && section.matches(".reel")) pinReel(section, cleanup);
      if (live) all(".process--stack .process__step", section).forEach((card, i, cards) => {
        if (cards[i + 1]) gsap.to(card, { scale: 0.92 + i * 0.015, ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 15%", scrub: true } });
        const tiles = all(".tile", card);
        if (tiles.length) gsap.from(tiles, { rotation: -180, ...center, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 20%", scrub: 0.4 } });
      });
      if (full && section.matches(".ribbon")) gsap.fromTo(one(".ribbon__track", section), { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.5 } });
      if (section.matches(".statement")) gsap.from(words(one(".statement__text", section)), { opacity: 0.18, stagger: 0.1, ease: "none", scrollTrigger: { trigger: section, start: "top 70%", end: "center 45%", scrub: true } });
      const ctaTiles = all(".cta__art .tile", section);
      if (ctaTiles.length) gsap.from(ctaTiles, { y: 160, opacity: 0, rotation: (i) => (i % 2 ? 90 : -90), ...center, duration: 1, stagger: { amount: 0.5, from: "random" }, scrollTrigger: { trigger: section, start: "top 60%", once: true } });

      // Girişler: ilk ekranda zaten görünen hiçbir şey gizlenip yeniden açılmaz
      all("h2", section).filter((h) => h.offsetParent && !inView(h)).forEach((h) => lines(h, { scrollTrigger: { trigger: h, start: "top 88%", once: true } }));
      const rise = (list, from) => list.filter((el) => !inView(el)).forEach((el, i) => gsap.from(el, { ...from, opacity: 0, delay: (i % 4) * 0.06, clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 93%", once: true } }));
      if (!section.matches(".reel, .ribbon")) rise(all(".card .media, .split-row .media, .team-member .media, .gallery-item, .bento-item, .page-header .media", section), { y: 70, scale: 0.94 });
      rise(all(".big-list li, .rows li, .event, .timeline-item, .feature, .process--horizontal .process__step, .price-menu__item, .plan, .testimonial, .faq details", section), { y: 40 });
    });

    if (live && matchMedia("(hover: hover)").matches) {
      const on = (el, type, fn) => { el.addEventListener(type, fn); cleanup.push(() => el.removeEventListener(type, fn)); };
      all(".big-list a").forEach((a) => {
        const peek = one(".big-list__peek", a), x = gsap.quickTo(peek, "x", { duration: 0.5 }), y = gsap.quickTo(peek, "y", { duration: 0.5 });
        on(a, "pointermove", (e) => { const r = a.getBoundingClientRect(); x((e.clientX - r.left - r.width * 0.6) * 0.35); y((e.clientY - r.top - r.height / 2) * 0.5); });
      });
      all(".scene--blocks .tile__in").forEach((t) => { let turn = 0; on(t, "pointerenter", () => { t.style.rotate = (turn += 90) + "deg"; }); });
    }
    return () => { root.classList.remove("is-live"); cleanup.forEach((f) => f()); };
  });

  // Sekme, süzme ve sorular sayfa boyunu değiştirince konumları yeniden ölç
  let height = document.body.offsetHeight, timer;
  new ResizeObserver(() => {
    if (Math.abs(document.body.offsetHeight - height) < 4) return;
    clearTimeout(timer);
    timer = setTimeout(() => { ScrollTrigger.refresh(); height = document.body.offsetHeight; }, 180);
  }).observe(document.body);
};
// Dosya sayfaya gömülü geldiğinde (taslak önizleme) gövdenin yüklenmesini bekle
if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
})();
