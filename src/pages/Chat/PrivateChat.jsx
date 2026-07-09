import React, { useState } from "react";
import { ArrowRight, MoreHorizontal, Send, Trash2, X, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PrivateChat({ chat, messages: initialMessages, pendingRequests, onBack, onAccept, onReject, onDeleteChat }) {
    const navigate = useNavigate();
    const [messageText, setMessageText] = useState("");
    const [messages, setMessages] = useState(initialMessages);
    const [showMenu, setShowMenu] = useState(false);

    const hasPendingRequest = pendingRequests.length > 0;

    const handleSendMessage = () => {
    if (messageText.trim() && !hasPendingRequest) {
        setMessages([...messages, { id: Date.now(), text: messageText, time: new Date().toLocaleTimeString('fa-IR', {hour: '2-digit', minute:'2-digit'}), isMe: true }]);
        setMessageText("");
    }
    };

    const handleClearHistory = () => {
    setMessages([]);
    setShowMenu(false);
    };

    return (
    <div className="flex flex-col h-full w-full bg-[#F0F2F8] md:pt-17">
        <div className="bg-white px-4 py-4 flex items-center justify-between shadow-sm border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-3">
                <button
                    onClick={onBack}
                    className="p-1 hover:bg-gray-100 rounded-full transition cursor-pointer"
                    onMouseDown={(e) => e.stopPropagation()}
                >
                    <ArrowRight size={24} className="text-gray-700" />
                </button>

                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate(`/roommate-search/${chat.id}`)}
                >
                    <img src={chat.profileImage || (chat.gender === "female" ? "/images/default-female.png" : "/images/default-male.png")} alt="" className="w-10 h-10 rounded-full object-cover"/>
                    <div>
                        <h3 className="font-bold text-gray-800">{chat.fullName}</h3>
                        <p className="text-xs text-green-500">آنلاین</p>
                    </div>
                </div>
            </div>

            <div className="relative">
                <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                >
                    <MoreHorizontal size={20} className="text-gray-700" />
                </button>

                {showMenu && (
                    <div className="absolute left-0 top-12 w-48 bg-white rounded-2xl shadow-lg p-2 border border-gray-100 z-20">
                        <button
                            onClick={handleClearHistory}
                            className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700"
                        >
                            <Trash2 size={16} />
                            پاک کردن تاریخچه
                        </button>

                        <button
                            onClick={() => {
                                onDeleteChat(chat.id);
                                setShowMenu(false);
                            }}
                            className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500"
                        >
                            <X size={16} />
                            حذف گفتگو
                        </button>
                    </div>
                )}
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {pendingRequests.map((req) => (
            <div key={req.id} className="bg-[#E5E7FB] rounded-2xl p-4 shadow-sm border border-gray-200 mb-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/roommate-search/${req.fromUserId}`)}>
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center"><User size={24} className="text-gray-500" /></div>
                <div>
                    <p className="font-bold text-gray-800">{req.targetName}</p>
                    <p className="text-sm text-gray-500">درخواست چت دارد</p>
                </div>
                </div>
                <div className="flex gap-2">
                <button onClick={() => onAccept(req)} className="px-4 py-2 bg-green-500 text-white rounded-xl font-medium">قبول</button>
                <button onClick={() => onReject(req)} className="px-4 py-2 bg-red-500 text-white rounded-xl font-medium">رد</button>
                </div>
            </div>
            </div>
        ))}

        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${msg.isMe ? "bg-[#6C63FF] text-white rounded-bl-none" : "bg-white text-gray-700 rounded-br-none border border-gray-100 shadow-sm"}`}>
                <p>{msg.text}</p>
                <span className={`text-[10px] mt-1 block ${msg.isMe ? "text-white/70 text-left" : "text-gray-400 text-right"}`}>{msg.time}</span>
            </div>
            </div>
        ))}
        </div>

        <div className="bg-white p-3 border-t border-gray-100 flex items-center gap-3 pb-5 shrink-0">
        <input 
            type="text" 
            value={messageText} 
            onChange={(e) => setMessageText(e.target.value)} 
            placeholder="پیام خود را بنویسید..." 
            className="flex-1 bg-[#F0F2F5] rounded-full px-4 py-2 outline-none text-sm text-right" 
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()} 
        />
        <button 
            onClick={handleSendMessage} 
            disabled={hasPendingRequest}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white ml-1 transition ${hasPendingRequest ? "bg-gray-400 cursor-not-allowed" : "bg-[#6C63FF]"}`}
        >
            <Send size={18} />
        </button>
        </div>
    </div>
    );
}