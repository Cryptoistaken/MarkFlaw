import { useState, useEffect, useRef, useCallback } from "react";

const BT = "`";
const FENCE = BT + BT + BT;

function renderMath(src, displayMode) {
  try {
    if (window.katex) {
      return window.katex.renderToString(src, { displayMode, throwOnError: false });
    }
  } catch (e) {}
  return (displayMode ? "$$" : "$") + src + (displayMode ? "$$" : "$");
}

function parseMarkdown(md) {
  const codeBlockRe = new RegExp(FENCE + "(\\w*)\\n?([\\s\\S]*?)" + FENCE, "g");
  const inlineCodeRe = new RegExp(BT + "([^" + BT + "]+)" + BT, "g");
  const emptyParaRe = new RegExp("<p><\\/p>", "g");
  const blockStartRe = new RegExp("<p>(<(?:h[1-6]|ul|ol|pre|blockquote|table|hr|div))", "g");
  const blockEndRe = new RegExp("(<\\/(?:h[1-6]|ul|ol|pre|blockquote|table|hr|div)>)<\\/p>", "g");
  const notTagRe = /^(?![<]).+$/gm;

  const mathCache = [];
  md = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
    const idx = mathCache.length;
    mathCache.push({ math, display: true });
    return `\x01M${idx}\x01`;
  });
  md = md.replace(/\$([^$\n]+?)\$/g, (_, math) => {
    const idx = mathCache.length;
    mathCache.push({ math, display: false });
    return `\x01M${idx}\x01`;
  });

  let html = md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(codeBlockRe, (_, lang, code) =>
      '<pre><code class="lang-' + lang + '">' + code.trim() + "</code></pre>")
    .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
    .replace(/^(-{3,}|\*{3,}|_{3,})$/gm, "<hr/>")
    .replace(/^#{6} (.+)$/gm, "<h6>$1</h6>").replace(/^#{5} (.+)$/gm, "<h5>$1</h5>")
    .replace(/^#{4} (.+)$/gm, "<h4>$1</h4>").replace(/^#{3} (.+)$/gm, "<h3>$1</h3>")
    .replace(/^#{2} (.+)$/gm, "<h2>$1</h2>").replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>").replace(/_(.+?)_/g, "<em>$1</em>")
    .replace(/~~(.+?)~~/g, "<del>$1</del>")
    .replace(inlineCodeRe, "<code>$1</code>")
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2"/>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/((?:^[|].+[|]\n?)+)/gm, (table) => {
      const rows = table.trim().split("\n").filter((r) => !r.match(/^[|\s:-]+$/));
      if (rows.length < 1) return table;
      const toCell = (tag, row) =>
        "<tr>" + row.replace(/^\||\|$/g, "").split("|")
          .map((cell) => "<" + tag + ">" + cell.trim() + "</" + tag + ">").join("") + "</tr>";
      return "<table><thead>" + toCell("th", rows[0]) + "</thead><tbody>" +
        rows.slice(1).map((r) => toCell("td", r)).join("") + "</tbody></table>";
    })
    .replace(/((?:^[ \t]*[-*+] .+\n?)+)/gm, (block) => {
      const items = block.trim().split("\n")
        .map((l) => "<li>" + l.replace(/^[ \t]*[-*+] /, "") + "</li>").join("");
      return "<ul>" + items + "</ul>";
    })
    .replace(/((?:^\d+\. .+\n?)+)/gm, (block) => {
      const items = block.trim().split("\n")
        .map((l) => "<li>" + l.replace(/^\d+\. /, "") + "</li>").join("");
      return "<ol>" + items + "</ol>";
    })
    .replace(notTagRe, (p) => (p.trim() ? "<p>" + p + "</p>" : ""))
    .replace(emptyParaRe, "").replace(blockStartRe, "$1").replace(blockEndRe, "$1");

  html = html.replace(/<p>\x01M(\d+)\x01<\/p>/g, (_, i) => {
    const { math } = mathCache[+i];
    return '<div class="math-block">' + renderMath(math, true) + '</div>';
  });
  html = html.replace(/\x01M(\d+)\x01/g, (_, i) => {
    const { math, display } = mathCache[+i];
    return renderMath(math, display);
  });
  return html;
}

// ─── Legal page content ────────────────────────────────────────────────────
const TERMS_CONTENT = `
<h1>Terms of Use</h1>
<p><em>Last updated: March 2026</em></p>
<p>Welcome to <strong>MarkFlaw</strong>. By using this application, you agree to these terms. Please read them carefully.</p>
<h2>1. Acceptance of Terms</h2>
<p>By accessing or using MarkFlaw, you confirm that you accept these Terms of Use and agree to comply with them. If you do not agree, you must not use MarkFlaw.</p>
<h2>2. What MarkFlaw Is</h2>
<p>MarkFlaw is a free, browser-based Markdown editor. It runs entirely in your browser — no account required, no data sent to any server. All content you create stays on your device.</p>
<h2>3. Acceptable Use</h2>
<p>You may use MarkFlaw for any lawful personal or professional purpose. You must not:</p>
<ul>
<li>Use MarkFlaw to create or distribute illegal, harmful, or abusive content.</li>
<li>Attempt to reverse engineer, decompile, or tamper with the application code in ways that violate applicable law.</li>
<li>Misrepresent the origin or authorship of MarkFlaw.</li>
</ul>
<h2>4. Intellectual Property</h2>
<p>The MarkFlaw application code, design, and branding are owned by the developer. The content you write in MarkFlaw is entirely yours — we claim no rights over it.</p>
<h2>5. No Warranties</h2>
<p>MarkFlaw is provided <strong>"as is"</strong> without any warranty of any kind. We do not guarantee that the app will be error-free, uninterrupted, or suitable for any particular purpose.</p>
<h2>6. Limitation of Liability</h2>
<p>To the fullest extent permitted by law, the developer shall not be liable for any indirect, incidental, or consequential damages arising from your use of MarkFlaw, including any loss of data.</p>
<h2>7. Changes to These Terms</h2>
<p>We may update these Terms from time to time. Continued use of MarkFlaw after changes are posted constitutes your acceptance of the revised Terms.</p>
<h2>8. Contact</h2>
<p>If you have any questions about these Terms, you can reach out via the project's GitHub repository.</p>
`;

const PRIVACY_CONTENT = `
<h1>Privacy Policy</h1>
<p><em>Last updated: March 2026</em></p>
<p>Your privacy matters. This policy explains how MarkFlaw handles your information — or more accurately, how it doesn't.</p>
<h2>1. No Data Collection</h2>
<p>MarkFlaw does <strong>not</strong> collect, store, or transmit any personal information. There are no accounts, no sign-ups, and no analytics trackers built into the app.</p>
<h2>2. Local Storage</h2>
<p>MarkFlaw saves only two lightweight preferences to your browser's <code>localStorage</code>:</p>
<ul>
<li><strong>Theme preference</strong> (light or dark mode)</li>
<li><strong>Last active tab</strong> (Editor, Split, or Preview)</li>
</ul>
<p>This data never leaves your device and can be cleared at any time by clearing your browser's site data.</p>
<h2>3. Your Content Stays Yours</h2>
<p>Everything you type in MarkFlaw lives entirely in your browser's memory. No content is uploaded to any server. When you close the tab, the content is gone unless you download the <code>.md</code> file yourself.</p>
<h2>4. Third-Party Resources</h2>
<p>MarkFlaw loads two resources from third-party CDNs at startup:</p>
<ul>
<li><strong>Google Fonts</strong> — for typography (DM Mono, Lora, Sora). Google may log your IP as part of the font request.</li>
<li><strong>KaTeX (jsDelivr CDN)</strong> — for math rendering. jsDelivr may log your IP as part of the script request.</li>
</ul>
<p>Both are standard, widely-used CDNs. Refer to their respective privacy policies for details.</p>
<h2>5. Cookies</h2>
<p>MarkFlaw does not set any cookies. The preferences described in Section 2 use <code>localStorage</code>, not cookies.</p>
<h2>6. Children's Privacy</h2>
<p>MarkFlaw does not knowingly collect information from children under 13. Because we collect no information at all, the app is safe for use by anyone.</p>
<h2>7. Changes to This Policy</h2>
<p>We may update this Privacy Policy occasionally. Any changes will be reflected here with a new "Last updated" date.</p>
<h2>8. Contact</h2>
<p>Questions about privacy? Reach out via the project's GitHub repository.</p>
`;

// ─── Legal Modal ────────────────────────────────────────────────────────────
function LegalModal({ title, html, onClose, c, dark }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
      padding: "24px", animation: "fadeIn 0.2s ease",
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: c.surface, border: `1px solid ${c.border}`, borderRadius: 16,
        width: "100%", maxWidth: 680, maxHeight: "82vh",
        display: "flex", flexDirection: "column",
        boxShadow: dark ? "0 24px 60px rgba(0,0,0,0.7)" : "0 24px 60px rgba(0,0,0,0.15)",
      }}>
        {/* Modal header */}
        <div style={{
          padding: "16px 24px", borderBottom: `1px solid ${c.border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 24, height: 24, background: c.accent, borderRadius: 6,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Sora', sans-serif", fontWeight: 700, fontSize: 11, color: "#fff",
            }}>M↓</div>
            <span style={{ fontFamily: "'Sora', sans-serif", fontWeight: 600, fontSize: 14, color: c.text }}>
              MarkFlaw · {title}
            </span>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer", color: c.muted,
            fontFamily: "'DM Mono', monospace", fontSize: 18, lineHeight: 1,
            padding: "2px 6px", borderRadius: 6, transition: "all 0.15s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.color = c.text; e.currentTarget.style.background = c.accentDim; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = c.muted; e.currentTarget.style.background = "none"; }}
          >×</button>
        </div>
        {/* Modal body */}
        <div className="preview-body" dangerouslySetInnerHTML={{ __html: html }}
          style={{ padding: "28px 32px", overflowY: "auto", lineHeight: 1.8 }} />
        {/* Modal footer */}
        <div style={{
          padding: "12px 24px", borderTop: `1px solid ${c.border}`,
          fontFamily: "'DM Mono', monospace", fontSize: 11, color: c.muted,
          flexShrink: 0, textAlign: "center",
        }}>
          Press <kbd style={{
            background: c.accentDim, border: `1px solid ${c.border}`, borderRadius: 4,
            padding: "1px 6px", fontSize: 10, color: c.accent,
          }}>Esc</kbd> or click outside to close
        </div>
      </div>
    </div>
  );
}

// ─── Default content ────────────────────────────────────────────────────────
const DEFAULT_MD = [
  "# Welcome to MarkFlaw \u2726",
  "",
  "> A minimal, beautiful Markdown editor \u2014 clean, fast, distraction-free.",
  "",
  "---",
  "",
  "## Features",
  "",
  "- \u2728 Live preview with syntax highlighting",
  "- \ud83d\udcc2 Upload and download `.md` files",
  "- \ud83c\udf19 Dark and light mode",
  "- \u2328 Keyboard shortcuts",
  "- \ud83d\udcc4 Resizable split panes",
  "- \ud83c\udfaf Focus mode for distraction-free writing",
  "",
  "## Code Example",
  "",
  FENCE + "js",
  "function greet(name) {",
  "  return \"Hello, \" + name + \"!\";",
  "}",
  "console.log(greet(\"World\"));",
  FENCE,
  "",
  "## Math",
  "",
  "Inline math: $E = mc^2$",
  "",
  "Block math:",
  "",
  "$$\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$",
  "",
  "## Table",
  "",
  "| Feature        | Status |",
  "|----------------|--------|",
  "| Live Preview   | \u2705 Done |",
  "| File Upload    | \u2705 Done |",
  "| Focus Mode     | \u2705 Done |",
  "| Math Support   | \u2705 Done |",
  "",
  "---",
  "",
  "*Start editing on the left \u2014 preview updates instantly on the right.*",
].join("\n");

// ─── Icons ──────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const icons = {
  sun: "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 1 0 0 14A7 7 0 0 0 12 5z",
  moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
  copy: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2M8 4h8",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  check: "M20 6L9 17l-5-5",
  edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  github: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
};

// ─── Main App ────────────────────────────────────────────────────────────────
export default function MarkFlaw() {
  const [markdown, setMarkdown] = useState(DEFAULT_MD);
  const [dark, setDark] = useState(() => {
    const s = localStorage.getItem("markflaw-dark");
    return s !== null ? s === "true" : false;
  });
  const [split, setSplit] = useState(50);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState(() => localStorage.getItem("markflaw-tab") || "both");
  const [title, setTitle] = useState("Untitled");
  const [editingTitle, setEditingTitle] = useState(false);
  const [modal, setModal] = useState(null); // null | "terms" | "privacy"
  const dragging = useRef(false);
  const containerRef = useRef(null);
  const fileRef = useRef(null);
  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const syncingFrom = useRef(null);

  useEffect(() => { localStorage.setItem("markflaw-dark", dark); }, [dark]);
  useEffect(() => { localStorage.setItem("markflaw-tab", tab); }, [tab]);

  const wordCount = markdown.trim().split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  const preview = parseMarkdown(markdown);

  useEffect(() => {
    const editor = editorRef.current;
    const pv = previewRef.current;
    if (!editor || !pv || tab !== "both") return;
    const syncScroll = (source, target) => () => {
      if (syncingFrom.current && syncingFrom.current !== source) return;
      syncingFrom.current = source;
      const pct = source.scrollTop / (source.scrollHeight - source.clientHeight);
      target.scrollTop = pct * (target.scrollHeight - target.clientHeight);
      clearTimeout(syncScroll._t);
      syncScroll._t = setTimeout(() => { syncingFrom.current = null; }, 50);
    };
    const onEditor = syncScroll(editor, pv);
    const onPreview = syncScroll(pv, editor);
    editor.addEventListener("scroll", onEditor);
    pv.addEventListener("scroll", onPreview);
    return () => {
      editor.removeEventListener("scroll", onEditor);
      pv.removeEventListener("scroll", onPreview);
    };
  }, [tab]);

  const onMouseMove = useCallback((e) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(80, Math.max(20, pct)));
  }, []);
  const onMouseUp = useCallback(() => { dragging.current = false; }, []);
  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title || "untitled"}.md`;
    a.click();
  };
  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setMarkdown(ev.target.result);
      setTitle(file.name.replace(/\.md$/, ""));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const c = dark
    ? { bg:"#0C0C0C", surface:"#141414", border:"#242424", text:"#E8E4DC",
        muted:"#5A5A5A", accent:"#E8A33A", accentDim:"rgba(232,163,58,0.12)",
        editorBg:"#111111", previewBg:"#111111", scrollbar:"#2A2A2A" }
    : { bg:"#F5F2EE", surface:"#FFFFFF", border:"#E2DDD8", text:"#1C1917",
        muted:"#9A9590", accent:"#C8822A", accentDim:"rgba(200,130,42,0.1)",
        editorBg:"#FAFAF9", previewBg:"#FFFFFF", scrollbar:"#D5D0CB" };

  const sharedStyles = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=Sora:wght@400;600;700&display=swap');
    * { box-sizing:border-box; margin:0; padding:0; }
    ::-webkit-scrollbar { width:4px; height:4px; }
    ::-webkit-scrollbar-track { background:transparent; }
    ::-webkit-scrollbar-thumb { background:${c.scrollbar}; border-radius:99px; }
    textarea:focus { outline:none; }
    .preview-body h1 { font-family:'Sora',sans-serif; font-size:2rem; font-weight:700; margin:1.6rem 0 0.6rem; color:${c.text}; }
    .preview-body h2 { font-family:'Sora',sans-serif; font-size:1.4rem; font-weight:600; margin:1.4rem 0 0.5rem; color:${c.text}; }
    .preview-body h3 { font-family:'Sora',sans-serif; font-size:1.15rem; font-weight:600; margin:1.2rem 0 0.4rem; color:${c.text}; }
    .preview-body h4,.preview-body h5,.preview-body h6 { font-family:'Sora',sans-serif; font-size:1rem; font-weight:600; margin:1rem 0 0.3rem; }
    .preview-body p { font-family:'Lora',serif; line-height:1.85; margin-bottom:1rem; color:${c.text}; }
    .preview-body ul,.preview-body ol { font-family:'Lora',serif; line-height:1.8; margin:0.5rem 0 1rem 1.4rem; color:${c.text}; }
    .preview-body li { margin-bottom:0.2rem; }
    .preview-body strong { font-weight:600; }
    .preview-body em { font-style:italic; }
    .preview-body del { opacity:0.5; }
    .preview-body a { color:${c.accent}; text-decoration:none; border-bottom:1px solid ${c.accent}44; transition:border-color 0.2s; }
    .preview-body a:hover { border-color:${c.accent}; }
    .preview-body code { font-family:'DM Mono',monospace; font-size:0.83em; background:${c.accentDim}; color:${c.accent}; padding:2px 6px; border-radius:4px; }
    .preview-body pre { background:${dark?"#1A1A1A":"#F0EDE8"}; border:1px solid ${c.border}; border-radius:10px; padding:1rem 1.4rem; margin:0.6rem 0; overflow-x:auto; }
    .preview-body pre code { background:none; color:${dark?"#C8C0B0":"#4A4035"}; padding:0; font-size:0.88em; line-height:1.6; }
    .preview-body blockquote { border-left:3px solid ${c.accent}; margin:1rem 0; padding:0.3rem 0 0.3rem 1.2rem; background:${c.accentDim}; border-radius:0 8px 8px 0; }
    .preview-body blockquote p { font-style:italic; color:${c.muted}; margin:0; }
    .preview-body hr { border:none; border-top:1px solid ${c.border}; margin:1.8rem 0; }
    .preview-body img { max-width:100%; border-radius:8px; }
    .preview-body table { width:100%; border-collapse:collapse; margin:1rem 0; font-family:'DM Mono',monospace; font-size:0.85em; }
    .preview-body th { background:${c.accentDim}; color:${c.accent}; font-weight:600; text-align:left; padding:0.6rem 1rem; border-bottom:1px solid ${c.border}; }
    .preview-body td { padding:0.5rem 1rem; border-bottom:1px solid ${c.border}44; }
    .preview-body tr:last-child td { border-bottom:none; }
    .preview-body .math-block { margin:1.2rem 0; text-align:center; overflow-x:auto; }
    .preview-body .katex-display { margin:0; }
    .topbtn { background:none; border:none; cursor:pointer; color:${c.muted}; padding:6px; border-radius:8px; display:flex; align-items:center; justify-content:center; transition:all 0.15s; }
    .topbtn:hover { color:${c.text}; background:${c.accentDim}; }
    .tabbtn { background:none; border:none; cursor:pointer; font-family:'DM Mono',monospace; font-size:0.75rem; padding:4px 12px; border-radius:6px; transition:all 0.15s; letter-spacing:0.04em; }
    .legalbtn { background:none; border:none; cursor:pointer; font-family:'DM Mono',monospace; font-size:11px; color:${c.muted}; padding:0; transition:color 0.15s; text-decoration:underline; text-underline-offset:2px; text-decoration-color:${c.border}; }
    .legalbtn:hover { color:${c.accent}; text-decoration-color:${c.accent}; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
    .pane { animation: fadeIn 0.4s ease forwards; }
  `;

  return (
    <div style={{ fontFamily:"'Georgia',serif", background:c.bg, color:c.text,
      height:"100vh", display:"flex", flexDirection:"column", overflow:"hidden", transition:"background 0.3s, color 0.3s" }}>
      <style>{sharedStyles}</style>

      {/* Legal Modals */}
      {modal === "terms" && (
        <LegalModal title="Terms of Use" html={TERMS_CONTENT} onClose={() => setModal(null)} c={c} dark={dark} />
      )}
      {modal === "privacy" && (
        <LegalModal title="Privacy Policy" html={PRIVACY_CONTENT} onClose={() => setModal(null)} c={c} dark={dark} />
      )}

      {/* Topbar */}
      <div style={{ height:52, background:c.surface, borderBottom:`1px solid ${c.border}`,
        display:"flex", alignItems:"center", padding:"0 16px", gap:10, flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginRight:8 }}>
          <div style={{ width:28, height:28, background:c.accent, borderRadius:7, display:"flex",
            alignItems:"center", justifyContent:"center", fontFamily:"'Sora',sans-serif",
            fontWeight:700, fontSize:13, color:"#fff" }}>M↓</div>
          <span style={{ fontFamily:"'Sora',sans-serif", fontWeight:600, fontSize:14, color:c.text }}>MarkFlaw</span>
        </div>
        <div style={{ width:1, height:20, background:c.border }} />
        {editingTitle ? (
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setEditingTitle(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)} autoFocus
            style={{ background:c.accentDim, border:`1px solid ${c.accent}44`, borderRadius:6,
              padding:"3px 10px", color:c.text, fontFamily:"'DM Mono',monospace",
              fontSize:13, outline:"none", width:160 }} />
        ) : (
          <button onClick={() => setEditingTitle(true)} className="topbtn"
            style={{ fontFamily:"'DM Mono',monospace", fontSize:13, color:c.text, gap:6, display:"flex", alignItems:"center" }}>
            {title || "Untitled"}<Icon d={icons.edit} size={12} />
          </button>
        )}
        <div style={{ flex:1 }} />
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:c.muted }}>
          {wordCount} words · {readTime} min
        </span>
        <div style={{ display:"flex", background:c.bg, borderRadius:8, padding:3, border:`1px solid ${c.border}`, gap:2 }}>
          {[["editor","Editor"],["both","Split"],["preview","Preview"]].map(([v, label]) => (
            <button key={v} className="tabbtn" onClick={() => setTab(v)}
              style={{ color:tab===v?c.accent:c.muted, background:tab===v?c.accentDim:"transparent" }}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ width:1, height:20, background:c.border }} />
        <input ref={fileRef} type="file" accept=".md,.txt" style={{ display:"none" }} onChange={handleUpload} />
        <button className="topbtn" onClick={() => fileRef.current?.click()} title="Upload .md"><Icon d={icons.upload} /></button>
        <button className="topbtn" onClick={handleCopy} title="Copy markdown" style={{ color:copied?c.accent:c.muted }}>
          <Icon d={copied?icons.check:icons.copy} />
        </button>
        <button className="topbtn" onClick={handleDownload} title="Download .md"><Icon d={icons.download} /></button>
        <button className="topbtn" onClick={() => setDark((d) => !d)} title="Toggle theme">
          <Icon d={dark?icons.sun:icons.moon} />
        </button>
      </div>

      {/* Panes */}
      <div ref={containerRef} style={{ flex:1, display:"flex", overflow:"hidden", position:"relative" }}>
        {(tab === "both" || tab === "editor") && (
          <div className="pane" style={{ width:tab==="both"?`${split}%`:"100%", display:"flex",
            flexDirection:"column", background:c.editorBg,
            borderRight:tab==="both"?`1px solid ${c.border}`:"none", flexShrink:0 }}>
            <div style={{ padding:"5px 16px", borderBottom:`1px solid ${c.border}`,
              fontFamily:"'DM Mono',monospace", fontSize:10, color:c.muted,
              letterSpacing:"0.08em", textTransform:"uppercase" }}>Markdown</div>
            <textarea ref={editorRef} value={markdown} onChange={(e) => setMarkdown(e.target.value)}
              spellCheck={false} style={{ flex:1, resize:"none", border:"none", background:"transparent",
                color:c.text, fontFamily:"'DM Mono',monospace", fontSize:14, lineHeight:1.75,
                padding:"20px 24px", caretColor:c.accent, overflowY:"auto" }} />
          </div>
        )}
        {tab === "both" && (
          <div onMouseDown={() => { dragging.current = true; }}
            style={{ width:5, background:c.border, cursor:"col-resize", flexShrink:0,
              display:"flex", alignItems:"center", justifyContent:"center" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = c.accent + "66")}
            onMouseLeave={(e) => (e.currentTarget.style.background = c.border)}>
            <div style={{ width:3, height:28, borderRadius:99, background:c.muted, opacity:0.6 }} />
          </div>
        )}
        {(tab === "both" || tab === "preview") && (
          <div ref={previewRef} className="pane"
            style={{ flex:1, background:c.previewBg, overflowY:"auto", display:"flex", flexDirection:"column" }}>
            <div style={{ padding:"5px 16px", borderBottom:`1px solid ${c.border}`,
              fontFamily:"'DM Mono',monospace", fontSize:10, color:c.muted,
              letterSpacing:"0.08em", textTransform:"uppercase", flexShrink:0 }}>Preview</div>
            <div className="preview-body" dangerouslySetInnerHTML={{ __html:preview }}
              style={{ padding:"28px 40px", maxWidth:720, width:"100%", margin:"0 auto" }} />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div style={{ height:26, background:c.surface, borderTop:`1px solid ${c.border}`,
        display:"flex", alignItems:"center", padding:"0 16px", gap:16,
        fontFamily:"'DM Mono',monospace", fontSize:11, color:c.muted, flexShrink:0 }}>
        <span style={{ color:c.accent, fontWeight:500 }}>● Markdown</span>
        <span>{markdown.length} chars</span>
        <span>{markdown.split("\n").length} lines</span>
        <div style={{ flex:1 }} />
        <a href="https://github.com/Cryptoistaken/MarkFlaw" target="_blank" rel="noopener noreferrer"
          title="View on GitHub"
          style={{ display:"flex", alignItems:"center", gap:5, color:c.muted, textDecoration:"none",
            padding:"2px 6px", borderRadius:6, transition:"all 0.15s", fontFamily:"'DM Mono',monospace", fontSize:11 }}
          onMouseEnter={(e) => { e.currentTarget.style.color = c.text; e.currentTarget.style.background = c.accentDim; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = c.muted; e.currentTarget.style.background = "none"; }}>
          <Icon d={icons.github} size={13} />
          GitHub
        </a>
        <span style={{ color:c.border }}>·</span>
        <button className="legalbtn" onClick={() => setModal("terms")}>Terms of Use</button>
        <span style={{ color:c.border }}>·</span>
        <button className="legalbtn" onClick={() => setModal("privacy")}>Privacy Policy</button>
        <span style={{ color:c.border }}>·</span>
        <span>MarkFlaw · {dark ? "Dark" : "Light"}</span>
      </div>
    </div>
  );
}
