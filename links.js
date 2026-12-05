// Link cards + private owner panel. Open it at  yoursite.com/#owner  (no button anywhere on the page).
(() => {
  const K = 'sca4s.links', H = 'sca4s.key', $ = id => document.getElementById(id);
  const mine = () => { try { return JSON.parse(localStorage.getItem(K)) || [] } catch { return [] } };
  const card = l => {
    const a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small');
    a.className = 'card'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    b.textContent = `${l.tag || '[+]'} ${l.name}`; s.textContent = l.hint || new URL(l.url).hostname;
    a.append(b, s); return a;
  };
  const draw = () => $('grid').replaceChildren(...[...SCA4S.links, ...mine()].map(card));
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map(b => b.toString(16).padStart(2, '0')).join('');

  const chk = () => { if (location.hash === '#owner') $('own').hidden = false };
  const shut = () => { $('own').hidden = true; if (location.hash === '#owner') history.replaceState(null, '', location.pathname + location.search) };
  addEventListener('hashchange', chk); chk();
  $('x').onclick = shut; addEventListener('keydown', e => e.key === 'Escape' && shut());

  $('pw').placeholder = localStorage.getItem(H) ? 'passphrase' : 'set a passphrase';
  $('lock').onsubmit = async e => {
    e.preventDefault(); const p = $('pw').value; if (!p) return;
    const x = await sha(p), h = localStorage.getItem(H);
    if (!h) localStorage.setItem(H, x); else if (x !== h) { $('msg').textContent = 'access denied.'; return }
    $('pw').value = ''; $('lock').hidden = true; $('add').hidden = false;
    $('msg').textContent = 'unlocked. new links stay in this browser; copy json and paste it into data.js to publish.';
  };
  $('add').onsubmit = e => {
    e.preventDefault();
    const url = $('u').value.trim(); if (!/^https?:\/\//i.test(url)) return;
    localStorage.setItem(K, JSON.stringify([...mine(), { name: $('n').value.trim(), url, tag: '[+]' }]));
    e.target.reset(); draw();
  };
  $('exp').onclick = () => navigator.clipboard.writeText(JSON.stringify(mine(), null, 2));
  draw();
})();
