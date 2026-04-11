'use client';

import { useState, useEffect } from 'react';

type Note = {
  id: string;
  text: string;
  date: string;
};

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [inputText, setInputText] = useState('');

  // Load notes from localStorage on initial render
  useEffect(() => {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newNote: Note = {
      id: crypto.randomUUID(),
      text: inputText,
      date: new Date().toLocaleDateString(),
    };

    setNotes([newNote, ...notes]);
    setInputText('');
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((note) => note.id !== id));
  };

  return (
    <main className="min-h-screen max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">My Notes</h1>

      <form onSubmit={addNote} className="mb-8 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Write a new note..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add
        </button>
      </form>

      <div className="grid gap-4">
        {notes.length === 0 ? (
          <p className="text-center text-gray-500">No notes yet. Add one above!</p>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="p-4 border rounded-lg flex justify-between items-start shadow-sm bg-white text-black"
            >
              <div>
                <p className="whitespace-pre-wrap">{note.text}</p>
                <p className="text-xs text-gray-500 mt-2">{note.date}</p>
              </div>
              <button
                onClick={() => deleteNote(note.id)}
                className="text-red-500 hover:text-red-700 p-1"
                aria-label="Delete note"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
