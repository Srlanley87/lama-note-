'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  color: string;
  pinned: boolean;
};

const COLORS: Record<string, string> = {
  purple: '#8b5cf6',
  red:    '#ef4444',
  blue:   '#3b82f6',
  gold:   '#f59e0b',
  teal:   '#14b8a6',
  pink:   '#ec4899',
};

function EyeLogo() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 flex-shrink-0" aria-hidden="true">
      <ellipse cx="24" cy="24" rx="21" ry="13"
        fill="none" stroke="rgba(139,92,246,0.35)" strokeWidth="1" />
      <path d="M3 24 Q24 7 45 24 Q24 41 3 24Z"
        fill="rgba(139,92,246,0.06)" stroke="#8b5cf6" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="9" fill="none" stroke="#8b5cf6" strokeWidth="1.2" opacity="0.65" />
      <circle cx="24" cy="24" r="5.5" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" strokeWidth="0.8" />
      <circle cx="24" cy="24" r="3" fill="#8b5cf6" />
      <circle cx="22.2" cy="22.2" r="1.1" fill="#c4b5fd" opacity="0.9" />
    </svg>
  );
}

function NoteCard({
  note,
  onClick,
  onDelete,
  onTogglePin,
  style,
}: {
  note: Note;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onTogglePin: (e: React.MouseEvent) => void;
  style?: React.CSSProperties;
}) {
  const accent = COLORS[note.color] ?? COLORS.purple;
  const preview = note.content.slice(0, 110) + (note.content.length > 110 ? '…' : '');
  const wordCount = note.content.trim() ? note.content.trim().split(/\s+/).length : 0;

  return (
    <div
      onClick={onClick}
      className="fade-up group relative flex flex-col gap-2 p-4 rounded-xl cursor-pointer transition-all duration-200"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderLeft: `3px solid ${accent}`,
        boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
        ...style,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.background = 'var(--surface-hover)';
        (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 24px rgba(0,0,0,0.5), 0 0 20px ${accent}22`;
        (e.currentTarget as HTMLElement).style.borderColor = `${accent}55`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.background = 'var(--surface)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.4)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLElement).style.borderLeftColor = accent;
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 items-center min-w-0">
          {note.pinned && (
            <span style={{ color: accent }} className="text-xs font-bold tracking-widest uppercase">
              📌
            </span>
          )}
          {note.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: `${accent}20`, color: accent, border: `1px solid ${accent}40` }}
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={onTogglePin}
            title={note.pinned ? 'Unpin' : 'Pin'}
            className="p-1 rounded transition-colors"
            style={{ color: 'var(--text-dim)' }}
            onMouseEnter={e => (e.currentTarget.style.color = accent)}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
          >
            {note.pinned ? '📌' : '📍'}
          </button>
          <button
            onClick={onDelete}
            title="Delete note"
            className="p-1 rounded transition-colors text-red-500 hover:text-red-400"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Title */}
      <h3
        className="font-bold text-base leading-snug truncate"
        style={{ color: note.title ? 'var(--text)' : 'var(--text-dim)', fontFamily: note.title ? 'var(--font-cinzel), serif' : 'inherit' }}
      >
        {note.title || 'Untitled Note'}
      </h3>

      {/* Preview */}
      {preview && (
        <p className="text-sm leading-relaxed whitespace-pre-wrap line-clamp-3" style={{ color: 'var(--text-dim)' }}>
          {preview}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-1">
        <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
          {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
        {wordCount > 0 && (
          <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('jjk-notes');
    if (saved) setNotes(JSON.parse(saved));
  }, []);

  const deleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    localStorage.setItem('jjk-notes', JSON.stringify(updated));
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n);
    setNotes(updated);
    localStorage.setItem('jjk-notes', JSON.stringify(updated));
  };

  const filtered = notes.filter(n => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some(t => t.toLowerCase().includes(q))
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const pinnedNotes = sorted.filter(n => n.pinned);
  const unpinnedNotes = sorted.filter(n => !n.pinned);

  if (!mounted) return null;

  return (
    <div className="min-h-screen pb-20">
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-10 border-b"
        style={{
          background: 'rgba(7,5,15,0.85)',
          backdropFilter: 'blur(12px)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full blur-md"
                style={{ background: 'rgba(139,92,246,0.35)' }}
              />
              <EyeLogo />
            </div>
            <div>
              <h1
                className="text-xl font-black tracking-widest uppercase"
                style={{
                  fontFamily: 'var(--font-cinzel), serif',
                  background: 'linear-gradient(90deg, #a78bfa, #8b5cf6, #4f46e5)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Cursed Notes
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                呪いのノート <span className="mx-1">·</span> Where sorcerers keep their secrets
              </p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
              {notes.length} {notes.length === 1 ? 'note' : 'notes'} stored
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 pt-8">
        {/* ── Search + New Note ── */}
        <div className="flex gap-3 mb-8">
          <div className="relative flex-1">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
              style={{ color: 'var(--text-dim)' }}
            >
              ⌕
            </span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search cursed notes…"
              className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm transition-all"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                outline: 'none',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(139,92,246,0.5)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            />
          </div>

          <button
            onClick={() => router.push('/note/new')}
            className="glow-pulse flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.03] active:scale-100"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              color: '#fff',
              border: '1px solid rgba(139,92,246,0.5)',
              whiteSpace: 'nowrap',
            }}
          >
            <span className="text-base">✦</span> New Note
          </button>
        </div>

        {/* ── Notes ── */}
        {notes.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 gap-6 text-center fade-up">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full blur-2xl"
                style={{ background: 'rgba(139,92,246,0.2)', transform: 'scale(1.5)' }}
              />
              <EyeLogo />
            </div>
            <div>
              <p
                className="text-xl font-bold mb-2"
                style={{ fontFamily: 'var(--font-cinzel), serif', color: '#a78bfa' }}
              >
                No Cursed Notes Yet
              </p>
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
                The cursed energy awaits. Create your first note to begin.
              </p>
            </div>
            <button
              onClick={() => router.push('/note/new')}
              className="px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                color: '#fff',
              }}
            >
              ✦ Open Domain Expansion
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center py-16 text-sm" style={{ color: 'var(--text-dim)' }}>
            No notes match &ldquo;{search}&rdquo;
          </p>
        ) : (
          <>
            {/* Pinned */}
            {pinnedNotes.length > 0 && (
              <section className="mb-8">
                <h2
                  className="text-xs font-bold tracking-widest uppercase mb-3"
                  style={{ color: 'var(--text-dim)' }}
                >
                  📌 Pinned
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {pinnedNotes.map((note, i) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      style={{ animationDelay: `${i * 50}ms` }}
                      onClick={() => router.push(`/note/${note.id}`)}
                      onDelete={e => deleteNote(note.id, e)}
                      onTogglePin={e => togglePin(note.id, e)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* All / remaining */}
            {unpinnedNotes.length > 0 && (
              <section>
                {pinnedNotes.length > 0 && (
                  <h2
                    className="text-xs font-bold tracking-widest uppercase mb-3"
                    style={{ color: 'var(--text-dim)' }}
                  >
                    All Notes
                  </h2>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  {unpinnedNotes.map((note, i) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      style={{ animationDelay: `${i * 50}ms` }}
                      onClick={() => router.push(`/note/${note.id}`)}
                      onDelete={e => deleteNote(note.id, e)}
                      onTogglePin={e => togglePin(note.id, e)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
