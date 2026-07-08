import React, { useState } from "react";
import ChatList from "./ChatList";
import PrivateChat from "./PrivateChat";
import GroupChat from "./GroupChat";
import BottomNav from "../BottomNav";

export default function ChatPageWrapper() {
  const [currentView, setCurrentView] = useState("list");
  const [activeChat, setActiveChat] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSelect = (chat) => {
    setActiveChat(chat);
    setCurrentView(chat.type === "private" ? "private" : "group");
  };

  const handleBack = () => {
    setCurrentView("list");
    setActiveChat(null);
  };

  return (
    <div dir="rtl" className="h-screen w-screen bg-[#f5f6fa] flex flex-col overflow-hidden">
      
      <div className="flex-1 flex flex-col w-full h-full overflow-hidden relative">
        
        {currentView === "list" && (
          <ChatList onChatSelect={handleSelect} onCreateGroup={() => setShowModal(true)} />
        )}

        {currentView === "private" && activeChat && (
          <PrivateChat chat={activeChat} onBack={handleBack} />
        )}

        {currentView === "group" && activeChat && (
          <GroupChat chat={activeChat} onBack={handleBack} />
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-[#6C63FF] w-full max-w-sm rounded-3xl p-6 text-white">
              <h2 className="text-xl font-bold mb-4 text-right">گروه جدید</h2>
              <input 
                type="text" 
                placeholder="نام گروه را وارد کنید" 
                className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-4 outline-none text-right" 
              />
              <div className="flex gap-3 mt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-3 bg-white/20 rounded-xl font-medium">انصراف</button>
                <button onClick={() => setShowModal(false)} className="flex-1 py-3 bg-white rounded-xl text-[#6C63FF] font-bold">ایجاد</button>
              </div>
            </div>
          </div>
        )}

      </div>

      <BottomNav />
    </div>
  );
}