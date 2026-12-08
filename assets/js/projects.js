// Projects page: demo play/pause and screenshot lightbox.
(function () {
  const stage = document.getElementById('demo-stage');
  const toggle = document.getElementById('demo-toggle');
  if (stage && toggle) {
    toggle.addEventListener('click', () => {
      const paused = stage.classList.toggle('paused');
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.innerHTML = paused ? '▶<span class="lbl"> play</span>' : '❚❚<span class="lbl"> pause</span>';
      toggle.setAttribute('aria-label', paused ? 'Play demo' : 'Pause demo');
    });
  }

  const box = document.getElementById('lightbox');
  if (box && typeof box.showModal === 'function') {
    const img = box.querySelector('img');
    document.querySelectorAll('.shots button[data-full]').forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.full;
        img.alt = btn.querySelector('img').alt;
        box.showModal();
      });
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  } else {
    // Old browsers: open the full image directly.
    document.querySelectorAll('.shots button[data-full]').forEach((btn) => {
      btn.addEventListener('click', () => { window.open(btn.dataset.full, '_blank', 'noopener'); });
    });
  }
})();
