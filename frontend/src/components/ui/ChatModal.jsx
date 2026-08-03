import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, MessageCircle } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export default function ChatModal({ isOpen, onClose, itemId, otherUser, itemTitle }) {
  const { user } = useAuth();
  const { socket } = useNotifications();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && itemId && otherUser?._id) {
      fetchChatHistory();

      // Join specific room for direct messaging on item
      if (socket) {
        socket.emit('join_chat_room', { itemId, userId: user._id });
        socket.emit('join_chat_room', { itemId, userId: otherUser._id });

        const handleNewMessage = (msg) => {
          setMessages((prev) => [...prev, msg]);
        };

        socket.on('new_message', handleNewMessage);

        return () => {
          socket.off('new_message', handleNewMessage);
        };
      }
    }
  }, [isOpen, itemId, otherUser, socket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchChatHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/messages/${itemId}/${otherUser._id}`);
      if (res.data.success) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.error('Fetch chat history error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axios.post('/api/messages', {
        itemId,
        receiverId: otherUser._id,
        content: text,
      });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setText('');
      }
    } catch (err) {
      console.error('Send message error:', err);
    }
  };

  if (!otherUser) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-lg glass-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col h-[550px]"
          >
            {/* Header */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/30"
                />
                <div className="text-left">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    {otherUser.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[250px]">
                    Discussing: {itemTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-2 text-slate-400">
                  <MessageCircle className="w-6 h-6 animate-pulse" />
                  <span className="text-xs">Loading chat history...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-1">
                  <MessageCircle className="w-8 h-8 opacity-45" />
                  <span className="text-sm font-medium">No messages yet</span>
                  <span className="text-[10px]">Start the conversation below!</span>
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.sender._id === user._id || msg.sender === user._id;
                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                          isOwn
                            ? 'bg-brand-600 text-white rounded-br-none'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/50 dark:border-slate-700/50'
                        }`}
                      >
                        <p className="leading-relaxed break-words">{msg.content}</p>
                        <span
                          className={`text-[9px] block mt-1 text-right ${
                            isOwn ? 'text-white/60' : 'text-slate-400'
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollRef} />
            </div>

            {/* Message Input Footer */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-slate-100 dark:bg-slate-800 border-0 focus:ring-2 focus:ring-brand-500 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow disabled:opacity-40 disabled:hover:bg-brand-600 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
