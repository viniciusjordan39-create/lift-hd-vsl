/**
 * LIFT HD ÍNTIMO — script.js v3
 * Correções: checkboxes steps 4+, transições, endings, Instagram
 */

const FORMSPREE_URL = 'https://formspree.io/f/mjgjlyny';

/* ════════════════════════════════════════════
   FAQ
   ════════════════════════════════════════════ */
function initFaq() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ════════════════════════════════════════════
   SCROLL FADE-UP
   ════════════════════════════════════════════ */
function initScrollAnimations() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));
}

document.addEventListener('DOMContentLoaded', function () {
  const thumb = document.getElementById('vsl-thumbnail');

  if (thumb) {
    thumb.addEventListener('click', function () {
      const container = document.getElementById('vsl-video');

      container.innerHTML = `
        <iframe 
          src="https://www.youtube.com/embed/jLhXp5RNxBQ?autoplay=1&rel=0&modestbranding=1&playsinline=1"
          title="VSL"
          frameborder="0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          style="width:100%; height:100%; aspect-ratio:16/9;">
        </iframe>
      `;
    });
  }
});

/* ════════════════════════════════════════════
   FORMULÁRIO MULTI-STEP
   ════════════════════════════════════════════ */

const PROGRESS_MAP = {
  step0:0, step1:11, step2:22, step3:33, step4:44,
  step5:55, step6:66, step7:77, step8:88, step9:94,
  endA:100, endB:100
};

const BACK_MAP = {
  back2:'step1', back3:'step2', back4:'step3', back5:'step4',
  back6:'step5', back7:'step6', back8:'step7', back9:'step8'
};

let answers = {};
let _transitioning = false; // guarda reentrada durante animação

/* ── Bindings ── */
function initForm() {
  document.querySelectorAll('.btn-form-trigger').forEach(btn =>
    btn.addEventListener('click', e => { e.preventDefault(); openForm(); })
  );

  const overlay = document.getElementById('formModal');
  document.getElementById('formClose')?.addEventListener('click', closeForm);
  overlay?.addEventListener('click', e => { if (e.target === overlay) closeForm(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeForm(); });

  document.getElementById('btnStart')?.addEventListener('click', () => goStep('step1'));

  document.getElementById('next1')?.addEventListener('click', handleStep1);
  document.getElementById('next2')?.addEventListener('click', handleStep2);
  document.getElementById('next3')?.addEventListener('click', () => handleOptionStep('step3','idade',false,'menos25',null,'step4'));
  document.getElementById('next4')?.addEventListener('click', () => handleOptionStep('step4','motivacao',true,null,'nenhum','step5'));
  document.getElementById('next5')?.addEventListener('click', () => handleOptionStep('step5','tempo',false,null,null,'step6'));
  document.getElementById('next6')?.addEventListener('click', () => handleOptionStep('step6','historico',false,null,null,'step7'));
  document.getElementById('next7')?.addEventListener('click', () => handleOptionStep('step7','objetivo',true,null,null,'step8'));
  document.getElementById('next8')?.addEventListener('click', () => handleOptionStep('step8','disponibilidade',false,'nao',null,'step9'));

  Object.entries(BACK_MAP).forEach(([id, target]) =>
    document.getElementById(id)?.addEventListener('click', () => goStep(target))
  );

  document.getElementById('formSubmitBtn')?.addEventListener('click', handleSubmit);

  /* ── Delegação de eventos para opções (corrige steps ocultos) ──
     Em vez de vincular listener em cada .fstep-option individualmente,
     usamos delegação no wrapper #formStepsWrapper — assim funciona
     mesmo quando o step estava display:none na carga inicial.         */
  document.getElementById('formStepsWrapper')?.addEventListener('click', e => {
    const opt = e.target.closest('.fstep-option');
    if (opt) { e.preventDefault(); toggleOption(opt); }
  });
}

/* ── Abrir ── */
function openForm() {
  answers = { nome:'', whatsapp:'', idade:'', motivacao:[],
              tempo:'', historico:'', objetivo:[], disponibilidade:'', pronta:'' };

  document.querySelectorAll('.fstep-option').forEach(o => {
    o.classList.remove('selected');
    const i = o.querySelector('input'); if (i) i.checked = false;
  });
  document.querySelectorAll('.fstep-input').forEach(i => i.value = '');

  const waBtn = document.getElementById('formWaBtn');
  if (waBtn) waBtn.style.display = 'none';

  // Mostra step0, esconde todos os outros
  document.querySelectorAll('.fstep').forEach(s => s.classList.remove('active'));
  document.getElementById('step0')?.classList.add('active');
  setProgress('step0');

  document.getElementById('formModal').classList.add('active');
  document.body.style.overflow = 'hidden';
  _transitioning = false;
}

/* ── Fechar ── */
function closeForm() {
  document.getElementById('formModal').classList.remove('active');
  document.body.style.overflow = '';
}

/* ── Navegação com fade suave (sem manipular style.cssText) ── */
function goStep(targetId) {
  if (_transitioning) return;
  const current = document.querySelector('.fstep.active');
  const target  = document.getElementById(targetId);
  if (!target || current === target) return;

  _transitioning = true;

  // Fade out corrente
  current.style.opacity   = '0';
  current.style.transform = 'translateY(-6px)';

  setTimeout(() => {
    // Remove ativo do corrente mas NÃO limpa inline styles
    current.classList.remove('active');
    // Limpa inline só do corrente (agora oculto por CSS .fstep sem .active)
    current.style.opacity   = '';
    current.style.transform = '';

    // Prepara target: visível mas transparente
    // Adiciona active (display:block via CSS) mas forçamos opacity/transform inline
    target.classList.add('active');
    target.style.opacity   = '0';
    target.style.transform = 'translateY(10px)';

    // Reflow para garantir que browser aplique estado inicial antes da transição
    void target.offsetHeight;

    // Anima entrada
    target.style.opacity   = '1';
    target.style.transform = 'translateY(0)';

    // Scroll card ao topo
    const card = document.getElementById('formCard');
    if (card) card.scrollTo({ top: 0, behavior: 'smooth' });

    setProgress(targetId);

    // Limpa inline do target após transição — agora é SEGURO porque
    // .fstep.active { display:block; opacity:1; transform:translateY(0) }
    // está no CSS, então limpar inline não quebra nada
    setTimeout(() => {
      target.style.opacity   = '';
      target.style.transform = '';
      _transitioning = false;
    }, 320);

  }, 170);
}

/* ── Progress bar ── */
function setProgress(stepId) {
  const pct = PROGRESS_MAP[stepId] ?? 0;
  const bar  = document.getElementById('formProgressBar');
  if (bar) {
    bar.style.width = pct + '%';
    bar.parentElement?.setAttribute('aria-valuenow', pct);
  }
}

/* ── Toggle opção (usado via delegação) ── */
function toggleOption(opt) {
  const container = opt.closest('.fstep-options');
  if (!container) return;
  const type = container.dataset.type;
  const inp  = opt.querySelector('input');

  if (type === 'single') {
    container.querySelectorAll('.fstep-option').forEach(o => {
      o.classList.remove('selected');
      const i = o.querySelector('input'); if (i) i.checked = false;
    });
    opt.classList.add('selected');
    if (inp) inp.checked = true;
  } else {
    const nowSelected = opt.classList.toggle('selected');
    if (inp) inp.checked = nowSelected;
  }
}

/* ── Pega valores selecionados de um step ── */
function getSelected(stepId) {
  const el = document.getElementById(stepId);
  if (!el) return [];
  return [...el.querySelectorAll('.fstep-option.selected')].map(o => o.dataset.value);
}

/* ── Handlers ── */
function handleStep1() {
  const nome = document.getElementById('inputNome')?.value.trim() || '';
  if (!nome) { highlightInput('inputNome'); return; }
  answers.nome = nome;
  goStep('step2');
}

function handleStep2() {
  const wpp = document.getElementById('inputWpp')?.value.trim() || '';
  if (!wpp) { highlightInput('inputWpp'); return; }
  answers.whatsapp = wpp;
  goStep('step3');
}

function handleOptionStep(stepId, field, isMulti, disqSingle, disqMulti, nextStep) {
  const sel = getSelected(stepId);
  if (!sel.length) { highlightOptions(stepId); return; }

  if (isMulti) {
    if (disqMulti && sel.includes(disqMulti)) { disqualify(); return; }
    answers[field] = sel;
  } else {
    answers[field] = sel[0];
    if (disqSingle && sel[0] === disqSingle) { disqualify(); return; }
  }
  goStep(nextStep);
}

async function handleSubmit() {
  const sel = getSelected('step9');
  if (!sel.length) { highlightOptions('step9'); return; }
  answers.pronta = sel[0];
  if (answers.pronta !== 'sim') { disqualify(); return; }

  goStep('endA');

  // Formspree
  fetch(FORMSPREE_URL, {
    method:  'POST',
    headers: { 'Content-Type':'application/json', 'Accept':'application/json' },
    body: JSON.stringify({
      nome:            answers.nome,
      whatsapp:        answers.whatsapp,
      idade:           answers.idade,
      motivacao:       answers.motivacao.join(', '),
      tempo:           answers.tempo,
      historico:       answers.historico,
      objetivo:        answers.objetivo.join(', '),
      disponibilidade: answers.disponibilidade,
    }),
  }).catch(err => console.error('Formspree:', err));

  // Meta Pixel
  if (typeof fbq === 'function') fbq('track', 'Lead');

  // Link WhatsApp dinâmico
  const msg =
    `Nova paciente qualificada — Lift HD Íntimo\n\n` +
    `Nome: ${answers.nome}\nWhatsApp: ${answers.whatsapp}\nIdade: ${answers.idade}\n\n` +
    `Motivo:\n${answers.motivacao.join('\n')}\n\nTempo:\n${answers.tempo}\n\n` +
    `Histórico:\n${answers.historico}\n\nObjetivo:\n${answers.objetivo.join('\n')}\n\n` +
    `Disponibilidade:\n${answers.disponibilidade}`;

  const waBtn = document.getElementById('formWaBtn');
  if (waBtn) {
    waBtn.href = 'https://api.whatsapp.com/send?phone=556599989332&text=' + encodeURIComponent(msg);
    setTimeout(() => { waBtn.style.display = 'inline-flex'; }, 420);
  }
}

function disqualify() { goStep('endB'); }

/* ── Feedback visual sem alert() ── */
function highlightInput(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.borderColor = 'var(--rose)';
  el.style.boxShadow   = '0 0 0 3px rgba(196,128,106,.18)';
  el.focus();
  setTimeout(() => { el.style.borderColor=''; el.style.boxShadow=''; }, 1800);
}

function highlightOptions(stepId) {
  const el   = document.getElementById(stepId);
  const opts = el?.querySelector('.fstep-options');
  if (!opts) return;
  opts.style.outline       = '2px solid rgba(196,128,106,.5)';
  opts.style.outlineOffset = '4px';
  opts.style.borderRadius  = '3px';
  setTimeout(() => { opts.style.outline=''; opts.style.outlineOffset=''; opts.style.borderRadius=''; }, 1500);
}

/* ════════════════════════════════════════════
   INIT
   ════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initFaq();
  initScrollAnimations();
  initForm();
});
