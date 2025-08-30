// ===== Utils =====
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// ===== Modal helpers =====
function openModal(modal) {
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  // foco inicial
  const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  focusable?.focus();
}
function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
function closeAnyOpenModal() { $$('.modal.open').forEach(closeModal); }

// ===== Liga cards aos modais =====
function wireCards() {
  $$('.card').forEach(card => {
    const key = card.getAttribute('data-modal'); // ex.: "ps"
    const modal = key ? document.getElementById(`modal-${key}`) : null;

    const trigger = () => openModal(modal);
    card.addEventListener('click', trigger);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
    });
  });
}

// ===== Fechar modal (backdrop + botões + ESC) =====
function wireClose() {
  $$('.modal').forEach(modal => {
    $('.backdrop', modal)?.addEventListener('click', () => closeModal(modal));
    $$('[data-close]', modal).forEach(btn => btn.addEventListener('click', () => closeModal(modal)));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAnyOpenModal();
  });
}

// ===== Abas Produtos/Serviços =====
function wireTabs() {
  const psModal = document.getElementById('modal-ps');
  if (!psModal) return;

  const tabs = $$('.tab', psModal);
  const panels = {
    produtos: $('#panel-produtos', psModal),
    servicos: $('#panel-servicos', psModal)
  };

  const activate = (target) => {
    tabs.forEach(t => {
      const active = t.getAttribute('data-tab') === target;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    Object.entries(panels).forEach(([k, panel]) => {
      if (panel) panel.hidden = k !== target;
    });
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activate(tab.getAttribute('data-tab')));
  });

  // define data-tab
  tabs[0]?.setAttribute('data-tab', 'produtos');
  tabs[1]?.setAttribute('data-tab', 'servicos');
  activate('produtos');
}

// ===== Mini itens (Saber mais) =====
function wireMiniToggles() {
  $$('.mini').forEach(item => {
    const btn = $('.more', item);
    const details = $('.details', item);
    if (!btn || !details) return;
    btn.addEventListener('click', () => {
      const isOpen = details.style.display === 'block';
      details.style.display = isOpen ? 'none' : 'block';
      btn.textContent = isOpen ? 'Saber mais' : 'Ocultar';
    });
  });
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  wireCards();
  wireClose();
  wireTabs();
  wireMiniToggles();
  console.log("Template Irutec carregado ✔");
});
// ===== Contato =====
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const sendBtn = document.getElementById('sendBtn');
  const feedback = document.getElementById('formFeedback');

  // máscara de telefone
  form.phone.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) e.target.value = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
    else if (v.length > 2) e.target.value = `(${v.slice(0,2)}) ${v.slice(2)}`;
    else if (v.length > 0) e.target.value = `(${v}`;
  });

  function showError(input, msg) {
    const small = input.closest('.field')?.querySelector('.error');
    if (small) small.textContent = msg || '';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.textContent = '';

    // bloqueia bots
    if (form.company.value) return;

    let ok = true;
    ['fullName','email','message'].forEach(name => {
      const el = form[name];
      if (!el.checkValidity()) { showError(el, 'Preencha corretamente.'); ok = false; }
      else showError(el, '');
    });
    if (!ok) return;

    sendBtn.disabled = true; sendBtn.textContent = 'Enviando...';

    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      message: form.message.value.trim()
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Falha no envio');

      // fecha o modal clicando no botão de fechar existente
      document.querySelector('#modal-contato [data-close], #modal-contato .btn-fechar, #modal-contato .close, #modal-contato button[aria-label="Fechar"]')?.click();

      // mostra o banner na home
      const banner = document.getElementById('thanksBanner');
      if (banner) {
        banner.classList.remove('hidden');
        setTimeout(()=>banner.classList.add('hidden'), 6000);
      }
    } catch (err) {
      feedback.textContent = 'Não foi possível enviar agora. Tente novamente mais tarde.';
      sendBtn.disabled = false; sendBtn.textContent = 'Enviar';
    }
  });
})();

// Se quiser exibir o banner quando recarregar a home (opcional)
// (ex.: quando contato estiver em outra página)
document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('contactThanks') === '1') {
    document.getElementById('thanksBanner')?.classList.remove('hidden');
    localStorage.removeItem('contactThanks');
  }
});
function lockBody() {
  // guarda a posição atual pra não “pular”
  const y = window.scrollY || document.documentElement.scrollTop;
  document.body.dataset.scrollY = y;

  // compensa a largura da barra pra não dar “salto” horizontal
  const sb = window.innerWidth - document.documentElement.clientWidth;
  if (sb > 0) document.body.style.paddingRight = sb + 'px';

  document.body.style.top = `-${y}px`;
  document.body.classList.add('no-scroll');
}

function unlockBody() {
  const y = parseInt(document.body.dataset.scrollY || '0', 10);
  document.body.classList.remove('no-scroll');
  document.body.style.top = '';
  document.body.style.paddingRight = '';
  window.scrollTo(0, y);
  delete document.body.dataset.scrollY;
}
/* ===== Dados da logística (edite aqui) ===== */
// ==== MAPA ROTAS & PORTOS ====

const ROUTE_POINTS = [
  { id:'PP01',  name:'PP01 — Ponto Operacional', type:'ponto', lat:-22.8706, lng:-46.7881, city:'Bragança Paulista/SP' },
  { id:'PS-CPS',name:'Porto Seco Campinas',      type:'porto', lat:-22.9311, lng:-47.0570, city:'Campinas/SP' },
  { id:'BASE',  name:'Base IRUTEC — Sede',       type:'base',  lat:-23.5505, lng:-46.6333, city:'São Paulo/SP' },
  { id:'CD-01', name:'Centro de Distribuição',   type:'cd',    lat:-22.8549, lng:-46.3172, city:'Extrema/MG' },
];

let rotasMap;

function initRotasMap(){
  if(rotasMap) return;

  rotasMap = L.map('map-rotas');
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(rotasMap);

  const bounds = L.latLngBounds();

  ROUTE_POINTS.forEach(p=>{
    const icon = L.divIcon({className:'', html:`<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:#04bc24;box-shadow:0 0 0 2px #fff7"></span>`});
    L.marker([p.lat,p.lng],{icon,title:p.name})
      .bindPopup(`<b>${p.name}</b><br>${p.city}`)
      .addTo(rotasMap);
    bounds.extend([p.lat,p.lng]);
  });

  rotasMap.fitBounds(bounds.pad(0.2));
}

// quando abrir o modal, inicializa o mapa
const modalRotas = document.getElementById('modal-politicas');
const obs = new MutationObserver(()=>{
  if(modalRotas.getAttribute('aria-hidden')==='false'){
    initRotasMap();
    setTimeout(()=>rotasMap.invalidateSize(),150);
  }
});
obs.observe(modalRotas,{attributes:true,attributeFilter:['aria-hidden']});
// ===== Garantir botão "Fechar" em todos os modais =====
document.addEventListener('DOMContentLoaded', () => {
  const modais = document.querySelectorAll('.modal');

  modais.forEach((modal) => {
    const win = modal.querySelector('.window');
    if (!win) return;

    // Já existe algum botão com data-close?
    const jaTemClose = win.querySelector('[data-close]');
    if (jaTemClose) return;

    // Existe área .actions?
    let actions = win.querySelector('.actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'actions';
      win.appendChild(actions);
    }

    // Cria o botão "Fechar" padrão
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.setAttribute('data-close', '');
    btn.textContent = 'Fechar';

    actions.appendChild(btn);
  });

  // Listeners de fechamento (caso seu código ainda não tenha)
  const fechar = (m) => {
    m.setAttribute('aria-hidden', 'true');
    // Libera o foco do modal se você usa focus-trap
    const opener = document.querySelector(`[data-modal="${m.id.replace('modal-','')}"]`);
    if (opener) opener.focus?.();
  };

  // Clique no backdrop OU em qualquer [data-close]
  document.body.addEventListener('click', (e) => {
    // fechar por data-close
    const btnClose = e.target.closest('[data-close]');
    if (btnClose) {
      const m = btnClose.closest('.modal');
      if (m) fechar(m);
      return;
    }
    // fechar clicando no backdrop
    const backdrop = e.target.closest('.backdrop');
    if (backdrop) {
      const m = backdrop.closest('.modal');
      if (m) fechar(m);
    }
  });

  // Esc fecha modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const aberto = document.querySelector('.modal[aria-hidden="false"], .modal:not([aria-hidden])');
      if (aberto) fechar(aberto);
    }
  });

  // Abertura dos modais pelos cards (caso precise)
  document.querySelectorAll('.card[data-modal]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-modal');
      const m = document.getElementById(`modal-${id}`);
      if (m) {
        m.setAttribute('aria-hidden', 'false');
        // foca a janela do modal
        m.querySelector('.window')?.focus?.();
      }
    });
    // acessibilidade via Enter/Space
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });
});
// abrir
document.body.classList.add('modal-open');
// fechar
document.body.classList.remove('modal-open');
