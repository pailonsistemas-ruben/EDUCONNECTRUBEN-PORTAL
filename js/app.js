// Portal Central — Academia Educativa «EduConnectRubén» (Netlify-ready PWA)
let CATALOGO = null;
let currentFilter = 'all';
let currentSearch = '';

const norm = (s) => (s || '')
  .toString()
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._tm);
  showToast._tm = setTimeout(() => t.classList.remove('show'), 2800);
}

function switchTab(tabName) {
  const panels = document.querySelectorAll('.tab-panel');
  const tabs = document.querySelectorAll('.nav-tab');
  panels.forEach(p => p.classList.toggle('active', p.id === `panel-${tabName}`));
  tabs.forEach(b => {
    const active = b.dataset.tab === tabName;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  if (location.hash !== `#${tabName}`) {
    history.replaceState(null, '', `#${tabName}`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function statusClass(c) {
  if (c.appUrl) return 'st-app';
  if (c.estado === 'lista') return 'st-lista';
  if (c.estado === 'progreso') return 'st-progreso';
  if (c.estado === 'drive') return 'st-drive';
  return 'st-proximo';
}

function statusText(c) {
  if (c.appUrl) return 'App Activa ✓';
  return c.estadoLabel || 'Próximamente';
}

function renderColorsStrip(colores) {
  const el = document.getElementById('colors-strip');
  if (!el) return;
  el.innerHTML = colores.map(col => `
    <div class="color-chip-card">
      <span class="color-swatch" style="background:${col.hex};"></span>
      <div>
        <strong>${col.romano} · ${col.nombre}</strong>
        <small>${col.desc}</small>
      </div>
    </div>
  `).join('');
}

function renderRecursos(recursos) {
  const el = document.getElementById('recursos-grid');
  if (!el) return;
  el.innerHTML = recursos.map(r => `
    <a class="recurso-card" href="${r.url}" target="_blank" rel="noopener noreferrer">
      <div class="recurso-top">
        <span class="recurso-emoji">${r.emoji}</span>
        <span class="recurso-badge">${r.badge}</span>
      </div>
      <h3>${r.titulo}</h3>
      <p>${r.desc}</p>
      <span class="recurso-link">Abrir recurso →</span>
    </a>
  `).join('');
}

function matchesFilter(c) {
  if (currentFilter === 'avance' && !(c.completados > 0 || c.estado === 'drive' || c.appUrl)) return false;
  if (currentFilter === 'app' && !c.appUrl) return false;
  if (currentFilter === 'proximo' && c.estado !== 'proximo') return false;
  if (currentSearch) {
    const q = norm(currentSearch);
    const hay = norm(`${c.numero} ${c.codigo} ${c.nombre} ${c.enfoque} ${c.salida}`);
    if (!hay.includes(q)) return false;
  }
  return true;
}

function renderAreas4Col() {
  const container = document.getElementById('areas-4col');
  const noRes = document.getElementById('no-results');
  if (!container || !CATALOGO) return;

  let totalShown = 0;
  const html = CATALOGO.areas.map(area => {
    const list = CATALOGO.carreras.filter(c => c.area === area.id && matchesFilter(c));
    totalShown += list.length;
    if (list.length === 0 && (currentSearch || currentFilter !== 'all')) return '';

    const cards = list.map(c => {
      const pct = Math.round((c.completados / c.totalModulos) * 100);
      return `
        <button type="button" class="career-card" data-code="${c.codigo}">
          <div class="career-top">
            <span class="career-code">${c.numero} · ${c.codigo}</span>
            <span class="status-pill ${statusClass(c)}">${statusText(c)}</span>
          </div>
          <div class="career-title">${c.emoji} ${c.nombre}</div>
          <div class="career-prog" title="${c.completados}/${c.totalModulos} módulos v22">
            <span style="width:${pct}%"></span>
          </div>
          <div class="career-cta">
            <span>${c.completados}/${c.totalModulos} mód. (${pct}%)</span>
            <span>Entrar →</span>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="area-column" style="--area-color:${area.color};--area-dark:${area.dark};--area-soft:${area.soft};--area-border:${area.border};--area-glow:${area.glow};">
        <div class="area-header">
          <span class="area-pill">${area.emoji} ${area.titulo}</span>
          <h3>${area.nombre}</h3>
          <p>${area.descripcion}</p>
        </div>
        <div class="career-list">${cards}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = html;
  if (noRes) noRes.hidden = totalShown > 0;

  container.querySelectorAll('.career-card').forEach(btn => {
    btn.addEventListener('click', () => openCareerModal(btn.dataset.code));
  });
}

function openCareerModal(codigo) {
  const c = CATALOGO.carreras.find(x => x.codigo === codigo);
  if (!c) return;
  const area = CATALOGO.areas.find(a => a.id === c.area);
  const modal = document.getElementById('career-modal');
  const box = document.getElementById('modal-content');
  const pct = Math.round((c.completados / c.totalModulos) * 100);

  const hasApp = Boolean(c.appUrl);
  const baseApp = hasApp ? c.appUrl.replace(/\/$/, '') : '';
  const libreUrl = hasApp ? `${baseApp}/public.html` : c.driveUrl;
  const estUrl = hasApp ? `${baseApp}/login.html` : '';
  const multiUrl = hasApp ? `${baseApp}/tercer_grupo.html` : CATALOGO.academia.promptsAppUrl;

  box.innerHTML = `
    <div class="m-head" style="background: linear-gradient(135deg, ${area.dark}, ${area.color});">
      <div class="m-badges">
        <span class="m-badge">${area.emoji} ${area.titulo}: ${area.nombre}</span>
        <span class="m-badge">CARRERA ${c.numero} · [${c.codigo}]</span>
        <span class="m-badge">${statusText(c)}</span>
      </div>
      <h2 id="modal-title">${c.emoji} ${c.nombre}</h2>
    </div>
    <div class="m-body">
      <div class="m-access-title">Elige cómo ingresar a esta carrera</div>
      <div class="m-access-grid">
        <a class="access-btn acc-libre" href="${libreUrl}" target="_blank" rel="noopener noreferrer">
          <span class="acc-ico">📖</span>
          <strong>Acceso Libre</strong>
          <small>${hasApp ? 'Libros PDF, temas sueltos y descargas gratis en la app.' : 'Abre los libros y carpetas gratis directo en Google Drive.'}</small>
          <span class="acc-tag">${hasApp ? 'Abrir App →' : 'Abrir Drive →'}</span>
        </a>
        ${hasApp ? `
        <a class="access-btn acc-est" href="${estUrl}" target="_blank" rel="noopener noreferrer">
          <span class="acc-ico">🎓</span>
          <strong>Solo Estudiantes</strong>
          <small>Aulas virtuales (Admin / Profesor / Estudiante) conectadas a Neon.</small>
          <span class="acc-tag">Iniciar sesión →</span>
        </a>` : `
        <button type="button" class="access-btn acc-est" id="btn-est-pending">
          <span class="acc-ico">🎓</span>
          <strong>Solo Estudiantes</strong>
          <small>Aulas virtuales en Netlify + Neon (lista al enlazar esta carrera).</small>
          <span class="acc-tag">En preparación</span>
        </button>`}
        <a class="access-btn acc-multi" href="${multiUrl}" target="_blank" rel="noopener noreferrer">
          <span class="acc-ico">🎬</span>
          <strong>Explicación Multimedia</strong>
          <small>${hasApp ? 'Audios, videos, presentaciones y guía de estudio.' : 'Abre Prompts NotebookLM v8.2 para generar clases de esta carrera.'}</small>
          <span class="acc-tag">${hasApp ? 'Abrir Multimedia →' : 'Abrir Prompts →'}</span>
        </a>
      </div>

      <div class="m-info-grid">
        <div class="m-box">
          <h4>¿Qué aprenderás?</h4>
          <p>${c.enfoque}</p>
        </div>
        <div class="m-box">
          <h4>Salida laboral / ingresos rápidos</h4>
          <p>${c.salida}</p>
        </div>
      </div>

      <div>
        <div class="m-access-title" style="margin-bottom:0.55rem;">Ruta de 4 semestres (${c.completados}/${c.totalModulos} mód. v22 · ${pct}%)</div>
        <div class="m-sems">
          ${c.semestres.map((s, i) => `<div class="m-sem-chip"><strong>S${i+1}:</strong> ${s}</div>`).join('')}
        </div>
      </div>

      <div class="m-note"><strong>Nota responsable:</strong> ${c.nota}</div>

      <div class="m-drive-row">
        <span style="font-size:0.8rem;color:#94a3b8;">Código único: <strong style="color:#ffe875;font-family:monospace;">${c.codigo}-S[1..4]-M[1..5]-T[0..4]</strong></span>
        <a href="${c.driveUrl}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding:0.55rem 1rem;font-size:0.84rem;">
          📁 Carpeta Oficial en Drive ↗
        </a>
      </div>
    </div>
  `;

  const estPending = document.getElementById('btn-est-pending');
  if (estPending) {
    estPending.addEventListener('click', () => {
      showToast(`La app Netlify + Neon de [${c.codigo}] se conectará pronto en data/catalogo.json.`);
    });
  }

  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCareerModal() {
  const modal = document.getElementById('career-modal');
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function setupVocacional() {
  const btns = document.querySelectorAll('.voc-btn');
  const res = document.getElementById('voc-result');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const aid = btn.dataset.area;
      const area = CATALOGO.areas.find(a => a.id === aid);
      const nombres = CATALOGO.carreras.filter(c => c.area === aid).map(c => `<strong>${c.codigo}</strong>`).join(', ');
      res.innerHTML = `
        <p>${area.emoji} ¡Te recomendamos el <strong>${area.titulo} — ${area.nombre}</strong>! Carreras ideales: ${nombres}.</p>
        <button type="button" class="btn-primary" id="voc-go" style="padding:0.55rem 1.05rem;font-size:0.85rem;">Ver en 4 Áreas →</button>
      `;
      res.hidden = false;
      document.getElementById('voc-go').addEventListener('click', () => switchTab('carreras'));
    });
  });
}

async function init() {
  try {
    const resp = await fetch('data/catalogo.json');
    CATALOGO = await resp.json();

    const totalComp = CATALOGO.carreras.reduce((acc, c) => acc + (c.completados || 0), 0);
    const elAvance = document.getElementById('stat-avance');
    if (elAvance) elAvance.textContent = totalComp;

    renderColorsStrip(CATALOGO.coloresModulo);
    renderAreas4Col();
    renderRecursos(CATALOGO.recursos);
    setupVocacional();
  } catch (err) {
    console.error('Error cargando catalogo.json:', err);
    showToast('No se pudo cargar el catálogo oficial.');
  }

  // Tabs navigation
  document.querySelectorAll('[data-tab]').forEach(b => {
    b.addEventListener('click', () => switchTab(b.dataset.tab));
  });
  document.querySelectorAll('[data-tab-link]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(el.dataset.tabLink);
    });
  });

  // Search & filter
  const search = document.getElementById('career-search');
  if (search) {
    search.addEventListener('input', () => {
      currentSearch = search.value.trim();
      renderAreas4Col();
    });
  }
  document.querySelectorAll('.chip').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
      ch.classList.add('active');
      currentFilter = ch.dataset.filter;
      renderAreas4Col();
    });
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeCareerModal);
  document.getElementById('career-modal').addEventListener('click', (e) => {
    if (e.target.id === 'career-modal') closeCareerModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCareerModal();
  });

  // Restore hash tab
  const h = location.hash.replace('#', '');
  if (['inicio', 'carreras', 'recursos'].includes(h)) switchTab(h);

  // Register SW with automatic update banner
  if ('serviceWorker' in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    function showUpdateBanner(worker) {
      if (document.getElementById('educonnect-update-banner')) return;
      const bar = document.createElement('div');
      bar.id = 'educonnect-update-banner';
      bar.setAttribute('role', 'status');
      bar.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10000;width:min(94vw,520px);background:#0f172a;color:#f8fafc;border:1px solid rgba(251,191,36,.65);border-radius:14px;padding:12px 14px;box-shadow:0 16px 36px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-family:Inter,system-ui,sans-serif;font-size:13px;';
      bar.innerHTML = '<div style="display:flex;align-items:center;gap:8px;flex:1;min-width:190px"><span style="font-size:18px">🔄</span><span><strong>Nueva versión disponible.</strong> Actualiza para que todo funcione correctamente.</span></div><div style="display:flex;gap:6px;flex-shrink:0"><button id="edu-btn-later" type="button" style="background:transparent;color:#cbd5e1;border:1px solid rgba(148,163,184,.4);border-radius:9px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer">Luego</button><button id="edu-btn-update" type="button" style="background:#f59e0b;color:#0f172a;border:none;border-radius:9px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer">Actualizar ahora</button></div>';
      document.body.appendChild(bar);
      bar.querySelector('#edu-btn-later').addEventListener('click', () => bar.remove());
      bar.querySelector('#edu-btn-update').addEventListener('click', (ev) => {
        ev.currentTarget.disabled = true;
        ev.currentTarget.textContent = 'Actualizando...';
        if (worker) {
          worker.postMessage({ type: 'SKIP_WAITING' });
          setTimeout(() => { if (!refreshing) window.location.reload(); }, 1800);
        } else {
          window.location.reload();
        }
      });
    }

    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showUpdateBanner(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner(nw);
          }
        });
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    }).catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
