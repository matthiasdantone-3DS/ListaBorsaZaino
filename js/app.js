let currentScenario = null;
let currentItems = [];
let authMode = 'login'; // 'login' | 'register'

function $(id) { return document.getElementById(id); }

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  $('view' + name).classList.remove('hidden');
}

function currentUser() { return Auth.currentUser(); }

function renderAccountArea() {
  const area = $('accountArea');
  const u = currentUser();
  if (u) {
    area.innerHTML = `<span class="account-name">${escapeHtml(u)}</span><button class="account-btn" id="btnLogout">Esci</button><button class="account-btn" id="btnAccount">Account</button>`;
    $('btnLogout').onclick = () => { Auth.logout(); renderAccountArea(); showView('Home'); };
    $('btnAccount').onclick = () => showAccountView();
  } else {
    area.innerHTML = `<button class="account-btn" id="btnLogin">Accedi / Registrati</button>`;
    $('btnLogin').onclick = () => openAuthModal('login');
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function renderHome() {
  const cards = $('scenarioCards');
  cards.innerHTML = SCENARIOS.map(s => `
    <div class="card" data-id="${s.id}">
      <span class="icon">${s.icon}</span>
      <div class="title">${escapeHtml(s.title)}</div>
      <div class="desc">${escapeHtml(s.desc)}</div>
    </div>
  `).join('');
  cards.querySelectorAll('.card').forEach(c => {
    c.onclick = () => openScenario(c.dataset.id);
  });
}

function openScenario(id) {
  currentScenario = id;
  currentItems = Storage.loadList(currentUser(), id);
  const sc = SCENARIOS.find(s => s.id === id);
  $('listTitle').textContent = sc.icon + ' ' + sc.title;
  renderList();
  showView('List');
}

function renderList() {
  const ul = $('itemList');
  ul.innerHTML = currentItems.map((it, idx) => `
    <li class="${it.checked ? 'checked' : ''}">
      <input type="checkbox" data-idx="${idx}" ${it.checked ? 'checked' : ''}>
      <span class="item-text">${escapeHtml(it.text)}</span>
      <button class="item-remove" data-idx="${idx}" aria-label="Rimuovi">×</button>
    </li>
  `).join('');

  ul.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.onchange = () => {
      const i = parseInt(cb.dataset.idx, 10);
      currentItems[i].checked = cb.checked;
      persist();
      renderList();
    };
  });
  ul.querySelectorAll('.item-remove').forEach(b => {
    b.onclick = () => {
      const i = parseInt(b.dataset.idx, 10);
      currentItems.splice(i, 1);
      persist();
      renderList();
    };
  });

  updateProgress();
  renderMissing();
}

function updateProgress() {
  const total = currentItems.length;
  const done = currentItems.filter(i => i.checked).length;
  const pct = total ? Math.round(done / total * 100) : 0;
  $('progressFill').style.width = pct + '%';
  $('progressText').textContent = done + ' / ' + total + ' pronti (' + pct + '%)';
}

function renderMissing() {
  const box = $('missingBox');
  const missing = currentItems.filter(i => !i.checked);
  if (missing.length === 0) {
    box.className = 'missing-box empty';
    box.innerHTML = '<h3>✅ Tutto pronto!</h3><p>Nessun oggetto mancante.</p>';
    return;
  }
  box.className = 'missing-box';
  box.innerHTML = '<h3>⚠️ Cosa manca (' + missing.length + ')</h3><ul>' +
    missing.map(m => '<li>' + escapeHtml(m.text) + '</li>').join('') + '</ul>';
}

function persist() {
  if (currentScenario) Storage.saveList(currentUser(), currentScenario, currentItems);
}

function notifyMissing() {
  const missing = currentItems.filter(i => !i.checked);
  if (missing.length === 0) { alert('Tutto pronto! Non manca nulla.'); return; }
  const msg = 'Mancano ' + missing.length + ' oggetti:\n' + missing.map(m => '• ' + m.text).join('\n');
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Lista Borsa e Zaino', { body: msg });
  } else if ('Notification' in window && Notification.permission !== 'denied') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') new Notification('Lista Borsa e Zaino', { body: msg });
      else alert(msg);
    });
  } else {
    alert(msg);
  }
}

// Events
function initApp() {
  renderHome();
  renderAccountArea();

  $('btnBack').onclick = () => { currentScenario = null; showView('Home'); };
  $('btnBackAccount').onclick = () => showView('Home');

  $('btnAddItem').onclick = () => {
    const v = $('newItemInput').value.trim();
    if (!v) return;
    currentItems.push({ id: 'custom_' + Date.now(), text: v, checked: false });
    $('newItemInput').value = '';
    persist();
    renderList();
  };
  $('newItemInput').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnAddItem').click(); });

  $('btnReset').onclick = () => {
    if (!confirm('Azzero tutti gli spunti di questa lista?')) return;
    currentItems.forEach(i => i.checked = false);
    persist();
    renderList();
  };

  // reminder button injected into missing box? Add a global button instead:
  // add notify button to toolbar dynamically
  const notifyBtn = document.createElement('button');
  notifyBtn.className = 'btn btn-secondary';
  notifyBtn.textContent = 'Promemoria';
  notifyBtn.onclick = notifyMissing;
  document.querySelector('.toolbar').appendChild(notifyBtn);

  // modal
  $('authClose').onclick = () => $('modalAuth').classList.add('hidden');
  $('authToggle').onclick = () => {
    authMode = authMode === 'login' ? 'register' : 'login';
    updateModalTitle();
  };
  $('authForm').onsubmit = (e) => {
    e.preventDefault();
    const u = $('authUser').value;
    const p = $('authPass').value;
    const msg = $('authMsg');
    msg.textContent = '';
    try {
      if (authMode === 'register') Auth.register(u, p);
      else Auth.login(u, p);
      $('modalAuth').classList.add('hidden');
      renderAccountArea();
      // reload current list for new user
      if (currentScenario) {
        currentItems = Storage.loadList(currentUser(), currentScenario);
        renderList();
      }
    } catch (err) {
      msg.textContent = err.message;
    }
  };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

function updateModalTitle() {
  if (authMode === 'login') {
    $('modalTitle').textContent = 'Accedi';
    $('authSubmit').textContent = 'Accedi';
    $('authToggle').textContent = 'Non hai un account? Registrati';
  } else {
    $('modalTitle').textContent = 'Registrati';
    $('authSubmit').textContent = 'Registrati';
    $('authToggle').textContent = 'Hai già un account? Accedi';
  }
  $('authMsg').textContent = '';
}

function openAuthModal(mode) {
  authMode = mode;
  updateModalTitle();
  $('authUser').value = '';
  $('authPass').value = '';
  $('modalAuth').classList.remove('hidden');
}

function showAccountView() {
  const u = currentUser();
  const content = $('accountContent');
  if (!u) { showView('Home'); return; }
  const users = Auth.getUsers();
  const me = users.find(x => x.username === u);
  content.innerHTML = `
    <div class="account-card">
      <h3>Il tuo account</h3>
      <p><strong>Nome utente:</strong> ${escapeHtml(u)}</p>
      <p>Le tue liste sono salvate in questo browser, associate al tuo account.</p>
      <p class="muted">Le password sono salvate solo come hash (bcrypt, con salt).</p>
      <button class="btn btn-secondary" id="btnLogout2">Esci</button>
    </div>
  `;
  $('btnLogout2').onclick = () => { Auth.logout(); renderAccountArea(); showView('Home'); };
  showView('Account');
}
