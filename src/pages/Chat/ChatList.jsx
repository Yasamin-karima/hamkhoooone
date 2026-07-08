import React, { useState } from "react";
import { Plus } from "lucide-react";

export default function ChatList({ onChatSelect, onCreateGroup }) {
  const [chats] = useState([
    { id: 1, name: "زهرا محمدی", avatar: "https://i.pravatar.cc/150?img=1", lastMessage: "سلام! چطورید؟", time: "۱۰:۲۴", unread: 2, type: "private" },
    { id: 2, name: "گروه ۱", avatar: "https://i.pravatar.cc/150?img=2", lastMessage: "جلسه فردا ساعت ۳ هست.", time: "۰۹:۱۵", unread: 1, type: "group", isAdmin: true },
    { id: 3, name: "علی تقوی", avatar: "https://i.pravatar.cc/150?img=3", lastMessage: "آخرین فرصت ثبت نامه!", time: "دیروز", unread: 0, type: "private" },
  ]);

  return (
    <div className="flex-1 flex flex-col h-full w-full bg-[#F8F9FA] md:pt-20 px-4 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">چت‌ها</h1>
        <button 
          onClick={onCreateGroup} 
          className="w-10 h-10 bg-[#6C63FF] rounded-full flex items-center justify-center text-white shadow-md hover:opacity-90 transition"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {chats.map((chat) => (
          <div 
            key={chat.id} 
            onClick={() => onChatSelect(chat)} 
            className="flex items-center p-3 bg-[#E5E7FB] rounded-2xl cursor-pointer hover:bg-[#D4D8FA] transition"
          >
            <div className="relative">
              <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full object-cover border-2 border-white" />
              {chat.unread > 0 && (
                <div className="absolute -top-1 -right-1 bg-[#FF6B6B] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {chat.unread}
                </div>
              )}
            </div>
            <div className="flex-1 mr-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-gray-800">{chat.name}</h3>
                <span className="text-xs text-gray-500">{chat.time}</span>
              </div>
              <p className="text-sm text-gray-600 truncate max-w-50">{chat.lastMessage}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}