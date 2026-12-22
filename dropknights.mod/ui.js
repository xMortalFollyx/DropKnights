// The medieval pixel interface: one stylesheet over the game's own. It changes colours, borders and lettering only.
export function medievalUI(api) {
  document.getElementById('dropknights-ui')?.remove();
  const link = document.createElement('link');
  link.id = 'dropknights-ui';
  link.rel = 'stylesheet';
  link.href = api.url + 'ui/ui.css';
  document.head.append(link);
}
