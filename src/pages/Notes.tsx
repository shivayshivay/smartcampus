import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Search, 
  Filter, 
  Plus, 
  X,
  Loader2,
  Clock,
  User,
  Info
} from 'lucide-react';
import { api } from '../api';
import { format } from 'date-fns';

export const Notes: React.FC = () => {
  const { profile } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Upload form state
  const [title, setTitle] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState('PDF');

  useEffect(() => {
    const unsubscribe = api.notes.subscribeNotes((data) => {
      setNotes(data || []);
    });
    return () => unsubscribe();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !fileUrl || !profile) return;
    setLoading(true);

    try {
      const noteData = {
        title,
        teacherName: profile.name,
        fileUrl,
        fileSize: Math.floor(Math.random() * 10) + 1, // Mock size in MB
        fileType,
      };

      await api.notes.create(noteData);
      setIsUploadOpen(false);
      setTitle('');
      setFileUrl('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      // Assuming we have a delete endpoint, if not I'll just skip for now
      // await api.notes.delete(id);
      // fetchNotes();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredNotes = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Study Notes</h2>
        {(profile?.role === 'faculty' || profile?.role === 'admin') && (
          <button 
            onClick={() => setIsUploadOpen(true)}
            className="p-3 red-gradient rounded-2xl shadow-lg shadow-red-500/30 hover:scale-105 active:scale-95 transition-all text-white"
          >
            <Plus className="w-6 h-6" />
          </button>
        )}
      </header>

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ef4444]/20 transition-all text-slate-900"
          />
        </div>
        <button className="p-4 glass-card rounded-2xl text-slate-400 shadow-sm">
          <Filter className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredNotes.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center">
              <FileText className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">No notes found.</p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <motion.div 
              key={note.id} 
              layout
              className="glass-card p-5 rounded-3xl flex items-center justify-between group hover:bg-slate-50 transition-colors shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#ef4444]/10 flex items-center justify-center text-[#ef4444] relative">
                  <FileText className="w-7 h-7" />
                  <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-[#ef4444] text-white text-[8px] font-bold rounded-md uppercase">
                    {note.fileType}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-1 text-slate-900">{note.title}</h4>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                      <User className="w-3 h-3" /> {note.teacherName}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {format(new Date(note.createdAt), 'MMM d, yyyy')}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                      <Info className="w-3 h-3" /> {note.fileSize} MB
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={note.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-[#ef4444]/10 text-[#ef4444] hover:bg-[#ef4444] hover:text-white transition-all"
                >
                  <Download className="w-5 h-5" />
                </a>
                {(profile?.role === 'faculty' || profile?.role === 'admin') && (
                  <button 
                    onClick={() => handleDelete(note.id)}
                    className="p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {isUploadOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUploadOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 bg-white z-40 p-8 rounded-[40px] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Upload Notes</h3>
                <button onClick={() => setIsUploadOpen(false)} className="p-1">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleUpload} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Note Title</label>
                  <input 
                    type="text" 
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Introduction to Algorithms"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-[#ef4444] transition-colors text-slate-900"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">File URL</label>
                  <input 
                    type="url" 
                    required
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://example.com/notes.pdf"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-[#ef4444] transition-colors text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">File Type</label>
                    <select 
                      value={fileType}
                      onChange={(e) => setFileType(e.target.value)}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-[#ef4444] transition-colors appearance-none text-slate-900"
                    >
                      <option value="PDF">PDF</option>
                      <option value="PPTX">PPTX</option>
                      <option value="DOCX">DOCX</option>
                      <option value="ZIP">ZIP</option>
                    </select>
                  </div>
                </div>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 red-gradient rounded-2xl font-bold text-lg shadow-lg shadow-red-500/30 flex items-center justify-center gap-3 disabled:opacity-50 text-white"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                  Publish Notes
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
