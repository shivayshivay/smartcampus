import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Library as LibraryIcon, 
  Book, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ChevronRight,
  Bookmark,
  BookOpen,
  Info
} from 'lucide-react';
import { api } from '../api';
import { format, addDays } from 'date-fns';

export const Library: React.FC = () => {
  const { profile } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [issuedBooks, setIssuedBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'browse' | 'issued'>('browse');

  useEffect(() => {
    const unsubBooks = api.library.subscribeBooks((data) => {
      setBooks(data || []);
    });

    let unsubIssued: (() => void) | undefined;
    if (profile) {
      unsubIssued = api.library.subscribeIssued((data) => {
        setIssuedBooks(data || []);
      });
    }

    return () => {
      unsubBooks();
      if (unsubIssued) unsubIssued();
    };
  }, [profile]);

  const filteredBooks = books.filter(b => b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Library</h2>
        <div className="flex bg-slate-100 p-1 rounded-2xl">
          <button 
            onClick={() => setTab('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${tab === 'browse' ? 'red-gradient text-white shadow-lg shadow-red-500/30' : 'text-slate-500'}`}
          >
            Browse
          </button>
          <button 
            onClick={() => setTab('issued')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${tab === 'issued' ? 'red-gradient text-white shadow-lg shadow-red-500/30' : 'text-slate-500'}`}
          >
            My Books
          </button>
        </div>
      </header>

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ef4444]/20 transition-all text-slate-900"
          />
        </div>
        <button className="p-4 glass-card rounded-2xl text-slate-400 shadow-sm">
          <Filter className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'browse' && (
          <motion.div
            key="browse"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 gap-4"
          >
            {filteredBooks.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center">
                  <Book className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">No books found.</p>
              </div>
            ) : (
              filteredBooks.map((book) => (
                <div key={book.id} className="glass-card p-5 rounded-3xl flex items-center justify-between group hover:bg-slate-50 transition-colors shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#ef4444]/10 flex items-center justify-center text-[#ef4444]">
                      <BookOpen className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-1 text-slate-900">{book.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{book.author}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-full ${book.availableCopies > 0 ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-[#ef4444] transition-colors">
                    <Bookmark className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'issued' && (
          <motion.div
            key="issued"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {issuedBooks.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center">
                  <LibraryIcon className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">You haven't issued any books yet.</p>
              </div>
            ) : (
              issuedBooks.map((issue) => {
                const book = books.find(b => b.id === issue.bookId);
                const isOverdue = new Date(issue.dueDate) < new Date();
                return (
                  <div key={issue.id} className="glass-card p-5 rounded-3xl flex flex-col gap-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{book?.title || 'Loading...'}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{book?.author}</p>
                        </div>
                      </div>
                      <div className={`p-2 rounded-xl ${isOverdue ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                        {isOverdue ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Due: {format(new Date(issue.dueDate), 'MMM d, yyyy')}</span>
                      </div>
                      <button className="text-xs font-bold text-[#ef4444] uppercase tracking-widest flex items-center gap-1">
                        Renew <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
