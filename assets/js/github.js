// Live GitHub profile + public repositories, straight from the public GitHub REST API.
// No token needed. Unauthenticated limit is 60 requests/hour per visitor IP,
// so responses are cached in sessionStorage for a few minutes.
(function () {
  const USER = 'lricardoevsouza';
  const CACHE_KEY = 'gh-cache-' + USER;
  const CACHE_TTL_MS = 10 * 60 * 1000;
  const HIDE_FORKS = true;

  const LANG_COLORS = {
    Java: '#b07219', JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
    HTML: '#e34c26', CSS: '#563d7c', SCSS: '#c6538c', Shell: '#89e051', Kotlin: '#A97BFF',
    Go: '#00ADD8', 'C#': '#178600', 'C++': '#f34b7d', C: '#555555', PLSQL: '#dad8d8',
    Dockerfile: '#384d54', Vue: '#41b883', PHP: '#4F5D95', Ruby: '#701516', Dart: '#00B4AB'
  };

  const $profile = document.getElementById('gh-profile');
  const $repos = document.getElementById('gh-repos');
  const $search = document.getElementById('gh-search');
  const $updated = document.getElementById('gh-updated');
  let allRepos = [];

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function readCache() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return Date.now() - data.t < CACHE_TTL_MS ? data : null;
    } catch { return null; }
  }
  function writeCache(user, repos) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), user, repos })); } catch {}
  }

  async function getJSON(url) {
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) {
      const err = new Error('GitHub API ' + res.status);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  function renderProfile(u) {
    $profile.innerHTML = `
      <img src="${esc(u.avatar_url)}&s=208" alt="GitHub avatar of ${esc(u.name || u.login)}" width="104" height="104" loading="lazy">
      <div class="info">
        <h2>${esc(u.name || u.login)}</h2>
        <a class="login" href="${esc(u.html_url)}" target="_blank" rel="noopener">@${esc(u.login)}</a>
        ${u.bio ? `<p style="color:var(--muted);margin:0">${esc(u.bio)}</p>` : ''}
        <div class="gh-counts">
          <span><b>${u.public_repos}</b> public repos</span>
          <span><b>${u.followers}</b> followers</span>
          <span><b>${u.following}</b> following</span>
        </div>
      </div>
      <a class="btn btn-ghost" href="${esc(u.html_url)}" target="_blank" rel="noopener">View on GitHub ↗</a>`;
  }

  function renderRepos(list) {
    if (!list.length) {
      $repos.innerHTML = `<div class="notice" style="grid-column:1/-1">No repositories match.</div>`;
      return;
    }
    $repos.innerHTML = list.map((r) => `
      <article class="card repo-card">
        <h3><a href="${esc(r.html_url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
        <p>${r.description ? esc(r.description) : '<em style="color:var(--subtle)">No description provided.</em>'}</p>
        <div class="repo-foot">
          ${r.language ? `<span><i class="lang-dot" style="background:${LANG_COLORS[r.language] || '#6b7a90'}"></i>${esc(r.language)}</span>` : ''}
          ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ''}
          <span>updated ${new Date(r.pushed_at || r.updated_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
        </div>
      </article>`).join('');
  }

  function renderError(err) {
    const rateLimited = err && (err.status === 403 || err.status === 429);
    const msg = rateLimited
      ? 'GitHub API rate limit reached for your network. Please try again in a few minutes.'
      : 'Could not load repositories from GitHub right now.';
    $repos.innerHTML = `<div class="notice" style="grid-column:1/-1">${msg}<br><br>
      <a class="btn btn-ghost btn-sm" href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noopener">Open repositories on GitHub ↗</a></div>`;
    $profile.innerHTML = `<div class="notice" style="flex:1">Profile: <a href="https://github.com/${USER}" target="_blank" rel="noopener">github.com/${USER}</a></div>`;
  }

  function applyFilter() {
    const q = ($search.value || '').trim().toLowerCase();
    renderRepos(!q ? allRepos : allRepos.filter((r) =>
      r.name.toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q) ||
      (r.language || '').toLowerCase().includes(q)));
  }

  async function load() {
    let data = readCache();
    if (!data) {
      try {
        const [user, repos] = await Promise.all([
          getJSON(`https://api.github.com/users/${USER}`),
          getJSON(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&type=owner`)
        ]);
        data = { t: Date.now(), user, repos };
        writeCache(user, repos);
      } catch (err) {
        console.warn(err);
        renderError(err);
        return;
      }
    }
    renderProfile(data.user);
    allRepos = data.repos
      .filter((r) => !(HIDE_FORKS && r.fork) && !r.archived && r.name.toLowerCase() !== USER.toLowerCase())
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    applyFilter();
    if ($updated) $updated.textContent = 'synced ' + new Date(data.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  if ($search) $search.addEventListener('input', applyFilter);
  load();
})();
