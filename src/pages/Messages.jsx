import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, Send, Paperclip, MoreVertical } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';


const CONTACTS = [
  { id: 2, name: 'Prof. S. Ratnayake', role: 'Dean • Faculty of Science', online: true, ref: 'GRV-2026-0389' },
  { id: 3, name: 'Dr. K.F. Fernando', role: 'DCSC Committee Member', online: true, ref: null },
  { id: 4, name: 'Ms. R. Jayawardena', role: 'Senior Proctor', online: false, ref: 'GRV-2026-0412' },
  { id: 5, name: 'Mr. A.B. Bandara', role: 'Assistant Registrar', online: false, ref: null },
];

export default function Messages() {
  const [activeContact, setActiveContact] = useState(CONTACTS[0]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch messages when active contact changes
  useEffect(() => {
    if (!activeContact) return;
    setLoading(true);
    
    
    axios.get(`${API_URL}/messages/${activeContact.id}`)
      .then(res => {
        setMessages(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching messages:", err);
        
        setMessages([
          { id: 1, sender_id: activeContact.id, body: 'Good morning, Dr. Wijesinghe. I saw the escalation notice for the final-year examination re-scrutiny appeal.', created_at: '2026-12-13T10:12:00' },
          { id: 2, sender_id: 1, body: 'Good morning, Prof. Ratnayake. Yes, the DCSC completed initial verification and flagged it as high priority since graduation clearance is next week.', created_at: '2026-12-13T10:15:00' },
          { id: 3, sender_id: activeContact.id, body: 'Understood. Please forward the re-scrutiny file for GRV-2026-0389 along with the examiner\'s log so I can sign off before noon.', created_at: '2026-12-13T10:24:00' },
        ]);
        setLoading(false);
      });
  }, [activeContact]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      receiver_id: activeContact.id,
      complaint_reference: activeContact.ref,
      body: newMessage
    };

    
    const tempMessage = {
      id: Date.now(),
      sender_id: 1, // Current user
      body: newMessage,
      created_at: new Date().toISOString()
    };
    setMessages([...messages, tempMessage]);
    setNewMessage('');

  
    axios.post(`${API_URL}/messages`, messageData)
      .catch(err => console.error("Failed to send message", err));
  };

  return (
    <div className="flex h-[calc(100vh-140px)] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      
      {/* Left Panel - Contacts */}
      <div className="w-1/3 border-r border-slate-100 flex flex-col">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            Internal Messages <span className="bg-[#F3E8FF] text-[#6B21A8] text-xs px-2 py-0.5 rounded-full">5 active</span>
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search Dean or officers..." 
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {CONTACTS.map(contact => (
            <div 
              key={contact.id}
              onClick={() => setActiveContact(contact)}
              className={`p-4 border-b border-slate-50 cursor-pointer transition-colors ${activeContact?.id === contact.id ? 'bg-[#F8FAFC] border-l-4 border-l-[#6B21A8]' : 'hover:bg-slate-50 border-l-4 border-l-transparent'}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 relative">
                  {contact.name.substring(0, 2).toUpperCase()}
                  {contact.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#0F172A] truncate">{contact.name}</p>
                  <p className="text-xs text-slate-500 truncate">{contact.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Chat Area */}
      <div className="w-2/3 flex flex-col bg-[#F8FAFC]">
        {/* Chat Header */}
        {activeContact && (
          <div className="p-4 bg-white border-b border-slate-100 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                {activeContact.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F172A]">{activeContact.name}</p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  {activeContact.role} {activeContact.online && <span className="text-green-500 text-[10px]">• Online</span>}
                </p>
              </div>
            </div>
            {activeContact.ref && (
              <span className="text-xs font-mono bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200">
                {activeContact.ref}
              </span>
            )}
          </div>
        )}

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading && <p className="text-center text-slate-400 text-sm">Loading messages...</p>}
          
          {messages.map((msg, index) => {
            const isMe = msg.sender_id === 1; // 1 = Current User
            
            return (
              <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${isMe ? 'bg-[#6B21A8] text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-sm'}`}>
                  {msg.body}
                </div>
                <span className="text-[10px] text-slate-400 mt-1">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <button type="button" className="p-2 text-slate-400 hover:text-[#6B21A8] transition-colors">
              <Paperclip size={20} />
            </button>
            <input 
              type="text" 
              placeholder={`Write a message to ${activeContact?.name.split(' ')[0]}...`}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button 
              type="submit" 
              className="p-2.5 bg-[#6B21A8] text-white rounded-xl hover:bg-[#581C87] transition-colors shadow-sm flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}