import type { ReactNode } from "react";

const KEYWORDS = new Set(
  "import export from const let var function return if else for while async await type interface extends implements new typeof as default true false null undefined void of in class try catch throw switch case break continue".split(" "),
);

// strings | comments | numbers | words | everything else
const TS_RE = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)|([\s\S])/g;
const SH_RE = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(\b\d[\d.]*\b)|(--?[A-Za-z][\w-]*)|([\s\S])/g;

/** A small, dependency-free highlighter for TS / TSX / bash / json snippets. */
export function highlight(code: string, lang: string): ReactNode[] {
  const out: ReactNode[] = [];
  const bash = lang === "bash" || lang === "sh";
  const re = new RegExp(bash ? SH_RE : TS_RE);
  let m: RegExpExecArray | null;
  let i = 0;
  let buf = "";
  const flush = () => {
    if (buf) { out.push(buf); buf = ""; }
  };
  while ((m = re.exec(code))) {
    const [tok, str, com, num, word, other] = m;
    i++;
    if (str) { flush(); out.push(<span key={i} className="tk-str">{tok}</span>); }
    else if (com) { flush(); out.push(<span key={i} className="tk-cm">{tok}</span>); }
    else if (num) { flush(); out.push(<span key={i} className="tk-num">{tok}</span>); }
    else if (bash ? word : false) { flush(); out.push(<span key={i} className="tk-kw">{tok}</span>); }
    else if (!bash && word) {
      const next = code.slice(re.lastIndex).match(/^\s*\(/);
      if (KEYWORDS.has(tok)) { flush(); out.push(<span key={i} className="tk-kw">{tok}</span>); }
      else if (/^[A-Z]/.test(tok)) { flush(); out.push(<span key={i} className="tk-ty">{tok}</span>); }
      else if (next) { flush(); out.push(<span key={i} className="tk-fn">{tok}</span>); }
      else buf += tok;
    } else buf += other ?? tok;
  }
  flush();
  return out;
}
