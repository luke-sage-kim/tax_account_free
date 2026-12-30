/* =====================================================
   이재호 세무법인 — Interactions
   ===================================================== */

/* ---------- CONFIG (수정 포인트) ----------
   상담 폼 전송 주소. 비워 두면 실제 전송 없이 완료 화면만 보여줍니다(로컬 미리보기용).
   예) Formspree : 'https://formspree.io/f/xxxxxxxx'
       Web3Forms : 'https://api.web3forms.com/submit'  (아래 FORM_EXTRA_FIELDS에 access_key 입력)
*/
const FORM_ENDPOINT = '';
const FORM_EXTRA_FIELDS = {
  // access_key: 'YOUR_WEB3FORMS_ACCESS_KEY', // Web3Forms 사용 시 입력
  // _subject: '[이재호 세무법인] 상담 신청',   // Formspree 사용 시 메일 제목(선택)
};

/* ---------- 간편 진단 등급 (수정 포인트) ----------
   total: 전체 점수 대비 등급 구간 상한(max 기준) */
const DIAG_MAX = 12;
const DIAG_LEVELS = [
  { max: 3,        name: '낮음',  tone: '#8FB09A', comment: '현재 구조는 비교적 안정적입니다. 다만 매년 한 번은 신고 내용을 점검해 두면 좋습니다.' },
  { max: 6,        name: '보통',  tone: '#D4B883', comment: '일부 항목에서 설명 준비가 필요합니다. 증빙과 자금 구분을 정리하면 리스크를 크게 낮출 수 있습니다.' },
  { max: 9,        name: '주의',  tone: '#E0A15A', comment: '여러 항목에서 리스크 신호가 보입니다. 조사 대비와 보수·배당 구조 점검을 권장합니다.' },
  { max: Infinity, name: '높음',  tone: '#D2736B', comment: '즉시 점검이 필요한 수준입니다. 현재 상황을 빠르게 진단받으시길 권장합니다.' },
];

/* ---------- Utilities ---------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Sticky header shadow ---------- */
function initHeaderScroll() {
  const header = $('#site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- 2. Mobile drawer ---------- */
function initMobileDrawer() {
  const toggle = $('#nav-toggle');
  const drawer = $('#mobile-drawer');
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.classList.toggle('no-scroll', open);
  };

  toggle.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));

  // 드로어 안 링크 클릭 시 닫기
  $$('a', drawer).forEach((a) => a.addEventListener('click', () => setOpen(false)));

  // ESC 키로 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // 데스크톱 전환 시 상태 초기화
  window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}

/* ---------- 3. Profile image fallback ----------
   사진 파일이 없거나 로드에 실패하면 이미지를 숨기고, 아래에 깔린 플레이스홀더가 보입니다. */
function initImageFallback() {
  $$('img[data-fallback]').forEach((img) => {
    const hide = () => { img.hidden = true; };
    img.addEventListener('error', hide);
    // 스크립트 실행 전에 이미 실패한 경우 대비
    if (img.complete && img.naturalWidth === 0) hide();
  });
}

/* ---------- 4. Scroll reveal ---------- */
function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el) => observer.observe(el));
}

/* ---------- 5. Practice tabs (WAI-ARIA 패턴, 화살표 키 지원) ---------- */
function initTabs() {
  const tabs = $$('[role="tab"]');
  if (!tabs.length) return;

  const select = (tab, moveFocus = false) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      let index = tabs.indexOf(tab);
      if (e.key === 'ArrowRight') index = (index + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') index = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') index = 0;
      else if (e.key === 'End') index = tabs.length - 1;
      else return;
      e.preventDefault();
      select(tabs[index], true);
    });
  });
}

/* ---------- 6. 30초 세무 리스크 간편 진단 ---------- */
function initDiagnosis() {
  const checks = $$('input[name="diag"]');
  if (!checks.length) return;

  const gradeEl = $('#diag-grade');
  const scoreEl = $('#diag-score');
  const commentEl = $('#diag-comment');
  const itemsEl = $('#diag-items');
  const fillEl = $('#diag-meter-fill');
  const applyBtn = $('#diag-apply');

  const getLevel = (score) => DIAG_LEVELS.find((lv) => score <= lv.max);

  const render = () => {
    const selected = checks.filter((c) => c.checked);
    const score = selected.reduce((sum, c) => sum + Number(c.dataset.score || 0), 0);
    const percent = Math.round((score / DIAG_MAX) * 100);

    scoreEl.textContent = `선택된 항목: ${selected.length}개 · 리스크 점수 ${score} / ${DIAG_MAX}`;
    fillEl.style.width = `${percent}%`;

    itemsEl.replaceChildren(...selected.map((c) => {
      const li = document.createElement('li');
      li.textContent = c.dataset.label;
      return li;
    }));

    if (selected.length === 0) {
      gradeEl.textContent = '항목을 선택해 주세요';
      commentEl.textContent = '체크한 항목에 따라 맞춤 코멘트가 표시됩니다.';
      fillEl.style.background = '';
      applyBtn.disabled = true;
      return;
    }

    const level = getLevel(score);
    gradeEl.textContent = `리스크 등급: ${level.name}`;
    commentEl.textContent = level.comment;
    fillEl.style.background = level.tone;
    applyBtn.disabled = false;
  };

  checks.forEach((c) => c.addEventListener('change', render));

  // 진단 결과를 상담 폼 문의 내용에 자동 입력 후 폼으로 이동
  applyBtn.addEventListener('click', () => {
    const selected = checks.filter((c) => c.checked);
    if (!selected.length) return;

    const score = selected.reduce((sum, c) => sum + Number(c.dataset.score || 0), 0);
    const level = getLevel(score);
    const lines = [
      '[30초 세무 리스크 진단 결과]',
      `- 리스크 등급: ${level.name} (점수 ${score} / ${DIAG_MAX})`,
      '- 해당 항목:',
      ...selected.map((c) => `  · ${c.dataset.label}`),
      '',
      '추가로 상담받고 싶은 내용:',
      '',
    ];

    const message = $('#f-message');
    message.value = lines.join('\n');
    message.dispatchEvent(new Event('input'));

    const contact = $('#contact');
    contact.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#f-name').focus({ preventScroll: true }), prefersReducedMotion ? 0 : 600);
  });

  render();
}

/* ---------- 7. Case study filter ---------- */
function initCaseFilter() {
  const buttons = $$('.filter-btn');
  const cards = $$('.case-card');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      cards.forEach((card) => {
        card.hidden = !(filter === 'all' || card.dataset.category === filter);
      });
    });
  });
}

/* ---------- 8. Modal manager (ESC / 배경 클릭으로 닫기, 포커스 복귀) ---------- */
const Modal = (() => {
  let activeModal = null;
  let lastFocus = null;

  function open(modal, opener = null) {
    if (activeModal) close(activeModal);
    activeModal = modal;
    lastFocus = opener || document.activeElement;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    const focusTarget = $('.modal__close', modal) || modal;
    focusTarget.focus({ preventScroll: true });
  }

  function close(modal = activeModal) {
    if (!modal) return;
    modal.hidden = true;
    if (modal === activeModal) {
      activeModal = null;
      document.body.classList.remove('no-scroll');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }
  }

  function init() {
    document.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-close]');
      if (closer) {
        const modal = closer.closest('.modal');
        if (modal) close(modal);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeModal) close(activeModal);
    });
  }

  return { open, close, init };
})();

/* ---------- 9. Insight articles (모달) ---------- */
function initInsightModal() {
  const modal = $('#article-modal');
  const body = $('#article-modal-body');
  if (!modal || !body) return;

  $$('[data-article]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = document.getElementById(`tpl-${btn.dataset.article}`);
      if (!tpl) return;
      body.replaceChildren(tpl.content.cloneNode(true));
      Modal.open(modal, btn);
    });
  });
}

/* ---------- 10. FAQ accordion (한 번에 하나만 열림) ---------- */
function initFAQ() {
  const items = $$('.faq-item');
  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
}

/* ---------- 11. Consultation form ---------- */
const FIELD_RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : '성함을 2자 이상 입력해 주세요.'),
  phone: (v) => (/^0\d{1,2}-\d{3,4}-\d{4}$/.test(v) ? '' : '연락처를 정확히 입력해 주세요. (예: 010-1234-5678)'),
  industry: (v) => (v ? '' : '업종을 선택해 주세요.'),
  revenue: (v) => (v ? '' : '연매출 구간을 선택해 주세요.'),
  message: (v) => (v.trim().length >= 10 ? '' : '문의 내용을 10자 이상 입력해 주세요.'),
  privacy: (_v, el) => (el.checked ? '' : '개인정보 수집·이용에 동의해 주세요.'),
};

/* 연락처 자동 하이픈: 02 지역번호와 휴대폰(3자리 앞자리) 모두 처리 */
function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  const areaLen = digits.startsWith('02') ? 2 : 3;
  const head = digits.slice(0, areaLen);
  const rest = digits.slice(areaLen);
  if (!rest) return head;
  const midLen = rest.length > 7 ? 4 : 3;
  const mid = rest.slice(0, midLen);
  const tail = rest.slice(midLen, midLen + 4);
  return [head, mid, tail].filter(Boolean).join('-');
}

function initConsultForm() {
  const form = $('#consult-form');
  if (!form) return;

  const statusEl = $('#form-status');
  const submitBtn = $('#submit-btn');
  const successModal = $('#success-modal');
  const devNote = $('#dev-note');
  const phoneInput = $('#f-phone');
  const isLocal = ['', 'localhost', '127.0.0.1'].includes(window.location.hostname);

  const setError = (el, message) => {
    const wrap = el.closest('.field');
    const errEl = document.getElementById(`err-${el.name}`);
    if (errEl) errEl.textContent = message;
    el.setAttribute('aria-invalid', String(Boolean(message)));
    if (wrap) wrap.classList.toggle('is-invalid', Boolean(message));
  };

  const validateField = (el) => {
    const rule = FIELD_RULES[el.name];
    if (!rule) return true;
    const value = el.type === 'checkbox' ? '' : el.value;
    const message = rule(value, el);
    setError(el, message);
    return !message;
  };

  // 실시간 피드백: 입력 후 포커스 이동 시 검사, 이미 오류인 경우 입력 중에도 갱신
  Object.keys(FIELD_RULES).forEach((name) => {
    const el = form.elements[name];
    if (!el) return;
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => {
      if (el.closest('.field')?.classList.contains('is-invalid')) validateField(el);
    });
    el.addEventListener('change', () => {
      if (el.closest('.field')?.classList.contains('is-invalid')) validateField(el);
    });
  });

  // 연락처 자동 하이픈
  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhone(phoneInput.value);
  });

  const showSuccess = () => {
    if (devNote) devNote.hidden = !(isLocal && !FORM_ENDPOINT);
    form.reset();
    statusEl.textContent = '';
    statusEl.classList.remove('is-success');
    Object.keys(FIELD_RULES).forEach((name) => {
      const el = form.elements[name];
      if (el) setError(el, '');
    });
    Modal.open(successModal, submitBtn);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';

    // 모든 항목 검사 (중간에 멈추지 않도록 map 사용)
    const results = Object.keys(FIELD_RULES).map((name) => validateField(form.elements[name]));
    if (results.includes(false)) {
      const firstInvalid = Object.keys(FIELD_RULES).map((n) => form.elements[n]).find((el) => el.closest('.field')?.classList.contains('is-invalid'));
      if (firstInvalid) firstInvalid.focus();
      statusEl.textContent = '입력 내용을 다시 확인해 주세요.';
      return;
    }

    // 허니팟(봇) 입력 시 조용히 완료 처리
    if (form.elements.website && form.elements.website.value) {
      showSuccess();
      return;
    }

    // 전송 주소 미설정 처리
    if (!FORM_ENDPOINT) {
      if (isLocal) {
        console.warn('[consult-form] FORM_ENDPOINT가 비어 있어 실제 전송하지 않았습니다. js/main.js를 확인하세요.');
        showSuccess();
      } else {
        statusEl.textContent = '접수 설정이 완료되지 않았습니다. 대표번호로 직접 연락 부탁드립니다.';
      }
      return;
    }

    const data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value,
      industry: form.elements.industry.value,
      revenue: form.elements.revenue.value,
      message: form.elements.message.value.trim(),
      privacy_agreed: 'yes',
      ...FORM_EXTRA_FIELDS,
    };

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = '전송 중입니다...';

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showSuccess();
    } catch (err) {
      console.error('[consult-form] 전송 실패:', err);
      statusEl.textContent = '전송 중 문제가 발생했습니다. 잠시 후 다시 시도하거나 대표번호로 연락 부탁드립니다.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

/* ---------- 12. Back to top & floating buttons ---------- */
function initBackToTop() {
  const btn = $('#to-top');
  if (!btn) return;

  const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 600);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* ---------- 13. Footer year ---------- */
function initYear() {
  const el = $('#year');
  if (el) el.textContent = String(new Date().getFullYear());
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileDrawer();
  initImageFallback();
  initReveal();
  initTabs();
  initDiagnosis();
  initCaseFilter();
  Modal.init();
  initInsightModal();
  initFAQ();
  initConsultForm();
  initBackToTop();
  initYear();
});
