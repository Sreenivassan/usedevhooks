import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useOfflineQueue, useValidation, type ValidationSchema } from "@usedevhooks/hooks-pro";
import { Checkbox, DatePicker, Dropdown, FileUploader, Input, RadioButton, Toggle, fmtDate } from "@usedevhooks/ui";
import { ModuleHeader } from "../../components/ModuleHeader";
import { Stat, Stats, fmtRs, simulateOnline } from "../../demos/kit";

type Tone = "ok" | "warn" | "danger" | undefined;
interface Entry { id: number; at: string; kind: string; text: string; tone: Tone }

const num = (v: unknown) => Number(String(v ?? "").replace(/,/g, ""));
const SCHEMA: ValidationSchema = {
  customer: [{ type: "required", message: "Customer name is required" }, { type: "minLength", value: 3, message: "At least 3 characters" }],
  courier: [{ type: "custom", validate: (v) => (v ? null : "Choose a courier") }],
  amount: [{ type: "custom", validate: (v) => {
    const n = num(v);
    if (!String(v ?? "").trim()) return "Enter the order amount";
    if (!Number.isFinite(n) || n < 1000) return "Minimum order is Rs 1,000";
    if (n > 25000000) return "Above Rs 2.5 crore needs approval";
    return null;
  } }],
  gstin: [{ type: "custom", validate: (v) => (!v || /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(String(v)) ? null : "Not a valid GSTIN (e.g. 33ABCDE1234F1Z5)") }],
  dispatch: [{ type: "custom", validate: (v) => {
    if (!(v instanceof Date)) return "Pick a dispatch date";
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return v < today ? "Dispatch date is in the past" : null;
  } }],
  terms: [{ type: "custom", validate: (v) => (v === true ? null : "Accept the terms to continue") }],
};
const INITIAL = { customer: "", courier: "", amount: "", gstin: "", dispatch: null as Date | null, speed: "standard", insured: false, terms: false };
const COURIERS = [{ label: "SwiftEx", value: "SwiftEx" }, { label: "RoadRun", value: "RoadRun" }, { label: "AeroPost", value: "AeroPost" }];
const clock = () => new Date().toLocaleTimeString("en-IN", { hour12: false });

export default function Forms() {
  const form = useValidation(SCHEMA, INITIAL);
  const [files, setFiles] = useState<File[]>([]);
  const [log, setLog] = useState<Entry[]>([]);
  const [online, setOnline] = useState(true);
  const seq = useRef(0);
  const orderNo = useRef(5000);

  const audit = useCallback((kind: string, text: string, tone?: Tone) => {
    seq.current += 1;
    setLog((l) => [{ id: seq.current, at: clock(), kind, text, tone }, ...l].slice(0, 60));
  }, []);

  const apiCall = useCallback(async (endpoint: string, payloads: unknown[]) => {
    await new Promise((r) => setTimeout(r, 400));
    audit("Synced", `${payloads.length} order(s) accepted by ${endpoint}`, "ok");
  }, [audit]);
  const options = useMemo(() => ({
    dbName: "hookify-forms-queue", storeName: "orders", syncInterval: 1500, backoffBase: 600, retryLimit: 4, batchSize: 3,
    callbacks: { failed: (item: { alias?: string }) => audit("Failed", `${item.alias}: gave up after retries`, "danger") },
  }), [audit]);
  const queue = useOfflineQueue(apiCall, options);

  useEffect(() => () => simulateOnline(null), []);

  const err = (f: keyof typeof INITIAL) => (form.touched[f] ? form.errors[f] : undefined);
  const check = (f: keyof typeof INITIAL) => {
    form.setTouched(f);
    const e = form.validateField(f);
    audit("Check", e ? `${f}: ${e}` : `${f}: ok`, e ? "warn" : "ok");
  };
  const edit = (f: keyof typeof INITIAL, v: unknown) => form.setValue(f, v);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.validateAll()) {
      const n = Object.keys(SCHEMA).filter((k) => form.validateField(k as keyof typeof INITIAL)).length;
      (Object.keys(SCHEMA) as Array<keyof typeof INITIAL>).forEach((k) => form.setTouched(k));
      audit("Rejected", `${n} field(s) need attention`, "danger");
      return;
    }
    orderNo.current += 1;
    const rupees = num(form.values.amount);
    const id = await queue.addToQueue({
      alias: `Order INV-${orderNo.current} for ${form.values.customer}`, endpoint: "/api/orders",
      payload: { invoice: orderNo.current, customer: form.values.customer, courier: form.values.courier, amount: rupees, speed: form.values.speed, insured: form.values.insured, attachments: files.map((f) => f.name) },
    });
    audit("Queued", `#${id} INV-${orderNo.current}, ${fmtRs(rupees)} (${online ? "will sync shortly" : "offline, waiting"})`, "ok");
    form.reset(); setFiles([]);
  };

  return (
    <article className="doc wide" aria-labelledby="page-title">
      <ModuleHeader title="Forms and audit" lead="A new-order form validated by a schema. A valid submit goes into an offline queue stored in IndexedDB and replayed when the network is back. Every step lands in the audit log."
        uses={[
          { name: "useValidation", to: "/hooks/useValidation" }, { name: "useOfflineQueue", to: "/hooks/useOfflineQueue" }, { name: "Input", to: "/components/Input" },
          { name: "Dropdown", to: "/components/Dropdown" }, { name: "DatePicker", to: "/components/DatePicker" }, { name: "RadioButton", to: "/components/RadioButton" },
          { name: "Toggle", to: "/components/Toggle" }, { name: "Checkbox", to: "/components/Checkbox" }, { name: "FileUploader", to: "/components/FileUploader" },
        ]} />

      <p className="stage-note" style={{ marginTop: 16 }}>The form fields come from @usedevhooks/ui, which ships light colours only, so the form sits on a light card in the dark theme.</p>
      <div className="two-col" style={{ alignItems: "start" }}>
        <section className="panel force-light" aria-labelledby="h-form" style={{ marginTop: 0 }}>
          <div className="panel-h"><h2 id="h-form" style={{ font: "600 15px/20px var(--font)" }}>New order</h2></div>
          <form className="panel-b" noValidate onSubmit={submit} style={{ display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              <Input label="Customer" placeholder="Kovai Textiles" value={form.values.customer} fullWidth error={err("customer")}
                onChange={(e) => edit("customer", e.target.value)} onBlur={() => check("customer")} />
              <Dropdown label="Courier" options={COURIERS} placeholder="Pick a courier" value={form.values.courier} error={err("courier")}
                onChange={(v) => { edit("courier", v as string); form.setTouched("courier"); audit("Check", `courier: ${v as string}`, "ok"); }} />
              <Input label="Amount (Rs)" format="thousands" placeholder="1,000,000" value={form.values.amount} fullWidth error={err("amount")} helperText="Grouped in threes while typing"
                onChange={(e) => edit("amount", e.target.value)} onBlur={() => check("amount")} />
              <Input label="GSTIN (optional)" placeholder="33ABCDE1234F1Z5" value={form.values.gstin} fullWidth error={err("gstin")}
                onChange={(e) => edit("gstin", e.target.value.toUpperCase())} onBlur={() => check("gstin")} />
              <div>
                <DatePicker label="Dispatch date" value={form.values.dispatch} onChange={(d) => { edit("dispatch", d); form.setTouched("dispatch"); audit("Check", `dispatch: ${d ? fmtDate(d) : "cleared"}`, "ok"); }} />
                {err("dispatch") && <p className="err" role="alert" style={{ margin: "4px 0 0" }}>{err("dispatch")}</p>}
              </div>
            </div>
            <div role="radiogroup" aria-label="Delivery speed" className="row" style={{ gap: 16 }}>
              {(["standard", "express", "overnight"] as const).map((s) => (
                <RadioButton key={s} name="speed" label={s[0].toUpperCase() + s.slice(1)} value={s} checked={form.values.speed === s} onChange={() => { edit("speed", s); audit("Check", `speed: ${s}`, "ok"); }} />
              ))}
            </div>
            <Toggle label="Insure this shipment" checked={form.values.insured} onChange={(e) => { edit("insured", e.target.checked); audit("Check", `insured: ${e.target.checked ? "on" : "off"}`, "ok"); }} />
            <FileUploader label="Attach purchase order" accept="image/*,.pdf" multiple maxSize={2 * 1024 * 1024} onFilesSelected={(f) => { setFiles(f); audit("Attach", `${f.length} file(s) selected`, "ok"); }} />
            <div>
              <Checkbox label="I accept the dispatch terms" checked={form.values.terms} onChange={(e) => { edit("terms", e.target.checked); form.setTouched("terms"); }} />
              {err("terms") && <p className="err" role="alert" style={{ margin: "4px 0 0" }}>{err("terms")}</p>}
            </div>
            <div className="row">
              <button className="btn btn-primary" type="submit">Place order</button>
              <button className="btn" type="button" onClick={() => { form.reset(); setFiles([]); audit("Reset", "form cleared"); }}>Reset</button>
            </div>
          </form>
        </section>

        <div style={{ display: "grid", gap: 16 }}>
          <section className="panel" aria-labelledby="h-q">
            <div className="panel-h"><h2 id="h-q" style={{ font: "600 15px/20px var(--font)" }}>Offline queue</h2></div>
            <div className="panel-b" style={{ display: "grid", gap: 12 }}>
              <div className="row">
                <button className="btn" type="button" onClick={() => { const next = !online; setOnline(next); simulateOnline(next); audit("Network", next ? "back online" : "went offline", next ? "ok" : "warn"); }}>{online ? "Go offline" : "Go online"}</button>
                <button className="btn" type="button" onClick={queue.processQueue}>Sync now</button>
              </div>
              <Stats>
                <Stat label="network" value={<><span className="dot" data-tone={online ? "ok" : "danger"} />{online ? "online" : "offline"}</>} />
                <Stat label="waiting to sync" value={queue.queue.length} />
              </Stats>
              {queue.queue.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {queue.queue.map((item) => <li key={item.id}>{item.alias} <span style={{ color: "var(--ink2)" }}>(attempts {item.attempts})</span></li>)}
                </ul>
              )}
            </div>
          </section>
          <section className="panel" aria-labelledby="h-audit">
            <div className="panel-h"><h2 id="h-audit" style={{ font: "600 15px/20px var(--font)" }}>Audit log</h2><span className="count num" style={{ marginLeft: "auto" }}>{log.length}</span></div>
            <div className="audit-scroll" role="log" aria-label="Audit log" aria-live="polite" tabIndex={0}>
            <ul className="audit">
              {log.length === 0 && <li style={{ gridTemplateColumns: "minmax(0, 1fr)", color: "var(--ink2)" }}>Nothing yet. Fill in a field to start.</li>}
              {log.map((e) => (
                <li key={e.id}><span className="num" style={{ color: "var(--ink2)" }}>{e.at}</span><span className="k" data-tone={e.tone}>{e.kind}</span><span style={{ overflowWrap: "anywhere" }}>{e.text}</span></li>
              ))}
            </ul>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
