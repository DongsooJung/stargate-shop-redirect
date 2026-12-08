(() => {
  const catalog = window.STARGATE_CATALOG;
  if (!catalog) return;
  const products = catalog.products;
  const lang = document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "ko";
  const translations = catalog.i18n?.[lang] || {};
  const localize = (id) => products[id] ? { ...products[id], ...(translations[id] || {}) } : null;
  const copy = lang === "en" ? { planned: "Coming soon", content: "Related content", detail: "Details", included: "What’s included", related: "Related courses & books", marketplaces: "Available from", externalNote: "Price, availability and shipping follow the seller's terms.", close: "Close", month: "month", year: "year", request: "Request an order", inquire: "Ask about availability", external: "Ask for a seller link", plannedAction: "Request launch notice", statusRequest: "Review product and checkout terms", statusInquiry: "Schedule and availability to be confirmed", statusExternal: "Seller link pending", statusPlanned: "Coming soon" } : { planned: "출시 예정", content: "연계 콘텐츠", detail: "상세 보기", included: "포함 콘텐츠", related: "연결된 강의·교재", marketplaces: "외부 판매처", externalNote: "가격·재고·배송은 판매처 기준입니다.", close: "닫기", month: "월", year: "년", request: "주문 신청", inquire: "일정·수강 문의", external: "판매처 문의", plannedAction: "출시 알림 신청", statusRequest: "상품·제공 조건 확인 후 주문", statusInquiry: "일정·제공 가능 여부 확인 후 안내", statusExternal: "판매처 상품 링크 확인 중", statusPlanned: "출시 예정" };
  const checkoutSuffix = lang === "en" ? "&lang=en" : "";
  // 카드사 심사 기준(제공기간·시작일·열람기간·할부) 고지 — checkout.html 과 같은 문구를 상세 모달에도 표시한다.
  const policy = window.STARGATE_POLICY || {};
  const policyMarkup = (type) => {
    const lines = typeof policy.lines === "function" ? policy.lines(type, lang) : [];
    if (!lines.length) return "";
    return `<div class="modal-terms"><b>${lang === "en" ? "Service period & payment terms" : "이용 기간·결제 조건"}</b><ul>${lines.map((line) => `<li>${line}</li>`).join("")}</ul><a href="/refund.html" target="_blank" rel="noopener">${lang === "en" ? "See the full refund & service policy" : "환불정책에서 전체 기준 보기"}</a></div>`;
  };
  const money = new Intl.NumberFormat(lang === "en" ? "en-US" : "ko-KR", { style: "currency", currency: catalog.currency, maximumFractionDigits: 0 });
  const bindings = {
    courses: ["course-koi-advanced", "course-algorithm-bundle", "course-kmo-number-combination", "course-koi-intro"],
    sub: ["subscription-bank-monthly", "subscription-mock-monthly"],
    books: ["book-koi-intro", "book-algorithm-vol1", "book-koi-past", "ebook-algorithm-set"],
    live: ["live-vacation", "live-koi-final", "consult-strategy", "mentoring-monthly"]
  };

  const marketplaceStyle = document.createElement("style");
  marketplaceStyle.textContent = ".marketplace-box{margin-top:12px;padding:11px;border:1px solid #DDE5EE;border-radius:10px;background:#FAFBFC}.marketplace-title{font-size:11.5px;font-weight:800;color:var(--navy);margin-bottom:7px}.marketplace-links{display:grid;grid-template-columns:1fr 1fr;gap:7px}.marketplace-link{display:flex;align-items:center;justify-content:center;min-height:36px;padding:8px;border:1px solid #D7DEE8;border-radius:8px;background:#fff;color:#263B50;font-size:11.5px;font-weight:750;text-align:center;transition:.15s}.marketplace-link:hover{border-color:var(--gold);box-shadow:0 5px 14px rgba(11,42,74,.08);transform:translateY(-1px)}.marketplace-note{margin-top:6px;color:var(--gray);font-size:10.5px}.product-modal .marketplace-box{margin-top:18px}.modal-terms{margin-top:14px;border:1px solid #E6D9AE;background:#FFFDF4;border-radius:10px;padding:12px 14px}.modal-terms b{display:block;color:var(--navy);font-size:12.5px;margin-bottom:5px}.modal-terms ul{margin:0;padding-left:18px}.modal-terms li{font-size:12.5px;color:#4A4230;margin:2px 0}.modal-terms a{display:inline-block;margin-top:5px;color:var(--navy);font-weight:750;font-size:12px}@media(max-width:420px){.marketplace-links{grid-template-columns:1fr}}";
  document.head.appendChild(marketplaceStyle);

  const marketplaceMarkup = (id, item) => {
    if (item.type !== "physical_book") return "";
    const marketplaces = catalog.marketplaces || {};
    const links = Object.values(marketplaces).map((marketplace) => {
      const direct = marketplace.links?.[item.sku];
      if (!direct) return "";
      const href = direct;
      const text = lang === "en" ? marketplace.en : marketplace.ko;
      return `<a class="marketplace-link" href="${href}" target="_blank" rel="noopener noreferrer nofollow sponsored" aria-label="${text}: ${item.name}">${text} ↗</a>`;
    }).join("");
    if (!links) return "";
    return `<div class="marketplace-box"><div class="marketplace-title">${copy.marketplaces}</div><div class="marketplace-links">${links}</div><div class="marketplace-note">${copy.externalNote}</div></div>`;
  };

  const salesMode = (id) => catalog.availability?.[id] || "consultation";
  const contactLink = (item, purpose) => {
    const subject = encodeURIComponent(`[${item.sku}] ${item.name} · ${purpose}`);
    const body = encodeURIComponent(lang === "en"
      ? `Product: ${item.name}\nSKU: ${item.sku}\nName:\nContact:\nQuestions:`
      : `상품명: ${item.name}\nSKU: ${item.sku}\n신청자 이름:\n연락처:\n문의사항:`);
    return `mailto:support@stargateedu.co.kr?subject=${subject}&body=${body}`;
  };
  const actionFor = (id, item, modal = false) => {
    const mode = salesMode(id);
    const labels = { request: [copy.request, copy.statusRequest], consultation: [copy.inquire, copy.statusInquiry], external: [copy.external, copy.statusExternal], planned: [copy.plannedAction, copy.statusPlanned] };
    let [label, status] = labels[mode] || labels.consultation;
    if (mode === "consultation" && item.type === "digital_book") label = lang === "en" ? "Ask about delivery" : "제공 가능 문의";
    const direct = mode === "external" && Object.values(catalog.marketplaces || {}).map(m => m.links?.[item.sku]).find(Boolean);
    const href = direct || (mode === "request" ? `/checkout.html?sku=${encodeURIComponent(item.sku)}${checkoutSuffix}` : contactLink(item, label));
    const extra = direct ? ' target="_blank" rel="noopener noreferrer nofollow sponsored"' : "";
    const cls = modal ? "btn gold modal-checkout" : "product-buy";
    return `<div class="sale-status">${status}</div><a class="${cls}" href="${href}"${extra}>${label}</a>`;
  };

  const label = (id) => {
    const item = localize(id);
    return item ? `${item.name}${item.status === "planned" ? ` (${copy.planned})` : ""}` : id;
  };

  // 판매 준비가 안 된 상품(출시 예정, 판매처 링크 미확정 외부 판매)은 공개 화면에서 숨긴다.
  // catalog.js 에 판매처 링크를 넣거나 availability 를 바꾸면 자동으로 다시 노출된다.
  const directLink = (item) => Object.values(catalog.marketplaces || {}).map((m) => m.links?.[item.sku]).find(Boolean);
  const isListed = (id) => {
    const item = products[id];
    if (!item) return false;
    const mode = salesMode(id);
    if (mode === "planned" || item.status === "planned") return false;
    if (mode === "external" && !directLink(item)) return false;
    return true;
  };
  const relatedIds = (item) => (item.related || []).filter(isListed);

  function closeModal() {
    const modal = document.getElementById("product-modal");
    if (modal) modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  function ensureModal() {
    let modal = document.getElementById("product-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "product-modal";
    modal.className = "product-modal";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `<div class="product-modal__backdrop" data-modal-close></div><section class="product-modal__panel" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><button class="product-modal__close" type="button" data-modal-close aria-label="${copy.close}">×</button><div id="product-modal-content"></div></section>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", (event) => { if (event.target.closest("[data-modal-close]")) closeModal(); });
    return modal;
  }

  function openModal(id) {
    const item = localize(id);
    if (!item) return;
    const modal = ensureModal();
    const related = relatedIds(item).map((relatedId) => `<button type="button" data-detail="${relatedId}">${label(relatedId)}</button>`).join("");
    document.getElementById("product-modal-content").innerHTML = `<div class="modal-kicker">${item.type.replaceAll("_", " ")} · ${item.sku}</div><h2 id="product-modal-title">${item.name}</h2><p class="modal-summary">${item.summary}</p><div class="modal-price">${salesMode(id) === "request" ? money.format(item.amount) : (lang === "en" ? "Terms confirmed before ordering" : "거래조건 확인 후 안내")}</div>${policyMarkup(item.type)}<h3>${copy.included}</h3><ul>${item.contents.map((content) => `<li>${content}</li>`).join("")}</ul>${related ? `<h3>${copy.related}</h3><div class="modal-related">${related}</div>` : ""}${actionFor(id, item, true)}${marketplaceMarkup(id, item)}`;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector(".product-modal__close").focus();
  }

  Object.entries(bindings).forEach(([sectionId, ids]) => {
    const cards = document.querySelectorAll(`#${sectionId} .card, #${sectionId} .plan`);
    // 카드에 data-product-id 가 있으면 그 값을 쓰고, 없으면 아직 쓰이지 않은 id 를 순서대로 배정한다.
    // (인덱스로만 짝지으면 data-product-id 가 있는 카드 때문에 뒤 카드들의 상품이 밀린다.)
    const used = new Set();
    cards.forEach((card) => {
      const id = card.dataset.productId || ids.find((candidate) => !used.has(candidate));
      if (!id) return;
      used.add(id);
      const item = localize(id);
      if (!item) return;
      if (!isListed(id)) { card.hidden = true; card.style.display = "none"; return; }
      card.id = id;
      card.dataset.productId = id;
      // 판매 개시(request) 상품은 목록 카드에도 실제 표시 가격을 보여 준다.
      if (salesMode(id) === "request") {
        const shown = card.querySelector(".price .now");
        if (shown) shown.textContent = money.format(item.amount);
      }
      const body = card.querySelector(".body") || card;
      body.querySelectorAll(":scope > .btn").forEach((button) => button.remove());
      const related = relatedIds(item).map(label).join(" · ");
      body.insertAdjacentHTML("beforeend", `${related ? `<div class="content-pair"><b>${copy.content}</b><span>${related}</span></div>` : ""}<div class="product-actions"><button type="button" class="product-detail" data-detail="${id}">${copy.detail}</button>${actionFor(id, item)}</div>${marketplaceMarkup(id, item)}`);
    });
  });

  // 남은 상품이 하나도 없는 영역은 영역 전체와 그 영역으로 가는 메뉴·카테고리 링크를 숨긴다.
  Object.keys(bindings).forEach((sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const cards = section.querySelectorAll(".card, .plan");
    if (!cards.length || [...cards].some((card) => !card.hidden)) return;
    section.hidden = true;
    section.style.display = "none";
    // 영역 자신과 영역 안의 모든 id(예: #live 안의 #consult)를 가리키는 링크를 함께 숨긴다.
    const targets = [sectionId, ...[...section.querySelectorAll("[id]")].map((el) => el.id)];
    targets.forEach((target) => {
      document.querySelectorAll(`a[href="#${CSS.escape(target)}"]`).forEach((link) => { link.hidden = true; link.style.display = "none"; });
    });
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-detail]");
    if (trigger) openModal(trigger.dataset.detail);
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
})();
