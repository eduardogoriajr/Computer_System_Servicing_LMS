const DB_KEY = 'learn2buildit_db';

function saveBuildComplete() {
  try {
    const db = JSON.parse(localStorage.getItem(DB_KEY) || '{}');
    if (db.currentUser && db.users && db.users[db.currentUser]) {
      db.users[db.currentUser].progress = db.users[db.currentUser].progress || {};
      db.users[db.currentUser].progress.quiz4Done = true;
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
  } catch {
    // Ignore storage errors
  }
}

(function checkAuth() {
  try {
    const db = JSON.parse(localStorage.getItem(DB_KEY) || '{}');
    if (!db.currentUser || !db.users || !db.users[db.currentUser]) {
      window.location.replace('index.html');
    }
  } catch {
    window.location.replace('index.html');
  }
})();

const parts = document.querySelectorAll('.part');
const slots = document.querySelectorAll('.slot, .slot2, .slot3');
const feedbackEl = document.getElementById('builder-feedback');
const counterEl = document.getElementById('build-counter');
const completeBanner = document.getElementById('build-complete-banner');
const resetBtn = document.getElementById('reset-build-btn');

let selectedPartId = null;
let installedCount = 0;
const totalParts = parts.length;

function setFeedback(message, type = '') {
  if (!feedbackEl) return;
  feedbackEl.textContent = message;
  feedbackEl.className = `builder-feedback ${type}`.trim();
}

function updateCounter() {
  if (counterEl) {
    counterEl.textContent = `${installedCount} / ${totalParts} Components Installed`;
  }
  if (installedCount === totalParts) {
    saveBuildComplete();
    if (completeBanner) completeBanner.classList.remove('hidden');
    setFeedback('Great job! All components installed correctly.', 'success');
  }
}

function clearSelectedPart() {
  selectedPartId = null;
  parts.forEach(p => p.classList.remove('selected'));
}

function placePartInSlot(partId, slot) {
  if (!partId || slot.dataset.filled === 'true') return;
  const part = document.getElementById(partId);
  if (!part) return;

  if (slot.dataset.accept === partId || slot.id.includes(partId)) {
    const clone = part.querySelector('img').cloneNode();
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.objectFit = 'contain';
    slot.innerHTML = '';
    slot.appendChild(clone);
    slot.dataset.filled = 'true';
    slot.style.backgroundColor = 'transparent';
    slot.style.borderColor = '#16a34a';
    if (partId === 'cpu') {
      slot.style.zIndex = '1';
      const coolerSlot = document.getElementById('cooler-slot');
      if (coolerSlot) coolerSlot.style.zIndex = '3';
    }
    part.style.display = 'none';
    installedCount++;
    clearSelectedPart();
    setFeedback(`Installed ${part.querySelector('span').textContent} into its slot!`, 'success');
    updateCounter();
  } else {
    slot.style.backgroundColor = 'rgba(254, 226, 226, 0.75)';
    setTimeout(() => {
      if (slot.dataset.filled !== 'true') {
        slot.style.backgroundColor = 'rgba(255, 255, 255, 0.55)';
      }
    }, 350);
    setFeedback('Wrong slot! Try matching the component to its correct motherboard socket.', 'error');
  }
}

parts.forEach(part => {
  part.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', part.id);
    selectedPartId = part.id;
  });

  part.addEventListener('click', () => {
    const alreadySelected = selectedPartId === part.id;
    clearSelectedPart();
    if (!alreadySelected) {
      selectedPartId = part.id;
      part.classList.add('selected');
      setFeedback(`Selected ${part.querySelector('span').textContent}. Now click the matching slot on the motherboard.`);
    } else {
      setFeedback('Selection cleared. Drag or click a component.');
    }
  });

  part.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      part.click();
    }
  });
});

slots.forEach(slot => {
  slot.addEventListener('dragover', e => {
    e.preventDefault();
    if (slot.dataset.filled !== 'true') {
      slot.style.backgroundColor = '#b2f2bb';
    }
  });

  slot.addEventListener('dragleave', () => {
    if (slot.dataset.filled !== 'true') {
      slot.style.backgroundColor = 'rgba(255, 255, 255, 0.55)';
    }
  });

  slot.addEventListener('drop', e => {
    e.preventDefault();
    const partId = e.dataTransfer.getData('text/plain');
    placePartInSlot(partId, slot);
  });

  slot.addEventListener('click', () => {
    if (selectedPartId) {
      placePartInSlot(selectedPartId, slot);
    } else if (slot.dataset.filled !== 'true') {
      setFeedback('Click or drag a component from the right panel first.');
    }
  });

  slot.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      slot.click();
    }
  });
});

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    installedCount = 0;
    clearSelectedPart();
    slots.forEach(slot => {
      slot.innerHTML = '';
      slot.dataset.filled = 'false';
      slot.style.backgroundColor = 'rgba(255, 255, 255, 0.55)';
      slot.style.borderColor = '#008fc9';
      slot.style.zIndex = slot.id === 'cooler-slot' ? '1' : '2';
    });
    parts.forEach(part => {
      part.style.display = '';
    });
    if (completeBanner) completeBanner.classList.add('hidden');
    if (counterEl) counterEl.textContent = `0 / ${totalParts} Components Installed`;
    setFeedback('Build reset. Select or drag a component to begin assembling.');
  });
}
