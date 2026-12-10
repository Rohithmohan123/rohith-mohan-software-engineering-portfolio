const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const color = { pass: '#15803d', warn: '#b45309', fail: '#b91c1c' };

export function toMarkdown(r) {
  const rows = r.checks.map((c) => `| ${c.status.toUpperCase()} | ${c.area} | ${c.message} | ${c.fix || '—'} |`).join('\n');
  return `# SEO audit: ${r.url}\n\n**Score ${r.score}/100 (grade ${r.grade})** · audited ${r.date}\n\n| Status | Area | Finding | Fix |\n|---|---|---|---|\n${rows}\n`;
}

export function toHtml(r) {
  const fails = r.checks.filter((c) => c.status !== 'pass').sort((a, b) => b.weight - a.weight);
  const rows = r.checks.map((c) => `<tr><td><b style="color:${color[c.status]}">${c.status.toUpperCase()}</b></td><td>${esc(c.area)}</td><td>${esc(c.message)}${c.uaeNote ? `<br><small>🇦🇪 ${esc(c.uaeNote)}</small>` : ''}</td><td>${esc(c.fix || '—')}</td></tr>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SEO audit – ${esc(r.url)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:1000px;margin:2rem auto;padding:0 1rem;color:#111}h1{margin:0}.score{font-size:3rem;font-weight:700}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:.5rem;text-align:left;vertical-align:top}th{background:#f4f4f5}small{color:#555}</style></head><body>
<h1>SEO audit</h1><p>${esc(r.url)} · ${esc(r.date)}</p><p class="score">${r.score}/100 <small>grade ${r.grade}</small></p>
<h2>Fix first (by impact)</h2><ol>${fails.slice(0, 5).map((c) => `<li><b>${esc(c.id)}</b> (${c.weight} pts): ${esc(c.fix)}</li>`).join('') || '<li>Nothing outstanding.</li>'}</ol>
<h2>All checks</h2><table><tr><th>Status</th><th>Area</th><th>Finding</th><th>Fix</th></tr>${rows}</table></body></html>`;
}
