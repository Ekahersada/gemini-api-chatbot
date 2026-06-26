const form     = document.getElementById('chat-form');
const input    = document.getElementById('user-input');
const sendBtn  = document.getElementById('send-btn');
const chatBox  = document.getElementById('chat-box');
const catalogList = document.getElementById('catalog-list');

const conversation = [];

// ── Catalog ────────────────────────────────────────────────
const CATEGORY_STYLE = {
  'Headset':          { bg: '#ede9fe', emoji: '🎧' },
  'Webcam':           { bg: '#e0f2fe', emoji: '📷' },
  'Keyboard & Mouse': { bg: '#d1fae5', emoji: '⌨️' },
  'Mouse':            { bg: '#d1fae5', emoji: '🖱️' },
  'Monitor':          { bg: '#fef9c3', emoji: '🖥️' },
  'Aksesoris Laptop': { bg: '#fee2e2', emoji: '💻' },
};

function makeCategoryImage(kategori) {
  const style = CATEGORY_STYLE[kategori] || { bg: '#f1f5f9', emoji: '📦' };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60">
    <rect width="60" height="60" rx="10" fill="${style.bg}"/>
    <text x="50%" y="54%" dominant-baseline="central" text-anchor="middle" font-size="28">${style.emoji}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function formatRupiah(angka) {
  return 'Rp' + angka.toLocaleString('id-ID');
}

async function loadCatalog() {
  try {
    const res = await fetch('/api/catalog');
    const products = await res.json();

    catalogList.innerHTML = '';
    products.forEach(p => {
      const card = document.createElement('div');
      card.classList.add('catalog-card');
      if (!p.stok) card.classList.add('habis');

      card.innerHTML = `
        <img src="${makeCategoryImage(p.kategori)}" alt="${p.nama}" />
        ${!p.stok ? '<span class="card-badge">Habis</span>' : ''}
        <div class="card-name">${p.nama}</div>
        <div class="card-price">${formatRupiah(p.harga)}</div>
      `;

      if (p.stok) {
        card.addEventListener('click', () => {
          input.value = `Ceritakan tentang produk ${p.nama}`;
          input.focus();
        });
      }

      catalogList.appendChild(card);
    });
  } catch {
    catalogList.innerHTML = '<span class="catalog-loading">Gagal memuat katalog.</span>';
  }
}

// ── Chat ───────────────────────────────────────────────────
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  conversation.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';
  input.disabled = true;
  sendBtn.disabled = true;

  const thinkingEl = appendMessage('bot', 'Sedang berpikir...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: [...conversation] }),
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const data = await response.json();
    const reply = data.result || 'Maaf, tidak ada respons yang diterima.';

    conversation.push({ role: 'model', text: reply });
    thinkingEl.textContent = reply;
  } catch {
    thinkingEl.textContent = 'Gagal mendapatkan respons dari server.';
    conversation.pop();
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const row = document.createElement('div');
  row.classList.add('message-row', sender);

  const avatar = document.createElement('div');
  avatar.classList.add('avatar', sender);
  avatar.textContent = sender === 'bot' ? '🤖' : '🧑';

  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;

  row.append(avatar, msg);
  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// ── Init ───────────────────────────────────────────────────
loadCatalog();
