"""Regenerate diagrams.html from the Mermaid blocks in the Markdown files.

Run:  python build_diagrams.py
Needs mermaid.min.js beside it (already vendored); no internet required.
"""
import re, html, io, os
BASE = r"D:/TOB/Projects/One-Healthcare/System-Docs"
FILES = [
    ("01-system-flow.md", "System Flow"),
    ("02-modules-and-features.md", "Modules"),
    ("03-roles-and-role-flows.md", "Roles"),
    ("04-architecture-reference.md", "Architecture"),
    ("05-gaps-and-roadmap.md", "Gaps"),
]
sections = []
for fname, label in FILES:
    text = open(os.path.join(BASE, fname), encoding="utf-8").read()
    lines = text.split("\n")
    heading = None
    i = 0
    diagrams = []
    while i < len(lines):
        line = lines[i]
        m = re.match(r"^(#{1,3})\s+(.*)$", line)
        if m:
            heading = m.group(2).strip()
        if line.strip() == "```mermaid":
            j = i + 1
            buf = []
            while j < len(lines) and lines[j].strip() != "```":
                buf.append(lines[j]); j += 1
            diagrams.append((heading or label, "\n".join(buf)))
            i = j
        i += 1
    if diagrams:
        sections.append((label, fname, diagrams))

out = io.StringIO()
out.write("""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>One Healthcare — System Diagrams</title>
<style>
  :root {
    --bg: #f7f8fa; --panel: #ffffff; --ink: #16202c; --muted: #5d6b7a;
    --line: #e2e7ee; --accent: #1f6feb; --accent-soft: #e8f0fe;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink);
         font: 16px/1.6 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  header { background: var(--panel); border-bottom: 1px solid var(--line); padding: 28px 32px; }
  header h1 { margin: 0 0 6px; font-size: 26px; letter-spacing: -0.01em; }
  header p { margin: 0; color: var(--muted); font-size: 15px; }
  .wrap { display: flex; align-items: flex-start; gap: 28px; padding: 28px 32px 80px; max-width: 1600px; }
  nav { position: sticky; top: 24px; flex: 0 0 272px; background: var(--panel);
        border: 1px solid var(--line); border-radius: 10px; padding: 18px 16px; max-height: calc(100vh - 60px); overflow-y: auto; }
  nav h2 { margin: 0 0 10px; font-size: 12px; text-transform: uppercase; letter-spacing: .09em; color: var(--muted); }
  nav a { display: block; padding: 6px 9px; border-radius: 6px; color: var(--ink);
          text-decoration: none; font-size: 14px; }
  nav a:hover { background: var(--accent-soft); color: var(--accent); }
  nav .grp { margin: 14px 0 6px; font-size: 12px; font-weight: 700; color: var(--accent);
             text-transform: uppercase; letter-spacing: .07em; }
  main { flex: 1 1 auto; min-width: 0; }
  section.file { margin-bottom: 44px; }
  section.file > h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .1em;
                      color: var(--muted); border-bottom: 1px solid var(--line); padding-bottom: 8px; }
  figure { margin: 0 0 22px; background: var(--panel); border: 1px solid var(--line);
           border-radius: 10px; overflow-x: auto; }
  figcaption { padding: 14px 20px; border-bottom: 1px solid var(--line); font-weight: 600; font-size: 16px; }
  .mermaid { padding: 22px; text-align: center; min-height: 60px; }
  footer { color: var(--muted); font-size: 14px; padding: 0 32px 40px; max-width: 1600px; }
  @media (max-width: 1000px) { .wrap { flex-direction: column; } nav { position: static; width: 100%; flex: none; } }
</style>
</head>
<body>
<header>
  <h1>One Healthcare &mdash; System Diagrams</h1>
  <p>Every diagram from the documentation pack, on one page. Generated from the Markdown sources in <code>System-Docs/</code>.</p>
</header>
<div class="wrap">
<nav><h2>Contents</h2>
""")

for label, fname, diagrams in sections:
    out.write('<div class="grp">%s</div>\n' % html.escape(label))
    for idx, (title, _) in enumerate(diagrams):
        anchor = "%s-%d" % (label.lower().replace(" ", "-"), idx)
        out.write('<a href="#%s">%s</a>\n' % (anchor, html.escape(title)))
out.write("</nav>\n<main>\n")

for label, fname, diagrams in sections:
    out.write('<section class="file"><h2>%s &middot; <code>%s</code></h2>\n' % (html.escape(label), html.escape(fname)))
    for idx, (title, code) in enumerate(diagrams):
        anchor = "%s-%d" % (label.lower().replace(" ", "-"), idx)
        out.write('<figure id="%s"><figcaption>%s</figcaption>\n<div class="mermaid">%s</div></figure>\n'
                  % (anchor, html.escape(title), html.escape(code)))
    out.write("</section>\n")

out.write("</main>\n</div>\n")
out.write("<footer>Source of truth is the Markdown in <code>System-Docs/</code>. "
          "Regenerate this page with <code>build_diagrams.py</code> after editing a diagram. "
          "Mermaid is bundled into this file, so it works offline.</footer>\n")

lib = open(os.path.join(BASE, "mermaid.min.js"), encoding="utf-8").read()
lib = lib.replace("</script>", "<\\/script>")
out.write("<script>\n" + lib + "\n</script>\n")
out.write("""<script>
  mermaid.initialize({ startOnLoad: true, theme: 'default', securityLevel: 'loose',
                       flowchart: { useMaxWidth: true, htmlLabels: true },
                       sequence: { useMaxWidth: true } });
</script>
</body>
</html>
""")

open(os.path.join(BASE, "diagrams.html"), "w", encoding="utf-8").write(out.getvalue())
print("diagrams:", sum(len(d) for _, _, d in sections))
