const toggles = [
  {btnId: 'navToggle', navId: 'nav'},
  {btnId: 'navToggle2', navId: 'nav2'},
  {btnId: 'navToggle3', navId: 'nav3'},
  {btnId: 'navToggle4', navId: 'nav4'}
];

for (const t of toggles) {
  const btn = document.getElementById(t.btnId);
  const nav = document.getElementById(t.navId);
  if (!btn || !nav) continue;
  btn.addEventListener('click', () => {
    nav.style.display = nav.style.display === 'flex' ? '' : 'flex';
    nav.style.flexDirection = 'column';
  });
}

/* set year in footers */
const years = ['year','year2','year3','year4'];
years.forEach(id => {
  const el = document.getElementById(id);
  if (el) el.textContent = new Date().getFullYear();
});

/* Close mobile nav when clicking a link */
document.querySelectorAll('.nav a').forEach(a => {
  a.addEventListener('click', () => {
    document.querySelectorAll('.nav').forEach(n => {
      if (window.innerWidth <= 900) n.style.display = '';
    });
  });
});

/* Accessibility: close mobile nav on ESC */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.nav').forEach(n => n.style.display = '');
  }
});

/* --- Ebook chapter navigation and simple task tracking --- */
(function() {
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  if (!chapters.length) return;

  const navLinks = document.querySelectorAll('.chap-nav a');
  const progressBar = document.querySelector('#ebookProgress .progress-bar');
  const prevBtn = document.getElementById('prevChapter');
  const nextBtn = document.getElementById('nextChapter');

  let current = 0;
  const total = chapters.length;

  function showChapter(index, pushHash = true) {
    index = Math.max(0, Math.min(total - 1, index));
    current = index;
    chapters.forEach((c, i) => {
      c.hidden = i !== index;
    });
    navLinks.forEach(link => link.classList.toggle('active', Number(link.dataset.chapter) === (index + 1)));
    const pct = Math.round(((index + 1) / total) * 100);
    if (progressBar) progressBar.style.width = pct + '%';
    if (pushHash) {
      history.replaceState(null, '', '#chapter-' + (index + 1));
    }
  }

  // nav link clicks
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(link.dataset.chapter) - 1;
      showChapter(idx);
      if (window.innerWidth <= 900) {
        document.querySelectorAll('.nav').forEach(n => n.style.display = '');
      }
    });
  });

  // prev / next controls
  if (prevBtn) prevBtn.addEventListener('click', () => showChapter(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showChapter(current + 1));

  // mark tasks done (localStorage)
  document.querySelectorAll('button[data-action="mark-done"]').forEach(btn => {
    const chap = btn.dataset.chapter;
    const key = 'ebook:done:' + chap;
    const setDone = (v) => {
      if (v) {
        btn.textContent = '已完成';
        btn.classList.add('primary');
        localStorage.setItem(key, '1');
      } else {
        btn.textContent = '标记为完成';
        btn.classList.remove('primary');
        localStorage.removeItem(key);
      }
    };
    // init state
    setDone(!!localStorage.getItem(key));
    btn.addEventListener('click', () => setDone(!localStorage.getItem(key)));
  });

  // restore from hash or default to first
  const hash = location.hash.match(/#chapter-(\d+)/);
  const startIndex = hash ? Math.max(0, Math.min(total - 1, Number(hash[1]) - 1)) : 0;
  showChapter(startIndex, false);
})();