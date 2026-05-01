import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Send, 
  Search, 
  ChevronLeft, 
  MoreVertical, 
  Phone, 
  Video,
  Check,
  CheckCheck,
  Clock,
  Loader2
} from 'lucide-react';
import { api } from '../api';
import { format } from 'date-fns';

export const Chat: React.FC = () => {
  const { profile } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;

    const fetchContacts = async () => {
      try {
        const data = await api.chat.getContacts();
        setContacts(data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchContacts();
  }, [profile]);

  useEffect(() => {
    if (!profile || !selectedContact) return;

    const unsubscribe = api.chat.subscribeMessages(selectedContact.uid, (msgs) => {
      setMessages(msgs);
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [profile, selectedContact]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile || !selectedContact) return;

    const text = newMessage;
    setNewMessage('');
    try {
      await api.chat.sendMessage(selectedContact.uid, text);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
      <AnimatePresence mode="wait">
        {!selectedContact ? (
          <motion.div
            key="contacts"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search contacts..."
                className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ef4444]/20 transition-all text-slate-900"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
              {contacts.map((contact) => (
                <button
                  key={contact.uid}
                  onClick={() => setSelectedContact(contact)}
                  className="w-full flex items-center gap-4 p-4 glass-card rounded-3xl hover:bg-slate-50 transition-colors group shadow-sm"
                >
                  <div className="relative">
                    <img 
                      src={contact.photoUrl || `https://ui-avatars.com/api/?name=${contact.name}&background=ef4444&color=fff`} 
                      alt={contact.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-sm text-slate-900">{contact.name}</h4>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">12:45 PM</span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1 font-medium">Hey, I had a question about the assignment...</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col h-full"
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 glass-card rounded-3xl mb-4 shadow-sm">
              <div className="flex items-center gap-3">
                <button onClick={() => setSelectedContact(null)} className="p-1">
                  <ChevronLeft className="w-6 h-6 text-slate-400" />
                </button>
                <img 
                  src={selectedContact.photoUrl || `https://ui-avatars.com/api/?name=${selectedContact.name}&background=ef4444&color=fff`} 
                  alt={selectedContact.name}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{selectedContact.name}</h4>
                  <span className="text-[10px] font-bold text-[#ef4444] uppercase tracking-widest">Online</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-xl hover:bg-slate-50 text-slate-400"><Phone className="w-5 h-5" /></button>
                <button className="p-2 rounded-xl hover:bg-slate-50 text-slate-400"><Video className="w-5 h-5" /></button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-2 space-y-4 mb-4 scrollbar-hide">
              {messages.map((msg, idx) => {
                const isMe = msg.senderId === profile?.uid;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-3xl shadow-sm ${isMe ? 'red-gradient text-white rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'}`}>
                      <p className="text-sm leading-relaxed font-medium">{msg.content}</p>
                      <div className={`flex items-center gap-1 mt-2 text-[10px] ${isMe ? 'text-white/60' : 'text-slate-400'} font-bold uppercase`}>
                        {msg.timestamp ? format(msg.timestamp.toDate ? msg.timestamp.toDate() : new Date(msg.timestamp), 'h:mm a') : '...'}
                        {isMe && (msg.read ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />)}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="flex items-center gap-3 p-2 glass-card rounded-3xl shadow-sm">
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-3 bg-transparent focus:outline-none text-sm text-slate-900"
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="p-3 red-gradient rounded-2xl shadow-lg shadow-red-500/30 disabled:opacity-50 transition-all active:scale-95 text-white"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
