(() => {
  const byId = id => document.getElementById(id);
  const items = Array.from(byId('records').children);
  const search = byId('find'), kind = byId('kind'), more = byId('expand');
  let expanded = false;
  function render() {
    const term = search.value.trim().toLowerCase();
    const matches = items.filter(row => (!kind.value || kind.value === row.dataset.kind)
      && row.textContent.toLowerCase().includes(term));
    const visible = expanded ? matches : matches.slice(0, 6);
    items.forEach(row => { row.hidden = !visible.includes(row); });
    byId('total').textContent = matches.length ? visible.length + ' of ' + matches.length : 'No matches. Try another title or type.';
    more.hidden = matches.length <= 6;
    more.textContent = expanded ? 'Show fewer' : 'Show all ' + matches.length;
    more.setAttribute('aria-expanded', String(expanded));
  }
  function reset() { expanded = false; render(); }
  search.oninput = kind.onchange = reset;
  more.onclick = () => { expanded = !expanded; render(); };
  byId('tools').hidden = false;
  render();
})();
