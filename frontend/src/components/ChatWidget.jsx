import React, { useState, useEffect, useContext, useRef } from 'react';
import { MessageSquare, X, Send, Paperclip, User, Bot } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { SocketContext } from '../contexts/SocketContext';
import API from '../services/api';

export default function ChatWidget() {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);

  const [isOpen, setIsOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      API.get('/chat/conversation')
        .then((res) => {
          setConversation(res.data);
          if (res.data && res.data.id) {
            API.get(`/chat/messages/${res.data.id}`).then((mRes) => {
              setMessages(mRes.data);
            });
            if (socket) {
              socket.emit('join_conversation', res.data.id);
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen, user, socket]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };

    socket.on('new_message', handleNewMessage);
    return () => socket.off('new_message', handleNewMessage);
  }, [socket]);

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedFile) || !conversation) return;

    let attachmentUrl = null;
    if (selectedFile) {
      const formData = new FormData();
      formData.append('attachment', selectedFile);
      try {
        const uploadRes = await API.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (uploadRes.data && uploadRes.data.files && uploadRes.data.files[0]) {
          attachmentUrl = uploadRes.data.files[0].path;
        }
      } catch (err) {}
    }

    const payload = {
      conversationId: conversation.id,
      senderId: user.id,
      senderRole: user.role,
      text: inputText,
      attachmentUrl,
    };

    if (socket) {
      socket.emit('send_message', payload);
    } else {
      await API.post('/chat/send', payload);
    }

    setInputText('');
    setSelectedFile(null);
  };

  if (!user) return null; // Chat available for logged in accounts

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform duration-300 relative group"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
        </button>
      ) : (
        <div className="w-80 sm:w-96 h-[480px] rounded-2xl bg-surface border border-border shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
          
          {/* Header */}
          <div className="p-4 bg-primary text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                S
              </div>
              <div>
                <h4 className="font-bold text-sm">Chat with Sayif</h4>
                <span className="text-[10px] text-white/80">Online & Ready to help</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-bg">
            {messages.length === 0 ? (
              <div className="text-center text-textSecondary text-xs py-8">
                <Bot className="w-8 h-8 mx-auto mb-2 text-primary opacity-50" />
                <p>Hello {user.name}! Send a message to start conversing with Sayif directly.</p>
              </div>
            ) : (
              messages.map((m) => {
                const isMine = m.senderId === user.id;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                        isMine
                          ? 'bg-primary text-white rounded-br-none'
                          : 'bg-surface border border-border text-text rounded-bl-none'
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.attachmentUrl && (
                        <a
                          href={m.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-[10px] underline text-accent"
                        >
                          View Attachment
                        </a>
                      )}
                    </div>
                    <span className="text-[9px] text-textSecondary mt-0.5 px-1">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSend} className="p-3 bg-surface border-t border-border flex items-center space-x-2">
            <label className="p-2 rounded-lg text-textSecondary hover:text-text cursor-pointer">
              <Paperclip className="w-4 h-4" />
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files[0])}
              />
            </label>

            <input
              type="text"
              placeholder={selectedFile ? selectedFile.name : 'Type message...'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-bg border border-border rounded-xl px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
            />

            <button
              type="submit"
              className="p-2 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
