import { useClip } from "@usedevhooks/hooks";
import { highlight } from "../highlight";

export function CodeBlock({ code, lang = "tsx", title }: { code: string; lang?: string; title?: string }) {
  const { copy, copied } = useClip({ timeout: 1800 });
  const text = code.replace(/^\n+|\s+$/g, "");
  return (
    <figure className="codeblock" style={{ margin: "0 0 12px" }}>
      <div className="codeblock-h">
        <span>{title ?? lang}</span>
        <button type="button" className="btn btn-sm hit" onClick={() => copy(text)} aria-label={`Copy ${title ?? lang} code`}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre tabIndex={0}><code style={{ background: "none", padding: 0, font: "inherit" }}>{highlight(text, lang)}</code></pre>
      <span className="sr-only" role="status" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </figure>
  );
}
