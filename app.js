/* Future Pharma — app logic, kept the same as the original site. */

/* ---------------- phone menu (new) ---------------- */
(function () {
  var btn = document.getElementById('menuBtn');
  var scrim = document.getElementById('navScrim');
  var nav = document.getElementById('nav');

  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    scrim.hidden = !open;
  }

  btn.addEventListener('click', function () {
    setOpen(!document.body.classList.contains('menu-open'));
  });
  scrim.addEventListener('click', function () { setOpen(false); });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
})();

/* ---------------- home search: filter the medicines and scroll to them ---------------- */
(function () {
  var input = document.getElementById('homeSearch');
  var btn = document.getElementById('homeSearchBtn');
  if (!input || !btn) return;

  function run() {
    document.getElementById('medicineSearch').value = input.value;
    searchMedicines();
    document.getElementById('medicines').scrollIntoView({ behavior: 'smooth' });
  }

  btn.addEventListener('click', run);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  });
})();

/* ---------------- nav highlight while scrolling ---------------- */
(function () {
  var links = [].slice.call(document.querySelectorAll('#nav a'));
  var sections = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  function update() {
    var pos = window.scrollY + 140;
    var current = 0;
    sections.forEach(function (s, i) {
      if (s && s.offsetTop <= pos) current = i;
    });
    links.forEach(function (a, i) {
      a.classList.toggle('active', i === current);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ---------------- cart ---------------- */
let cart = [];

function addToCart(name, price) {
  let existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ name: name, price: price, quantity: 1 });
  }

  displayCart();
}

function increaseQuantity(index) {
  cart[index].quantity++;
  displayCart();
}

function decreaseQuantity(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  } else {
    cart.splice(index, 1);
  }

  displayCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  displayCart();
}

function displayCart() {
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');

  if (cart.length === 0) {
    cartItems.innerHTML = 'Your cart is empty.';
    cartTotal.innerText = '0';
    return;
  }

  let total = 0;
  cartItems.innerHTML = '';

  cart.forEach(function (item, index) {
    let itemTotal = item.price * item.quantity;
    total += itemTotal;

    cartItems.innerHTML +=
      '<div class="cart-item">' +
        '<strong>' + item.name + '</strong>' +
        '₹' + item.price + ' × ' + item.quantity + ' = ₹' + itemTotal +
        '<button type="button" onclick="decreaseQuantity(' + index + ')">➖</button>' +
        '<strong>' + item.quantity + '</strong>' +
        '<button type="button" onclick="increaseQuantity(' + index + ')">➕</button>' +
        '<button type="button" class="rm" onclick="removeFromCart(' + index + ')">❌</button>' +
      '</div>';
  });

  cartTotal.innerText = total;
}

function searchMedicines() {
  const search = document.getElementById('medicineSearch').value.toLowerCase();
  const medicines = document.querySelectorAll('.medicine-card');

  medicines.forEach(function (card) {
    const name = card.querySelector('h3').innerText.toLowerCase();

    if (name.includes(search)) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

function filterMedicine(category) {
  const medicines = document.querySelectorAll('.medicine-card');

  medicines.forEach(function (card) {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });

  document.getElementById('medicineSearch').value = '';
}

function placeOrder() {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  const name = document.getElementById('customer-name').value;
  const phone = document.getElementById('customer-phone').value;
  const address = document.getElementById('customer-address').value;

  if (name === '' || phone === '' || address === '') {
    alert('Please fill all the details.');
    return;
  }

  let orderDetails = 'Future Pharma Order%0A%0A';

  orderDetails += 'Customer: ' + encodeURIComponent(name) + '%0A';
  orderDetails += 'Phone: ' + encodeURIComponent(phone) + '%0A';
  orderDetails += 'Address: ' + encodeURIComponent(address) + '%0A%0A';
  orderDetails += 'Medicines:%0A';

  let total = 0;

  cart.forEach(function (item) {
    let itemTotal = item.price * item.quantity;
    total += itemTotal;

    orderDetails +=
      encodeURIComponent(item.name) + ' x ' + item.quantity + ' = ₹' + itemTotal + '%0A';
  });

  orderDetails += '%0ATotal: ₹' + total;

  alert('Order details prepared!');

  // Same placeholder number as the original site: this is not a real pharmacy.
  const pharmacyNumber = '911234567890';

  const whatsappURL = 'https://wa.me/' + pharmacyNumber + '?text=' + orderDetails;

  window.open(whatsappURL, '_blank');
}

/* ---------------- research notebook ---------------- */
(function () {
  const storageKey = 'futurePharmaResearchDemo';

  function getPapers() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (error) {
      return [];
    }
  }

  function escapeText(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function displayPapers(papers) {
    const results = document.getElementById('researchResults');
    if (!results) return;

    if (papers.length === 0) {
      results.innerHTML = '<p>No matching papers found.</p>';
      return;
    }

    results.innerHTML = papers.map(function (paper) {
      return '' +
        '<div class="fp-paper">' +
          '<h4>' + escapeText(paper.title) + '</h4>' +
          '<p><strong>Author:</strong> ' + escapeText(paper.author) + '</p>' +
          '<p><strong>Subject:</strong> ' + escapeText(paper.subject) + '</p>' +
          '<p><strong>Drug:</strong> ' + escapeText(paper.drug || 'Not specified') + '</p>' +
          '<p>' + escapeText(paper.abstract) + '</p>' +
          '<p><strong>Status:</strong> Pending review</p>' +
          (paper.link
            ? '<a href="' + escapeText(paper.link) + '" target="_blank" rel="noopener noreferrer">View paper link</a>'
            : '') +
        '</div>';
    }).join('');
  }

  window.searchResearch = function () {
    const query = document.getElementById('researchSearch').value.toLowerCase();

    const filtered = getPapers().filter(function (paper) {
      return [paper.title, paper.author, paper.subject, paper.drug, paper.abstract]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });

    displayPapers(filtered);
    document.getElementById('research-library').scrollIntoView({ behavior: 'smooth' });
  };

  document.getElementById('researchSearchBtn').addEventListener('click', window.searchResearch);
  document.getElementById('researchSearch').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') window.searchResearch();
  });

  document.getElementById('researchForm').addEventListener('submit', function (event) {
    event.preventDefault();

    const paper = {
      title: document.getElementById('paperTitle').value.trim(),
      author: document.getElementById('paperAuthor').value.trim(),
      college: document.getElementById('paperCollege').value.trim(),
      subject: document.getElementById('paperSubject').value,
      drug: document.getElementById('paperDrug').value.trim(),
      abstract: document.getElementById('paperAbstract').value.trim(),
      link: document.getElementById('paperLink').value.trim(),
      status: 'Pending review'
    };

    if (paper.link) {
      try {
        const url = new URL(paper.link);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Invalid link');
      } catch (error) {
        document.getElementById('researchMessage').textContent = 'Please enter a valid web link.';
        return;
      }
    }

    const papers = getPapers();
    papers.push(paper);

    try {
      localStorage.setItem(storageKey, JSON.stringify(papers));
    } catch (error) {
      document.getElementById('researchMessage').textContent =
        'Could not save this submission in your browser.';
      return;
    }

    document.getElementById('researchMessage').textContent =
      'Your demo submission has been saved in this browser and is marked Pending Review.';

    this.reset();
    displayPapers(getPapers());
  });

  displayPapers(getPapers());
})();

/* ---------------- Buddy ---------------- */
function toggleBuddy() {
  const chat = document.getElementById('buddy-chat');
  if (!chat) return;
  chat.classList.toggle('open');
}

document.getElementById('buddyOpen').addEventListener('click', function (e) {
  e.preventDefault();
  const chat = document.getElementById('buddy-chat');
  chat.classList.add('open');
  document.getElementById('buddy-input').focus();
});

document.getElementById('buddyClose').addEventListener('click', function () {
  document.getElementById('buddy-chat').classList.remove('open');
});

/* optional own key: saved only in this browser */
const BUDDY_KEY_STORE = 'futurePharmaBuddyKey';

function getBuddyKey() {
  try {
    return localStorage.getItem(BUDDY_KEY_STORE) || '';
  } catch (e) {
    return '';
  }
}

(function () {
  const panel = document.getElementById('buddy-key-panel');
  const input = document.getElementById('buddyKeyInput');
  const msg = document.getElementById('buddyKeyMsg');

  document.getElementById('buddyKeyBtn').addEventListener('click', function () {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      input.value = getBuddyKey();
      msg.textContent = '';
    }
  });

  document.getElementById('buddyKeySave').addEventListener('click', function () {
    const key = input.value.trim();
    if (!key) {
      msg.textContent = 'Paste a key first.';
      return;
    }
    try {
      localStorage.setItem(BUDDY_KEY_STORE, key);
      msg.textContent = 'Saved on this device.';
    } catch (e) {
      msg.textContent = 'Could not save the key in this browser.';
    }
  });

  document.getElementById('buddyKeyClear').addEventListener('click', function () {
    try {
      localStorage.removeItem(BUDDY_KEY_STORE);
      input.value = '';
      msg.textContent = 'Key removed.';
    } catch (e) {}
  });
})();

async function askGemini(question, key) {
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/';

  async function callModel(model) {
    const response = await fetch(endpoint + model + ':generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'You are Buddy, a friendly study companion for pharmacy students. Answer in plain language, keep it short, and when a medicine, dose or symptom is involved add one short line that this general information is not medical advice.'
          }]
        },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 500 }
      })
    });

    const data = await response.json().catch(function () { return null; });

    if (!response.ok) {
      const err = new Error((data && data.error && data.error.message) || 'Request failed');
      err.status = response.status;
      throw err;
    }

    return (data && data.candidates && data.candidates[0] && data.candidates[0].content &&
      data.candidates[0].content.parts || []).map(function (p) { return p.text || ''; }).join('').trim();
  }

  /* model names change over time, so try a few and then ask Google what exists */
  const preferred = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-3.8-flash'];
  const retryable = [404, 429, 500, 502, 503, 504];
  let lastError = null;

  for (const model of preferred) {
    try {
      const text = await callModel(model);
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (retryable.indexOf(err.status) !== -1) continue;
      throw err;
    }
  }

  const listResponse = await fetch(endpoint + '?key=' + encodeURIComponent(key));
  const list = await listResponse.json().catch(function () { return null; });
  const models = ((list && list.models) || [])
    .filter(function (m) {
      const name = String(m.name || '');
      return (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1 &&
        name.indexOf('gemini') !== -1 && name.indexOf('flash') !== -1 &&
        name.indexOf('image') === -1 && name.indexOf('tts') === -1;
    })
    .map(function (m) { return String(m.name).replace('models/', ''); });

  for (const model of models.slice(0, 4)) {
    try {
      const text = await callModel(model);
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (retryable.indexOf(err.status) !== -1) continue;
      throw err;
    }
  }

  throw lastError || new Error('No model answered');
}

async function sendBuddyMessage() {
  const input = document.getElementById('buddy-input');
  const messages = document.getElementById('buddy-messages');
  const question = input.value.trim();

  if (!question) return;

  const userMessage = document.createElement('div');
  userMessage.className = 'buddy-message';
  userMessage.textContent = 'You: ' + question;
  messages.appendChild(userMessage);

  input.value = '';

  const loadingMessage = document.createElement('div');
  loadingMessage.className = 'buddy-message';
  loadingMessage.textContent = 'Buddy: Thinking...';
  messages.appendChild(loadingMessage);

  messages.scrollTop = messages.scrollHeight;
  input.disabled = true;

  try {
    const ownKey = getBuddyKey();
    let reply;

    if (ownKey) {
      reply = await askGemini(question, ownKey);
    } else {
      const response = await fetch('https://future-pharma-buddy-backend.onrender.com/api/buddy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Request failed');

      reply = data.reply;
    }

    loadingMessage.textContent = 'Buddy: ' + plainBuddyText(reply);
  } catch (error) {
    const usedOwnKey = !!getBuddyKey();
    if (usedOwnKey && (error.status === 400 || error.status === 401 || error.status === 403)) {
      loadingMessage.textContent =
        'Buddy: Google rejected that API key. Open the gear in this chat and paste a current key from aistudio.google.com/apikey.';
    } else if (usedOwnKey) {
      loadingMessage.textContent =
        'Buddy: could not reach Google just now. Check your internet connection and try again.';
    } else {
      loadingMessage.textContent =
        'Buddy: I couldn\'t connect right now. Please check that the backend is running.';
    }
    console.error('Buddy connection error:', error);
  } finally {
    input.disabled = false;
    input.focus();
    messages.scrollTop = messages.scrollHeight;
  }
}

document.getElementById('buddy-input').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendBuddyMessage();
  }
});

/* strip the markdown that AI replies often contain, so he sees plain text */
function plainBuddyText(text) {
  return String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ---------------- service worker (new: makes it installable) ---------------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function (err) {
      console.warn('Service worker not registered:', err);
    });
  });
}
