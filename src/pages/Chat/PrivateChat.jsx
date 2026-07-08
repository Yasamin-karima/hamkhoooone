import React, { useState } from "react";
import { ArrowLeft, User, Image as ImageIcon, Smile, Send, ArrowRight } from "lucide-react";

export default function PrivateChat({ chat, onBack }) {
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, text: "سلام چطورید؟ چطور می‌تونم کمکتون کنم؟", time: "۱۰:۲۴", isMe: false },
    { id: 2, text: "سلام وقت بخیر. در مورد آخرین تغییرات سوال دارم.", time: "۱۰:۲۶", isMe: true },
  ]);

  const handleSendMessage = () => {
    if (messageText.trim()) {
      setMessages([...messages, { 
        id: Date.now(), 
        text: messageText, 
        time: new Date().toLocaleTimeString('fa-IR', {hour: '2-digit', minute:'2-digit'}), 
        isMe: true 
      }]);
      setMessageText("");
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#F0F2F8] md:pt-17">
      <div className="bg-white px-4 py-4 flex items-center justify-between shadow-sm border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-full transition">
            <ArrowRight size={24} className="text-gray-700" />
          </button>
          <img src={chat.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
          <div>
            <h3 className="font-bold text-gray-800">{chat.name}</h3>
            <p className="text-xs text-green-500">آنلاین</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="p-2 hover:bg-gray-100 rounded-full">
            <User size={20} className="text-[#6C63FF]" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.isMe ? "justify-start" : "justify-end"}`}>
            <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${
              msg.isMe 
                ? "bg-[#6C63FF] text-white rounded-tl-none" 
                : "bg-white text-gray-700 rounded-tr-none border border-gray-100 shadow-sm"
            }`}>
              <p>{msg.text}</p>
              <span className={`text-[10px] mt-1 block ${msg.isMe ? "text-white/70 text-left" : "text-gray-400 text-right"}`}>
                {msg.time}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-3 border-t border-gray-100 flex items-center gap-3 pb-5 shrink-0">
        <button className="p-2 text-gray-400 hover:text-[#6C63FF]"><ImageIcon size={22} /></button>
        <button className="p-2 text-gray-400 hover:text-[#6C63FF]"><Smile size={22} /></button>
        <input 
          type="text" 
          value={messageText} 
          onChange={(e) => setMessageText(e.target.value)} 
          placeholder="پیام خود را بنویسید..." 
          className="flex-1 bg-[#F0F2F5] rounded-full px-4 py-2 outline-none text-sm text-right"
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()} 
        />
        <button onClick={handleSendMessage} className="w-10 h-10 bg-[#6C63FF] rounded-full flex items-center justify-center text-white ml-1">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}