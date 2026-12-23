#!/usr/bin/env python3
"""Turn Markdown files into static review pages for GitHub Pages (needs: pip install markdown).
usage: build.py DOCS_DIR SITE_JSON
SITE_JSON = {"title", "notice", "intro", "sections": [{"heading", "links": [{"label", "src"|"href", "note"}]}]}
"src" is a Markdown file under DOCS_DIR; it is rendered to DOCS_DIR/review/<same path>.html."""
import html, json, os, re, sys
import markdown

CSS = """body{font-family:system-ui,sans-serif;max-width:52rem;margin:0 auto;padding:0 16px 48px;line-height:1.55;color:#1d2430}
.note{background:#7a1f1f;color:#fff;font-weight:700;padding:8px 16px;margin:0 -16px 16px;text-align:center}
table{border-collapse:collapse;display:block;overflow-x:auto}td,th{border:1px solid #c5ccd6;padding:4px 8px;vertical-align:top}
code,pre{background:#f1f3f6}pre{padding:8px;overflow-x:auto}a{color:#1a56b0}li{margin:4px 0}"""


def page(title, notice, body):
    return (f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<meta name="robots" content="noindex"><title>{html.escape(title)}</title><style>{CSS}</style></head><body>'
            f'<div class="note">{html.escape(notice)}</div>{body}</body></html>\n')


def main(docs, site_file):
    site = json.load(open(site_file, encoding="utf-8"))
    wanted = {l["src"] for s in site["sections"] for l in s["links"] if "src" in l}
    out = lambda src: "review/" + src[:-3] + ".html"
    for src in sorted(wanted):
        text = open(os.path.join(docs, src), encoding="utf-8").read()
        body = markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])
        def relink(m):  # links between rendered files follow them
            target = os.path.normpath(os.path.join(os.path.dirname(src), m.group(1)))
            if target in wanted:
                return f'href="{os.path.relpath(out(target), os.path.dirname(out(src)))}{m.group(2) or ""}"'
            return m.group(0)
        body = re.sub(r'href="([^":#]+\.md)(#[^"]*)?"', relink, body)
        home = os.path.relpath("index.html", os.path.dirname(out(src)))
        path = os.path.join(docs, out(src))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "w", encoding="utf-8").write(page(site["title"], site["notice"], f'<p><a href="{home}">← Trang chính</a></p>{body}'))
    body = f'<h1>{html.escape(site["title"])}</h1><p>{html.escape(site["intro"])}</p>'
    for s in site["sections"]:
        body += f'<h2>{html.escape(s["heading"])}</h2><ul>'
        for l in s["links"]:
            href = l.get("href") or out(l["src"])
            note = f' — {html.escape(l["note"])}' if l.get("note") else ""
            body += f'<li><a href="{href}">{html.escape(l["label"])}</a>{note}</li>'
        body += "</ul>"
    open(os.path.join(docs, "index.html"), "w", encoding="utf-8").write(page(site["title"], site["notice"], body))
    open(os.path.join(docs, ".nojekyll"), "w").close()
    print(f"{len(wanted)} pages + index")


if __name__ == "__main__":
    main(*sys.argv[1:3])
