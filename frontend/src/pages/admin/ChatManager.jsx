import React, { useEffect, useState, useContext, useRef } from 'react';
import { MessageSquare, Send, Paperclip, Trash2, Archive, User } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { SocketContext } from '../../contexts/SocketContext';
import API from '../../services/api';

export default function ChatManager() {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [file, setFile] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = () => {
    API.get('/chat/admin/conversations').then((res) => {
      setConversations(res.data);
      if (res.data.length > 0 && !activeConv) {
        selectConversation(res.data[0]);
      }
    }).catch(() => {});
  };

  const selectConversation = (conv) => {
    setActiveConv(conv);
    API.get(`/chat/messages/${conv.id}`).then((res) => {
      setMessages(res.data);
    }).catch(() => {});
    if (socket) {
      socket.emit('join_conversation', conv.id);
    }
  };

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (activeConv && msg.conversationId === activeConv.id) {
        setMessages((prev) => [...prev, msg]);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    };
    socket.on('new_message', handleNewMessage);
    return () => socket.off('new_message', handleNewMessage);
  }, [socket, activeConv]);

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !file) || !activeConv) return;

    let attachmentUrl = null;
    if (file) {
      const formData = new FormData();
      formData.append('attachment', file);
      try {
        const uploadRes = await API.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (uploadRes.data?.files?.[0]) attachmentUrl = uploadRes.data.files[0].path;
      } catch (err) {}
    }

    const payload = {
      conversationId: activeConv.id,
      senderId: user.id,
      senderRole: user.role,
      text: inputText,
      attachmentUrl,
    };

    if (socket) socket.emit('send_message', payload);
    else await API.post('/chat/send', payload);

    setInputText('');
    setFile(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Real-Time Chat Manager</h1>
        <p className="text-xs text-textSecondary">Communicate live with registered clients and visitors</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px] bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        
        {/* Left Conversation List */}
        <div className="lg:col-span-4 border-r border-border flex flex-col bg-bg">
          <div className="p-4 border-b border-border font-bold text-xs text-text">
            Client Conversations ({conversations.length})
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {conversations.map((c) => {
              const isSelected = activeConv?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => selectConversation(c)}
                  className={`p-4 cursor-pointer transition-colors space-y-1 ${
                    isSelected ? 'bg-primary/10 border-l-4 border-primary' : 'hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-text text-xs">{c.client?.name || 'Client'}</span>
                    <span className="text-[9px] text-textSecondary">
                      {new Date(c.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <span className="text-[10px] text-textSecondary block">{c.client?.email}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Active Messenger */}
        {activeConv ? (
          <div className="lg:col-span-8 flex flex-col h-full bg-surface">
            
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                  {activeConv.client?.name?.charAt(0) || 'C'}
                </div>
                <div>
                  <h4 className="font-bold text-text text-xs">{activeConv.client?.name}</h4>
                  <span className="text-[10px] text-textSecondary">{activeConv.client?.email}</span>
                </div>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-bg">
              {messages.map((m) => {
                const isMine = m.senderId === user.id;
                return (
                  <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                      isMine ? 'bg-primary text-white rounded-br-none' : 'bg-surface border border-border text-text rounded-bl-none'
                    }`}>
                      <p>{m.text}</p>
                      {m.attachmentUrl && (
                        <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="mt-1 block text-[10px] underline text-accent">
                          Attachment
                        </a>
                      )}
                    </div>
                    <span className="text-[9px] text-textSecondary mt-0.5 px-1">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-3 border-t border-border flex items-center space-x-2">
              <label className="p-2 text-textSecondary hover:text-text cursor-pointer">
                <Paperclip className="w-4 h-4" />
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
              </label>

              <input
                type="text"
                placeholder={file ? file.name : 'Type admin response...'}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-bg border border-border rounded-xl px-3 py-2 text-xs text-text focus:outline-none focus:border-primary"
              />

              <button type="submit" className="p-2 rounded-xl bg-primary text-white hover:opacity-90">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="lg:col-span-8 flex items-center justify-center text-xs text-textSecondary">
            Select a client conversation on the left to start chatting.
          </div>
        )}

      </div>
    </div>
  );
}
