"use client";

import React, { useState, useEffect } from "react";

// Types
interface User {
  name: string;
  email: string;
  password?: string;
}

interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  userEmail: string;
  date: string;
}

export default function NoteSphere() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });

  // App State
  const [notes, setNotes] = useState<Note[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [noteForm, setNoteForm] = useState({
    id: 0,
    title: "",
    content: "",
    category: "Pekerjaan",
  });

  // Initialization
  useEffect(() => {
    const session = localStorage.getItem("noteSession");
    if (session) {
      const user = JSON.parse(session);
      setCurrentUser(user);
      setIsLoggedIn(true);
      loadNotes(user.email);
    }
  }, []);

  const loadNotes = (email: string) => {
    const allNotes = JSON.parse(localStorage.getItem("notes") || "[]");
    setNotes(allNotes.filter((n: Note) => n.userEmail === email));
  };

  // Auth Handlers
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (authMode === "register") {
      users.push(authForm);
      localStorage.setItem("users", JSON.stringify(users));
      alert("Registrasi berhasil! Silakan login.");
      setAuthMode("login");
    } else {
      const user = users.find(
        (u: User) => u.email === authForm.email && u.password === authForm.password
      );
      if (user) {
        setCurrentUser(user);
        setIsLoggedIn(true);
        localStorage.setItem("noteSession", JSON.stringify(user));
        loadNotes(user.email);
      } else {
        alert("Email atau password salah!");
      }
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem("noteSession");
  };

  // Note Handlers
  const saveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    let allNotes = JSON.parse(localStorage.getItem("notes") || "[]");
    const today = new Date().toLocaleDateString("id-ID");

    if (isEditing) {
      allNotes = allNotes.map((n: Note) =>
        n.id === noteForm.id ? { ...noteForm, date: today, userEmail: currentUser.email } : n
      );
    } else {
      const newNote: Note = {
        ...noteForm,
        id: Date.now(),
        userEmail: currentUser.email,
        date: today,
      };
      allNotes.push(newNote);
    }

    localStorage.setItem("notes", JSON.stringify(allNotes));
    loadNotes(currentUser.email);
    setShowModal(false);
  };

  const deleteNote = (id: number) => {
    if (window.confirm("Hapus tugas ini?") && currentUser) {
      let allNotes = JSON.parse(localStorage.getItem("notes") || "[]");
      allNotes = allNotes.filter((n: Note) => n.id !== id);
      localStorage.setItem("notes", JSON.stringify(allNotes));
      loadNotes(currentUser.email);
    }
  };

  const openEditModal = (note: Note) => {
    setIsEditing(true);
    setNoteForm({ id: note.id, title: note.title, content: note.content, category: note.category });
    setShowModal(true);
  };

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-icons-round text-indigo-600 text-3xl">event_note</span>
            <span className="text-xl font-bold tracking-tight text-slate-900">NoteSphere</span>
          </div>

          {isLoggedIn && (
            <div className="flex items-center gap-4">
              <span className="hidden md:block text-sm text-slate-600">
                Halo, <strong>{currentUser?.name}</strong>
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-1 text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition"
              >
                <span className="material-icons-round text-sm">logout</span>
                <span className="text-sm font-semibold">Keluar</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!isLoggedIn ? (
          /* Auth Section */
          <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">
                {authMode === "login" ? "Selamat Datang Kembali" : "Buat Akun Baru"}
              </h2>
              <p className="text-slate-500 text-sm mt-2">Kelola produktivitas Anda dalam satu dasbor.</p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition transform active:scale-95"
              >
                {authMode === "login" ? "Masuk" : "Daftar Sekarang"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                className="text-sm text-indigo-600 font-medium hover:underline"
              >
                {authMode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Login"}
              </button>
            </div>
          </div>
        ) : (
          /* Dashboard Section */
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Daftar Tugas</h1>
                <p className="text-slate-500">Anda memiliki {notes.length} tugas aktif hari ini.</p>
              </div>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setNoteForm({ id: 0, title: "", content: "", category: "Pekerjaan" });
                  setShowModal(true);
                }}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 shadow-lg transition"
              >
                <span className="material-icons-round">add</span>
                <span className="font-semibold">Tambah Tugas</span>
              </button>
            </div>

            {notes.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <span className="material-icons-round text-6xl text-slate-300">inventory_2</span>
                <p className="mt-4 text-slate-500 font-medium">Belum ada tugas. Mulai susun hari Anda!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase rounded-full tracking-wider">
                        {note.category}
                      </span>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => openEditModal(note)} className="text-slate-400 hover:text-blue-500 transition">
                          <span className="material-icons-round text-xl">edit</span>
                        </button>
                        <button onClick={() => deleteNote(note.id)} className="text-slate-400 hover:text-red-500 transition">
                          <span className="material-icons-round text-xl">delete</span>
                        </button>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold mb-2 text-slate-800">{note.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{note.content}</p>
                    <div className="mt-6 pt-4 border-t border-slate-50 flex items-center gap-2 text-slate-400">
                      <span className="material-icons-round text-sm">schedule</span>
                      <span className="text-[10px] font-medium">{note.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold">{isEditing ? "Edit Tugas" : "Tambah Tugas Baru"}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <span className="material-icons-round">close</span>
              </button>
            </div>
            <form onSubmit={saveNote} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Judul Tugas</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Kategori</label>
                <select
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  value={noteForm.category}
                  onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value })}
                >
                  <option value="Pekerjaan">Pekerjaan</option>
                  <option value="Pribadi">Pribadi</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Detail Deskripsi</label>
                <textarea
                  rows={4}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl hover:bg-indigo-700 transition"
              >
                {isEditing ? "Simpan Perubahan" : "Buat Tugas"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}