import React, { useState } from "react";
import { Plus, MoreHorizontal, Trash2, X, Users, UserPlus, Link, LogOut } from "lucide-react";

export default function ChatList({ chats, onChatSelect, showPlusMenu, setShowPlusMenu, onCreateGroup, onAddContact, onJoinGroup, onDeleteChat }) {
    const [openMenuId, setOpenMenuId] = useState(null);

    const toggleMenu = (id, e) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
    };

    return (
    <div className="flex-1 flex flex-col h-full w-full bg-[#F8F9FA] md:pt-20 px-4 pb-24">
        <div className="flex justify-between items-center mb-6 relative">
        <h1 className="text-2xl font-bold text-gray-800">چت‌ها</h1>
        <div className="relative">
            <button onClick={() => setShowPlusMenu(!showPlusMenu)} className="w-10 h-10 bg-[#6C63FF] rounded-full flex items-center justify-center text-white shadow-md hover:opacity-90 transition">
            <Plus size={20} />
            </button>
            {showPlusMenu && (
            <div className="absolute left-0 top-12 w-48 bg-white rounded-2xl shadow-lg p-2 border border-gray-100 z-30">
                <button onClick={onCreateGroup} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700"><Users size={16} /> گروه جدید</button>
                <button onClick={onAddContact} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700"><UserPlus size={16} /> افزودن مخاطب</button>
                <button onClick={onJoinGroup} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700"><Link size={16} /> عضویت با لینک گروه</button>
            </div>
            )}
        </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
        {chats.map((chat) => {
            const isPending = chat.isPending;
            const isAdmin = chat.adminId === "current";
            const isMember = chat.members && chat.members.includes("current");
            const showThreeDots = chat.type === "private" || (chat.type === "group" && isMember && !isAdmin);

            return (
            <div 
                key={chat.id} 
                onClick={() => onChatSelect(chat)} 
                className={`flex items-center p-3 rounded-2xl cursor-pointer transition ${isPending ? "bg-[#E5E7FB] border-2 border-[#6C63FF]" : "bg-white hover:bg-[#F0F2F8] shadow-sm"}`}
            >
                <div className="relative ml-3 shrink-0">
                <img src={chat.profileImage || (chat.gender === "female" ? "/images/default-female.png" : "/images/default-male.png")} alt={chat.fullName} className="w-12 h-12 rounded-full object-cover border-2 border-white" />
                {chat.unread > 0 && (
                    <div className="absolute -top-1 -left-1 bg-[#FF6B6B] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {chat.unread}
                    </div>
                )}
                </div>
                
                <div className="flex-1 ml-3">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">{chat.fullName}</h3>
                    <span className="text-xs text-gray-500">{chat.time}</span>
                </div>
                <p className="text-sm text-gray-600 truncate max-w-50">{chat.lastMessage}</p>
                </div>

                {showThreeDots && (
                <div className="relative">
                    <button onClick={(e) => toggleMenu(chat.id, e)} className="p-1 rounded-full hover:bg-gray-200 text-gray-500 transition">
                    <MoreHorizontal size={20} />
                    </button>
                    {openMenuId === chat.id && (
                    <div className="absolute left-0 top-8 w-48 bg-white rounded-2xl shadow-lg p-2 border border-gray-100 z-30">
                        {chat.type === "private" ? (
                        <>
                            <button className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700"><Trash2 size={16} /> پاک کردن تاریخچه</button>
                            <button onClick={() => { onDeleteChat(chat.id); setOpenMenuId(null); }} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500"><X size={16} /> حذف گفتگو</button>
                        </>
                        ) : (
                        <button onClick={() => { onDeleteChat(chat.id); setOpenMenuId(null); }} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500">
                            <LogOut size={16} /> خروج از گروه
                        </button>
                        )}
                    </div>
                    )}
                </div>
                )}
            </div>
            );
        })}
        </div>
    </div>
    );
}