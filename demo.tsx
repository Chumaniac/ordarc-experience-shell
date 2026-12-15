import { ProductBoundary } from "./src/index";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./src/styles.css";
import "./demo.css";
const brandMark = new URL("./src/ordarc.svg", import.meta.url).href;
import { summarizeNote, searchNotes } from "./demo-summary";
type Note = {
  id: string;
  title: string;
  kind: string;
  notes: string;
  at: string;
  versions: Array<{ notes: string; at: string }>;
};
const key = "ordarc.notes.v1";
// One note may contain 11 × 20,000 UTF-16 units, plus its summary and JSON escapes.
const maxImportBytes = 2 * 1024 * 1024;
const storageLimit = 5_000_000;
const noteLimit = 50;
// Three UTF-8 bytes per UTF-16 unit covers the largest valid local backup.
const maxBackupBytes = 3 * storageLimit;
// randomUUID exists only in secure contexts. An unpacked copy served from a LAN address
// still has getRandomValues, so a note can always be created.
function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
// Appearance follows the system until the reader chooses; only that choice is stored.
type Theme = "light" | "dark";
const themeKey = "ordarc.theme";
function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(themeKey);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}
{
  const chosen = storedTheme();
  if (chosen) document.documentElement.dataset.theme = chosen;
}
function useTheme() {
  const [chosen, setChosen] = useState(storedTheme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const theme: Theme = chosen ?? (systemDark ? "dark" : "light");
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(themeKey, next); } catch { /* the choice still applies to this visit */ }
    document.documentElement.dataset.theme = next;
    setChosen(next);
  };
  return { theme, toggle };
}
const blank = (): Note => ({
  id: newId(),
  title: "",
  kind: "研习",
  notes: "",
  at: new Date().toISOString(),
  versions: [],
});
function valid(v: unknown): v is Note {
  if (!v || typeof v !== "object") return false;
  const n = v as Note;
  return (
    typeof n.id === "string" &&
    n.id.length <= 64 &&
    typeof n.title === "string" &&
    n.title.length <= 100 &&
    ["研习", "问事", "命盘"].includes(n.kind) &&
    typeof n.notes === "string" &&
    n.notes.length <= 20000 &&
    typeof n.at === "string" &&
    Number.isFinite(Date.parse(n.at)) &&
    Array.isArray(n.versions) &&
    n.versions.length <= 10 &&
    n.versions.every(
      (r) =>
        r &&
        typeof r.notes === "string" &&
        r.notes.length <= 20000 &&
        typeof r.at === "string" &&
        Number.isFinite(Date.parse(r.at)),
    )
  );
}
function copyRecord(n: Note): Note {
  return {id:n.id, title:n.title, kind:n.kind, notes:n.notes,
    at:new Date(n.at).toISOString(),
    versions:n.versions.map(v=>({notes:v.notes, at:new Date(v.at).toISOString()}))};
}
function sameRecord(a: Note, b: Note): boolean {
  return a.title === b.title && a.kind === b.kind && a.notes === b.notes &&
    Date.parse(a.at) === Date.parse(b.at) && a.versions.length === b.versions.length &&
    a.versions.every((v, i) => v.notes === b.versions[i].notes && Date.parse(v.at) === Date.parse(b.versions[i].at));
}
function planRestore(incoming: Note[], existing: Note[]) {
  const ids = new Set(existing.map(note=>note.id)), titles = new Set(existing.map(note=>note.title));
  const add: Note[] = [];
  let skipped = 0, keepBoth = false;
  for (const record of incoming) {
    if (existing.some(note=>sameRecord(note, record))) { skipped++; continue; }
    if (ids.has(record.id) || titles.has(record.title)) keepBoth = true;
    add.push(record);
  }
  return {add, skipped, keepBoth};
}
function read(known?: Note[]): { items: Note[]; error: string } {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { items: [], error: "" };
    if (raw.length > storageLimit) throw Error();
    // Only bypass parsing for an exact match to the already validated in-memory records.
    if (known && raw === JSON.stringify({ version: 1, items: known }))
      return { items: known, error: "" };
    const d = JSON.parse(raw);
    if (
      d.version !== 1 ||
      !Array.isArray(d.items) ||
      d.items.length > noteLimit ||
      !d.items.every(valid) ||
      new Set(d.items.map((n: Note) => n.id)).size !== d.items.length
    )
      throw Error();
    return { items: d.items, error: "" };
  } catch {
    return {
      items: [],
      error:
        "本机记录无法读取。原数据已保留，当前禁止覆盖保存。请先导出记录并检查本机存储。",
    };
  }
}
function download(content: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function VersionComparison({ previous, current }: { previous: string; current: string }) {
  if (previous === current) return <p className="version-comparison">两份正文相同。</p>;
  const oldChars = Array.from(previous), newChars = Array.from(current);
  const limit = Math.min(oldChars.length, newChars.length);
  let start = 0, tail = 0;
  while (start < limit && oldChars[start] === newChars[start]) start++;
  while (tail < limit - start && oldChars[oldChars.length-1-tail] === newChars[newChars.length-1-tail]) tail++;
  const prefix = oldChars.slice(0,start).join("");
  const suffix = oldChars.slice(oldChars.length-tail).join("");
  return <div className="version-comparison">
    <section><h4>旧版本</h4><pre>{prefix}<del>{oldChars.slice(start,oldChars.length-tail).join("")}</del>{suffix}</pre></section>
    <section><h4>当前草稿</h4><pre>{prefix}<ins>{newChars.slice(start,newChars.length-tail).join("")}</ins>{suffix}</pre></section>
  </div>;
}

// A single line edit should not rebuild thousands of unchanged list items.
function SummaryLines({lines, list}: {lines: string[]; list: boolean}) {
  const blocks = [];
  for (let start = 0; start < lines.length; start += 64) {
    blocks.push(<SummaryBlock key={start} lines={lines.slice(start, start + 64)} list={list} />);
  }
  return blocks;
}
const SummaryBlock = React.memo(function SummaryBlock({lines, list}: {lines: string[]; list: boolean}) {
  return <>{lines.map((line, index) => list ? <li key={index}>{line}</li> : <p key={index}>{line}</p>)}</>;
}, (before, after) => before.list === after.list && (before.lines === after.lines ||
  (before.lines.length === after.lines.length && before.lines.every((line, i) => line === after.lines[i]))));

function Demo() {
  const [deleted, setDeleted] = useState<{note: Note; index:number} | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLTextAreaElement>(null);
  const [compared, setCompared] = useState<Note["versions"][number] | null>(null);
  const [initial] = useState(() => read()),
    [items, setItems] = useState(initial.items),
    [draft, commitDraft] = useState<Note>(blank),
    [dirty, setDirty] = useState(false),
    [message, setMessage] = useState(initial.error),
    [query, setQuery] = useState(""),
    [compact, setCompact] = useState(false),
    [recordsExpanded, setRecordsExpanded] = useState(false),
    [inspectorExpanded, setInspectorExpanded] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  useEffect(() => {
    const media = window.matchMedia("(max-width: 720px)");
    const update = () => setCompact(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const importGeneration = useRef(0);
  const [importing, setImporting] = useState(false);
  const [backup, setBackup] = useState<Note[] | null>(null);
  const restorePlan = useMemo(()=>backup && planRestore(backup,items),[backup,items]);
  useEffect(() => {
    if (backup) document.getElementById("restore-title")?.focus();
  }, [backup]);
  const importPending = useRef(false);
  useEffect(() => () => { importGeneration.current++; }, []);
  function cancelImport() {
    importGeneration.current++;
    importPending.current = false;
    setImporting(false);
    setBackup(null);
    setMessage("");
    requestAnimationFrame(() => document.getElementById("record-import")?.focus());
  }
  function setDraft(next: Note) {
    importGeneration.current++;
    if (importPending.current) setMessage("导入已取消。");
    importPending.current = false;
    setImporting(false);
    commitDraft(next);
  }
  const summary = useMemo(() => summarizeNote(draft.notes), [draft.notes]);
  const matches = useMemo(() => searchNotes(items, query), [items, query]);
  const canLeave = () =>
    !dirty || window.confirm("当前编辑尚未保存，放弃这些修改？");
  const edit = (patch: Partial<Note>) => {
    setDraft({ ...draft, ...patch });
    setDirty(true);
  };
  function loadExample() {
    if (!canLeave()) return;
    setDraft({ ...blank(), title: "一次阅读记录", notes: "材料：一篇关于时间安排的文章\n\n观察：上午适合处理需要连续思考的事。\n\n下一步：下周留出两段不安排会议的时间。" });
    setDirty(true);
    requestAnimationFrame(() => document.getElementById('record-title')?.focus());
  }
  const open = (n: Note, hit: RegExpExecArray | null) => {
    if (canLeave()) {
      setDraft(structuredClone(n));
      setDirty(false);
      setMessage("已打开本机记录。");
      setRecordsExpanded(false);
      requestAnimationFrame(() => {
        if (hit && body.current) {
          const start = n.notes.slice(0, hit.index).replace(/\r\n/g, "\n").length;
          body.current.focus();
          body.current.setSelectionRange(start, start + hit[0].length);
        } else document.getElementById("record-title")?.focus();
      });
    }
  };
  const persist = (next: Note[]) => {
    if (initial.error) throw Error(initial.error);
    const current = read(items);
    if (current.error) throw Error(current.error);
    if (current.items !== items && JSON.stringify(current.items) !== JSON.stringify(items))
      throw Error("记录已在其他页面更改。请先导出当前草稿，再刷新页面。");
    const data = JSON.stringify({ version: 1, items: next });
    if (data.length > storageLimit)
      throw Error("记录存储已达上限，请先导出并整理旧版本。");
    localStorage.setItem(key, data);
    setItems(next);
  };
  function undoDelete() {
    if (!deleted) return;
    try {
      if (items.length >= noteLimit || items.some(n => n.id === deleted.note.id))
        throw Error("记录已满或同一编号已恢复，请检查本机记录。");
      const next = items.slice();
      next.splice(deleted.index, 0, deleted.note);
      persist(next);
      setDeleted(null);
      setMessage("已恢复上次保存的版本，当前草稿未改动。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "恢复失败，请重试。");
    }
  }
  function save() {
    try {
      if (!draft.title.trim() || !draft.notes.trim())
        throw Error("请填写标题和正文。");
      if (items.length >= noteLimit && !items.some((n) => n.id === draft.id))
        throw Error("已保存50条，请先导出并整理记录。");
      const prev = items.find((n) => n.id === draft.id);
      const versions =
        prev && prev.notes !== draft.notes
          ? [...prev.versions, { notes: prev.notes, at: prev.at }].slice(-10)
          : draft.versions;
      const n = {
        ...draft,
        title: draft.title.trim(),
        at: new Date().toISOString(),
        versions,
      };
      persist([n, ...items.filter((x) => x.id !== n.id)]);
      setDraft(n);
      setDirty(false);
      setMessage("已保存。");
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "保存失败，可先导出当前草稿。",
      );
    }
  }
  useEffect(() => {
    const handleSave = (event: KeyboardEvent) => {
      if (event.isComposing || event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        if (dirty && !event.repeat) save();
      } else if (key === "k") {
        event.preventDefault();
        setRecordsExpanded(true);
        requestAnimationFrame(() => { search.current?.focus(); search.current?.select(); });
      }
    };
    window.addEventListener("keydown", handleSave);
    return () => window.removeEventListener("keydown", handleSave);
  });
  async function importNote(file?: File) {
    if (!file || importPending.current) return;
    const generation = ++importGeneration.current;
    importPending.current = true;
    setImporting(true);
    setBackup(null);
    setMessage("正在读取文件…");
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (file.size > maxBackupBytes) throw Error("备份文件超过可读取的容量上限。");
      const bytes = await Promise.race([file.arrayBuffer(), new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(Error("读取超时，请重选文件。")), 10000);
      })]);
      if (generation !== importGeneration.current) return;
      const d = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(bytes));
      if (!d || d.version !== 1) throw Error("记录文件格式不正确。");
      if (Object.hasOwn(d, "items")) {
        const incoming = d.items;
        if (Object.hasOwn(d, "note") || !Array.isArray(incoming) || incoming.length > noteLimit ||
          !incoming.every((n: unknown) => valid(n) && n.id.length > 0) ||
          new Set(incoming.map((n: Note) => n.id)).size !== incoming.length) {
          throw Error("备份有重复或不完整的记录，请另选备份文件。");
        }
        setBackup(incoming.map(copyRecord));
        setMessage("");
        return;
      }
      if (file.size > maxImportBytes || !valid(d.note))
        throw Error("记录文件格式不正确。");
      if (canLeave()) {
        setDraft({...copyRecord(d.note), id:newId()});
        setDirty(true);
        setMessage("检查记录后保存。");
      } else { setMessage(""); }
    } catch (e) {
      if (generation === importGeneration.current)
        setMessage(e instanceof SyntaxError || e instanceof TypeError
          ? "无法读取记录，请选择从 Ordarc 导出的 JSON 文件。"
          : e instanceof Error ? e.message : "导入失败，请重选文件。");
    } finally {
      clearTimeout(timer);
      if (generation === importGeneration.current) { importPending.current = false; setImporting(false); }
    }
  }
  function exportBackup() {
    const latest = read();
    if (latest.error) { setMessage(latest.error); return; }
    download(JSON.stringify({version:1, items:latest.items}), "ordarc-backup.json", "application/json");
    setMessage(dirty ? "备份不含当前草稿，可单独导出 JSON。" : "");
  }
  function restoreBackup() {
    if (!restorePlan?.add.length) return;
    try {
      if (items.length + restorePlan.add.length > noteLimit) throw Error("最多保存 50 条。请先备份并整理现有记录。");
      const ids = new Set(items.map(note=>note.id));
      const reserved = new Set([...ids,...restorePlan.add.map(note=>note.id)]);
      const restored = restorePlan.add.map(note=>{
        if (!ids.has(note.id)) return note;
        let id = newId();
        while (reserved.has(id)) id = newId();
        reserved.add(id);
        return {...note,id};
      });
      persist([...restored,...items]);
      setBackup(null);
      setMessage(`已恢复 ${restored.length} 条记录。`);
      requestAnimationFrame(() => document.getElementById("note-status")?.focus());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "恢复失败，请重试。");
    }
  }
  return (
    <>
      <a className="skip-link" href="#content">
        跳到主要内容
      </a>
      <div className="workspace-shell">
          <aside id="records" className="notes-list app-sidebar" aria-label="本机记录">
            <a className="app-brand" href="#content"><img src={brandMark} width="32" height="32" alt="" /><strong>Ordarc</strong></a>
            <p className="sidebar-label">记录</p>
            <div className="actions sidebar-actions">
              <button
                onClick={() => {
                  if (canLeave()) {
                    setDraft(blank());
                    setDirty(false);
                  }
                }}
              >
                新建记录
              </button>
              <button onClick={loadExample}>填入示例</button>
            </div>
            <button className="records-toggle" type="button" hidden={!compact} aria-expanded={recordsExpanded} aria-controls="record-browser" onClick={() => setRecordsExpanded(!recordsExpanded)}>记录与搜索（{items.length}）</button>
            <div id="record-browser" className="record-browser" hidden={compact && !recordsExpanded}>
            <label>
              <span className="search-caption">搜索记录 <kbd>Ctrl / ⌘ K</kbd></span>
              <input ref={search} type="search" aria-label="搜索记录" aria-keyshortcuts="Control+k Meta+k"
                onKeyDown={e => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Escape") { e.preventDefault(); setQuery(""); }
                  if (e.key === "Enter" && matches[0]) {
                    e.preventDefault();
                    open(matches[0].note, matches[0].hit);
                  }
                }}
                value={query}
                maxLength={100}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="标题、栏目或正文"
              />
            </label>
            <p className="muted" role="status">{query.trim() ? "找到 " + matches.length + " 条 · 回车打开首条" : items.length + " / 50 条记录"}</p>
            <div className="sidebar-records">
            {matches.map(({note:n, hit}) => (
                <button
                  className={
                    "record-item" + (n.id === draft.id ? " selected" : "")
                  }
                  key={n.id}
                  onClick={() => open(n, hit)}
                >
                  <strong>{n.title}</strong>
                  {hit && <span className="excerpt">
                    {hit.index > 12 && "…"}{n.notes.slice(Math.max(0,hit.index-12),hit.index)}
                    <mark>{hit[0]}</mark>{n.notes.slice(hit.index+hit[0].length,hit.index+hit[0].length+20)}
                    {hit.index+hit[0].length+20 < n.notes.length && "…"}
                  </span>}
                  <small>
                    {n.kind} · {new Date(n.at).toLocaleDateString("zh-CN")}
                  </small>
                </button>
              ))}
            {items.length > 0 && !matches.length ? <p className="muted">没有匹配的记录，请换个词或清空搜索。</p> : null}
            {!items.length ? (
              <p className="muted">还没有记录。从示例或一条新记录开始。</p>
            ) : null}
            </div>
            </div>
            <div className="sidebar-bottom"><a href="#help">使用说明</a></div>
          </aside>
        <div className="workspace-main">
          <header className="workspace-bar"><span>个人记录</span><button type="button" className="theme-toggle" aria-label={theme === "dark" ? "切换到浅色外观" : "切换到深色外观"} onClick={toggleTheme}>{theme === "dark"
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>}</button></header>
          <main id="content" tabIndex={-1}>

          <section className="note-purpose" aria-label="页面用途">
            <p>记录仅保存在当前浏览器。换设备前请先备份。</p>
            <span>命盘和问事请使用 Ordarc 正式工作台。</span>
          </section>
          {deleted && <div className="undo-bar">
            <span role="status">已删除「{deleted.note.title}」。刷新或再次删除前可恢复已保存版本。</span>
            <button id="undo-delete" onClick={undoDelete}>撤销删除</button>
          </div>}
          <div className="note-desk"><section className="note-editor" aria-label="编辑记录">
            <div className="editor-heading">
              <h1 id="record-title" tabIndex={-1}>{draft.title || "新记录"}</h1>
              <span>{dirty ? "尚未保存" : items.some((item) => item.id === draft.id) ? "已保存" : "新建"}</span>
            </div>
            <div className="note-meta">
            <label>
              标题
              <input
                value={draft.title}
                maxLength={100}
                onChange={(e) => edit({ title: e.target.value })}
              />
            </label>
            <label>
              栏目
              <select
                aria-label="栏目"
                value={draft.kind}
                onChange={(e) => edit({ kind: e.target.value })}
              >
                <option>研习</option>
                <option>问事</option>
                <option>命盘</option>
              </select>
            </label>
            </div>
            <label>
              记录正文
              <textarea ref={body}
                aria-label="记录正文"
                aria-describedby="note-length"
                rows={12}
                maxLength={20000}
                value={draft.notes}
                onChange={(e) => edit({ notes: e.target.value })}
                placeholder="写下资料来源、观察和下一步。"
              />
            </label>
            <p className="muted" id="note-length">
              {draft.notes.length.toLocaleString()} / 20,000 字符
            </p>
            <div className="actions editor-save-actions">
              <button
                className="primary"
                data-desktop-save="record"
                onClick={save}
                disabled={!dirty || !!initial.error}
              >
                保存记录
              </button>
              <button
                onClick={() =>
                  download(
                    JSON.stringify(
                      { version: 1, note: draft, summary },
                      null,
                      2,
                    ),
                    "ordarc-note.json",
                    "application/json",
                  )
                }
              >
                导出 JSON
              </button>
              <button
                onClick={() =>
                  download(
                    "# " +
                      draft.title +
                      "\n\n" +
                      draft.kind +
                      "\n\n" +
                      draft.notes,
                    "ordarc-note.md",
                    "text/markdown",
                  )
                }
              >
                导出 Markdown
              </button>
              <label className="import-button">
                导入记录
                <input
                  id="record-import"
                  type="file"
                  accept=".json,application/json"
                  disabled={importing}
                  aria-label="导入记录文件"
                  onChange={(e) => {
                    void importNote(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <button type="button" onClick={exportBackup} disabled={!!initial.error}>备份全部记录</button>
              {importing ? <button type="button" onClick={cancelImport}>取消导入</button> : null}
              {items.some((n) => n.id === draft.id) ? (
                <button className="delete-record"
                  onClick={() => {
                    if (window.confirm(dirty ? "删除这条本机记录并放弃未保存的编辑？" : "删除这条本机记录？建议先导出备份。")) {
                      try {
                        const index = items.findIndex(n=>n.id===draft.id);
                        persist(items.filter((n) => n.id !== draft.id));
                        setDeleted({note:items[index]!,index});
                        setDraft(blank());
                        setDirty(false);
                        setMessage("记录已删除。");
                      } catch (e) {
                        setMessage(String(e));
                      }
                    }
                  }}
                >
                  删除记录
                </button>
              ) : null}
            </div>
            {restorePlan && <section className="backup-preview" aria-labelledby="restore-title">
              <h3 id="restore-title" tabIndex={-1}>恢复备份</h3>
              <p>{restorePlan.add.length > 0 ? `${restorePlan.add.length} 条待恢复` : "没有待恢复的记录"}{restorePlan.skipped > 0 && `，跳过 ${restorePlan.skipped} 条相同记录`}。</p>
              {restorePlan.keepBoth && <p>有记录与现有内容冲突，两份都会保留。</p>}
              {restorePlan.add.length > 0 && <ul>{restorePlan.add.slice(0, 8).map(note=>
                <li key={note.id}>{note.kind} · {note.title || "未命名"}{note.versions.length > 0 && ` · ${note.versions.length} 个历史版本`}</li>
              )}</ul>}
              {restorePlan.add.length > 8 && <p>另有 {restorePlan.add.length - 8} 条。</p>}
              {items.length + restorePlan.add.length > noteLimit && <p>最多保存 50 条。请先备份并整理现有记录。</p>}
              <div className="actions">
                <button type="button" className="primary" onClick={restoreBackup}
                  disabled={!!initial.error || !restorePlan.add.length || items.length + restorePlan.add.length > noteLimit}>恢复{restorePlan.add.length > 0 && ` ${restorePlan.add.length} 条`}</button>
                <button type="button" onClick={cancelImport}>取消</button>
              </div>
            </section>}
            <p id="note-status" tabIndex={-1} role="status" aria-busy={importing}>{message}</p>
            </section><div className="inspector-wrap"><button className="inspector-toggle" aria-label="摘要、预览与旧版本" aria-expanded={inspectorExpanded} aria-controls="note-inspector" type="button" onClick={() => setInspectorExpanded(!inspectorExpanded)}>摘要、预览与旧版本</button><aside id="note-inspector" className="note-inspector" hidden={compact && !inspectorExpanded} aria-label="记录依据与版本"><section className="structured-note" aria-label="结构化记录">
              <h3 id="note-summary-heading" tabIndex={-1}>记录摘要</h3>
              <p className="muted">
                正文里以「材料：」「观察：」「下一步：」开头的内容会归到这里。
              </p>
              <div className="note-summary-grid">
                {(
                  [
                    { key: "sources", title: "资料来源" },
                    { key: "observations", title: "观察与问题" },
                    { key: "nextSteps", title: "下一步" },
                  ] as const
                ).map((group) => (
                  <article key={group.key}>
                    <h4>{group.title}</h4>
                    {summary[group.key].length ? (
                      <ul>
                        <SummaryLines lines={summary[group.key]} list />
                      </ul>
                    ) : (
                      <p className="muted">
                        未填写
                      </p>
                    )}
                  </article>
                ))}
              </div>
              {summary.paragraphs.length ? (
                <article>
                  <h4>其他记录</h4>
                  <SummaryLines lines={summary.paragraphs} list={false} />
                </article>
              ) : null}
            </section>
            <details>
              <summary>预览正文</summary>
              <article className="note-preview">
                {draft.notes || "正文为空。"}
              </article>
            </details>
            <details>
              <summary>旧版本（保留最近 10 次）</summary>
              {draft.versions.length ? (
                draft.versions.map((r, i) => (
                  <div className="revision" key={i}>
                    <span>{new Date(r.at).toLocaleString("zh-CN")}</span>
                    <button
                      onClick={() => {
                        if (canLeave()) edit({ notes: r.notes });
                      }}
                    >
                      载入为草稿
                    </button>
                    <button type="button" aria-expanded={compared === r}
                      onClick={() => setCompared(compared === r ? null : r)}>
                      {compared === r ? "收起对比" : "比较完整正文"}
                    </button>
                    {compared === r ? <VersionComparison previous={r.notes} current={draft.notes} /> : <p>{r.notes.slice(0, 120)}</p>}
                  </div>
                ))
              ) : (
                <p>首次保存后，再修改正文即可保留旧版本。</p>
              )}
            </details>
          </aside></div></div>
        <section id="help" className="help">
          <h2>使用说明</h2>
          <p>
            换浏览器或设备前先导出 JSON。导入的记录先作为草稿打开，检查后再保存。
          </p>
        </section>
          </main>
        </div>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <ProductBoundary fallback={<main className="recovery-panel" role="alert"><h1>页面未能显示</h1><p>已保存的浏览器记录仍保留。重新载入可能丢失未保存的编辑；请先保留当前标签页，再决定是否继续。</p><button type="button" onClick={() => { if (window.confirm('重新载入页面？未保存的编辑可能丢失。')) window.location.reload(); }}>重新载入</button></main>}><Demo /></ProductBoundary>,
);
