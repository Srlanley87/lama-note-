'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Note } from '../../page';

const COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'purple', label: 'Gojo',   hex: '#8b5cf6' },
  { id: 'red',    label: 'Sukuna', hex: '#ef4444' },
  { id: 'blue',   label: 'Megumi', hex: '#3b82f6' },
  { id: 'gold',   label: 'Nanami', hex: '#f59e0b' },
  { id: 'teal',   label: 'Nobara', hex: '#14b8a6' },
  { id: 'pink',   label: 'Maki',   hex: '#ec4899' },
];

export default function EditNotePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle]       = useState('');
  const [content, setContent]   = useState('');
  const [tags, setTags]         = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [color, setColor]       = useState('purple');
  const [pinned, setPinned]     = useState(false);
  const [createdAt, setCreatedAt] = useState('');
  const [savedAt, setSavedAt]   = useState<Date | null>(null);
  const [dirty, setDirty]       = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [mounted, setMounted]   = useState(false);

  const accent = COLORS.find(c => c.id === color)?.hex ?? '#8b5cf6';

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  // Load existing note
  useEffect(() => {
    setMounted(true);
    const notes: Note[] = JSON.parse(localStorage.getItem('jjk-notes') ?? '[]');
    const note = notes.find(n => n.id === params.id);
    if (!note) { setNotFound(true); return; }
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags);
    setColor(note.color);
    setPinned(note.pinned);
    setCreatedAt(note.createdAt);
    setDirty(false);
  }, [params.id]);

  const save = useCallback(() => {
    const notes: Note[] = JSON.parse(localStorage.getItem('jjk-notes') ?? '[]');
    const updated = notes.map(n =>
      n.id === params.id
        ? { ...n, title: title.trim(), content, tags, color, pinned, updatedAt: new Date().toISOString() }
        : n
    );
    localStorage.setItem('jjk-notes', JSON.stringify(updated));
    setSavedAt(new Date());
    setDirty(false);
  }, [params.id, title, content, tags, color, pinned]);

  const deleteNote = () => {
    const notes: Note[] = JSON.parse(localStorage.getItem('jjk-notes') ?? '[]');
    localStorage.setItem('jjk-notes', JSON.stringify(notes.filter(n => n.id !== params.id)));
    router.push('/');
  };

  // Ctrl+S / Cmd+S
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [save]);

  useEffect(() => { if (mounted) setDirty(true); }, [title, content, tags, color, pinned]); // eslint-disable-line react-hooks/exhaustive-deps

  const insertFormat = (prefix: string, suffix = '') => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end   = ta.selectionEnd;
    const sel   = content.slice(start, end);
    const next  = content.slice(0, start) + prefix + sel + suffix + content.slice(end);
    setContent(next);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
    tagInputRef.current?.focus();
  };

  const removeTag = (t: string) => setTags(tags.filter(x => x !== t));

  if (!mounted) return null;

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: 'var(--bg)' }}>
        <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-cinzel), serif', color: '#ef4444' }}>
          Note not found
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 rounded-lg text-sm font-semibold"
          style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}
        >
          ← Back to notes
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* ── Topbar ── */}
      <header
        className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-3 border-b"
        style={{
          background: 'rgba(7,5,15,0.9)',
          backdropFilter: 'blur(12px)',
          borderColor: 'var(--border)',
        }}
      >
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-all hover:scale-[1.03]"
          style={{
            color: 'var(--text-dim)',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = accent)}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
        >
          ← Back
        </button>

        <div className="hidden sm:flex flex-col items-center">
          <span
            className="text-xs font-bold tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-cinzel), serif', color: accent }}
          >
            Edit Cursed Note
          </span>
          {createdAt && (
            <span className="text-[10px]" style={{ color: 'var(--text-dim)' }}>
              Created {new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {dirty && (
            <span className="text-xs hidden sm:block" style={{ color: 'var(--text-dim)' }}>Unsaved changes</span>
          )}
          {savedAt && !dirty && (
            <span className="text-xs hidden sm:block" style={{ color: '#14b8a6' }}>✓ Saved</span>
          )}
          <button
            onClick={deleteNote}
            title="Delete note"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:scale-[1.03]"
            style={{
              color: '#ef444499',
              background: '#ef444418',
              border: '1px solid #ef444430',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = '#ef444455'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#ef444499'; e.currentTarget.style.borderColor = '#ef444430'; }}
          >
            Delete
          </button>
          <button
            onClick={save}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-semibold text-sm transition-all hover:scale-[1.03] active:scale-100"
            style={{
              background: `linear-gradient(135deg, ${accent}cc, ${accent}99)`,
              color: '#fff',
              border: `1px solid ${accent}55`,
              boxShadow: `0 0 18px ${accent}44`,
            }}
          >
            ✦ Save <span className="hidden sm:inline text-xs opacity-70">(Ctrl+S)</span>
          </button>
        </div>
      </header>

      {/* ── Editor body ── */}
      <div className="flex-1 max-w-3xl w-full mx-auto px-5 py-8 flex flex-col gap-5">

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Note title…"
          className="w-full bg-transparent text-2xl sm:text-3xl font-black leading-tight border-b pb-3"
          style={{
            fontFamily: 'var(--font-cinzel), serif',
            color: 'var(--text)',
            borderColor: 'var(--border)',
            outline: 'none',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = accent)}
          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
        />

        {/* Formatting toolbar */}
        <div
          className="flex flex-wrap items-center gap-1 px-3 py-2 rounded-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          {[
            { label: 'B',  title: 'Bold',     action: () => insertFormat('**', '**') },
            { label: 'I',  title: 'Italic',   action: () => insertFormat('_', '_') },
            { label: 'H',  title: 'Heading',  action: () => insertFormat('## ') },
            { label: '≡',  title: 'List item',action: () => insertFormat('• ') },
            { label: '""', title: 'Quote',    action: () => insertFormat('> ') },
            { label: '—',  title: 'Divider',  action: () => insertFormat('\n---\n') },
            { label: '`',  title: 'Code',     action: () => insertFormat('`', '`') },
          ].map(btn => (
            <button
              key={btn.label}
              title={btn.title}
              onClick={btn.action}
              className="px-2.5 py-1 rounded-md text-sm font-mono font-semibold transition-all hover:scale-105"
              style={{ color: 'var(--text-dim)', background: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.color = accent; e.currentTarget.style.background = `${accent}18`; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-dim)'; e.currentTarget.style.background = 'transparent'; }}
            >
              {btn.label}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
              {wordCount}w · {charCount}c
            </span>
          </div>
        </div>

        {/* Content textarea */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Start writing your cursed note…&#10;&#10;Use the toolbar above for formatting."
          className="flex-1 w-full min-h-64 p-4 rounded-xl text-sm leading-relaxed transition-all"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
            outline: 'none',
            fontFamily: 'inherit',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = `${accent}66`)}
          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          rows={14}
        />

        {/* ── Bottom controls ── */}
        <div
          className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          {/* Tags */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--text-dim)' }}>
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-1">
              {tags.map(t => (
                <span
                  key={t}
                  className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: `${accent}20`, color: accent, border: `1px solid ${accent}40` }}
                >
                  {t}
                  <button onClick={() => removeTag(t)} className="hover:opacity-70 ml-0.5">✕</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                ref={tagInputRef}
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(); } }}
                placeholder="Add tag…"
                className="flex-1 text-xs px-3 py-1.5 rounded-lg"
                style={{
                  background: 'var(--surface-hover)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  outline: 'none',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = `${accent}66`)}
                onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              />
              <button
                onClick={addTag}
                className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all hover:opacity-90"
                style={{ background: `${accent}30`, color: accent, border: `1px solid ${accent}40` }}
              >
                + Add
              </button>
            </div>
          </div>

          {/* Color + Pin */}
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs font-bold tracking-widest uppercase" style={{ color: 'var(--text-dim)' }}>
                Character Theme
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {COLORS.map(c => (
                  <button
                    key={c.id}
                    title={c.label}
                    onClick={() => setColor(c.id)}
                    className="flex flex-col items-center gap-0.5"
                  >
                    <div
                      className="w-6 h-6 rounded-full transition-all"
                      style={{
                        background: c.hex,
                        boxShadow: color === c.id ? `0 0 10px ${c.hex}, 0 0 20px ${c.hex}66` : 'none',
                        transform: color === c.id ? 'scale(1.25)' : 'scale(1)',
                        border: color === c.id ? '2px solid #fff' : '2px solid transparent',
                      }}
                    />
                    <span
                      className="text-[9px] font-medium leading-none"
                      style={{ color: color === c.id ? c.hex : 'var(--text-dim)' }}
                    >
                      {c.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setPinned(p => !p)}
              className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg w-fit transition-all hover:scale-[1.02]"
              style={{
                background: pinned ? `${accent}20` : 'var(--surface-hover)',
                color: pinned ? accent : 'var(--text-dim)',
                border: `1px solid ${pinned ? `${accent}50` : 'var(--border)'}`,
              }}
            >
              {pinned ? '📌' : '📍'} {pinned ? 'Pinned' : 'Pin note'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
