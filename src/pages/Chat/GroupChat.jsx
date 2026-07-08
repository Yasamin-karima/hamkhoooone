import React, { useState } from "react";
import { ArrowLeft, MoreHorizontal, Users, X, UserPlus, Image as ImageIcon, Smile, Send, ArrowRight } from "lucide-react";

export default function GroupChat({ chat, onBack }) {
  const [messageText, setMessageText] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "ممنون. جلسه فردا ساعت ۳ هست.", time: "۱۰:۲۴", isMe: false, sender: "زهرا" },
    { id: 2, text: "باشه حتما حضور دارم.", time: "۱۰:۲۶", isMe: true },
  ]);

  const handleSendMessage = () => {
    if (messageText.trim()) {
      setMessages([...messages, { 
        id: Date.now(), 
        text: messageText, 
        time: new Date().toLocaleTimeString('fa-IR', {hour: '2-digit', minute:'2-digit'}), 
        isMe: true, 
        sender: "من" 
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
            <p className="text-xs text-green-500">۲۴ عضو</p>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-2 hover:bg-gray-100 rounded-full">
            <MoreHorizontal size={20} className="text-gray-700" />
          </button>
          {showMenu && (
            <div className="absolute left-0 top-12 w-48 bg-white rounded-2xl shadow-lg p-2 border border-gray-100 z-20">
              {chat.isAdmin ? (
                <>
                  <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                    <UserPlus size={16} /> افزودن عضو
                  </button>
                  <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                    <Users size={16} /> مدیریت گروه
                  </button>
                  <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500">
                    <X size={16} /> حذف گروه
                  </button>
                </>
              ) : (
                <>
                  <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                    <Users size={16} /> اطلاعات گروه
                  </button>
                  <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500">
                    <X size={16} /> خروج از گروه
                  </button>
                </>
              )}
            </div>
          )}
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
              {!msg.isMe && <p className="text-[#6C63FF] text-xs font-bold mb-1">{msg.sender}</p>}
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