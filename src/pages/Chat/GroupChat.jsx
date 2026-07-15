import React, { useState } from "react";
import { ArrowRight, MoreHorizontal, Users, X, UserPlus, Send, Trash2, Link, UserMinus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as api from "../../lib/api";

const DEFAULT_MALE_IMAGE = "https://uploadkon.ir/uploads/649a15_26default-male.png";
const DEFAULT_FEMALE_IMAGE = "https://uploadkon.ir/uploads/e4bb15_26default-female.png";

function getDefaultImage(gender) {
  return gender === "female" ? DEFAULT_FEMALE_IMAGE : DEFAULT_MALE_IMAGE;
}

function getGroupAvatar(name) {
  if (!name || name.trim() === "") return DEFAULT_MALE_IMAGE;
  const firstChar = name.trim().charAt(0);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(firstChar)}&background=6C63FF&color=fff&size=200&font-size=0.5`;
}

export default function GroupChat({ 
  chat, 
  messages: initialMessages, 
  allUsers, 
  pendingRequests, 
  onBack, 
  onAccept, 
  onReject, 
  onDeleteChat, 
  createdGroupLink,
  onSendMessage,   
  onLeaveGroup,     
  onAddMember,      
  onRemoveMember   
}) {
  const navigate = useNavigate();
  const [messageText, setMessageText] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showRemoveMemberModal, setShowRemoveMemberModal] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [loading, setLoading] = useState(false);
  
  const [addMemberId, setAddMemberId] = useState("");
  const [removeMemberId, setRemoveMemberId] = useState("");

  const isAdmin = chat.adminId === "current";
  const isMember = chat.members && chat.members.includes("current");
  const hasPendingRequest = pendingRequests.length > 0;

  const groupMembers = chat.members ? chat.members.map(id => {
    if (id === "current") {
      return { id: "current", fullName: "من", profileImage: null, gender: "male" };
    }
    return allUsers.find(u => u.id === id);
  }).filter(Boolean) : [];

  const canSendMessage = isAdmin || (isMember && !hasPendingRequest);

  
  const handleSendMessage = () => {
    if (messageText.trim() && canSendMessage) {
      if (onSendMessage) {
        onSendMessage(chat.id, messageText);
      }

      setMessages([...messages, { 
        id: Date.now(), 
        text: messageText, 
        time: new Date().toLocaleTimeString('fa-IR', {hour: '2-digit', minute:'2-digit'}), 
        isMe: true, 
        senderId: "current", 
        senderName: "من" 
      }]);
      setMessageText("");
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    setShowMenu(false);
  };

  const handleDeleteGroup = async () => {
    try {
      setLoading(true);
      await api.deleteGroup(chat.id);
      onDeleteChat(chat.id);
      setShowMenu(false);
    } catch (error) {
      console.error("Error deleting group:", error);
      alert("خطا در حذف گروه");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    const link = createdGroupLink || `group/${chat.id}`;
    navigator.clipboard.writeText(link);
    setShowMenu(false);
  };

  const handleAddMember = async () => {
    if (!addMemberId.trim()) {
      alert("لطفاً آیدی کاربر را وارد کنید");
      return;
    }
    
    try {
      setLoading(true);
      await api.inviteToGroup(chat.id, parseInt(addMemberId));
      setShowAddMemberModal(false);
      setShowMenu(false);
      setAddMemberId("");
    
      if (onAddMember) {
        onAddMember(chat.id, parseInt(addMemberId));
      }
    } catch (error) {
      console.error("Error adding member:", error);
      alert("خطا در افزودن عضو");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!removeMemberId.trim()) {
      alert("لطفاً آیدی کاربر را وارد کنید");
      return;
    }
    
    try {
      setLoading(true);
      await api.removeMemberFromGroup(chat.id, parseInt(removeMemberId));
      setShowRemoveMemberModal(false);
      setShowMenu(false);
      setRemoveMemberId("");
      
      if (onRemoveMember) {
        onRemoveMember(chat.id, parseInt(removeMemberId));
      }
    } catch (error) {
      console.error("Error removing member:", error);
      alert("خطا در حذف عضو");
    } finally {
      setLoading(false);
    }
  };
  const handleLeaveGroup = async () => {
    if (!window.confirm("آیا مطمئن هستید که می‌خواهید از گروه خارج شوید؟")) {
      return;
    }
    
    try {
      setLoading(true);
      await api.leaveGroup(chat.id);
      
      if (onLeaveGroup) {
        onLeaveGroup(chat.id);
      }
      onDeleteChat(chat.id);
    } catch (error) {
      console.error("Error leaving group:", error);
      alert("خطا در خروج از گروه");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (request) => {
    try {
      setLoading(true);
      await api.acceptGroupRequest(chat.id, request.id);
      onAccept(request);
    } catch (error) {
      console.error("Error accepting request:", error);
      alert("خطا در قبول درخواست");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectRequest = (request) => {
    onReject(request);
  };

  const getUserById = (id) => {
    if (id === "current") return { fullName: "من", profileImage: null, gender: "male" };
    return allUsers.find(u => u.id === id);
  };

  const groupAvatar = chat.profileImage || getGroupAvatar(chat.fullName);

  return (
    <div className="flex flex-col h-full w-full bg-[#F0F2F8] md:pt-17">

      <div className="bg-white px-4 py-4 flex items-center justify-between shadow-sm border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowMembersModal(true)}>
          <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-full transition cursor-pointer z-10" onMouseDown={(e) => e.stopPropagation()}>
            <ArrowRight size={24} className="text-gray-700" />
          </button>
          <img 
            src={groupAvatar}
            alt="" 
            className="w-10 h-10 rounded-full object-cover" 
          />
          <div>
            <h3 className="font-bold text-gray-800">{chat.fullName}</h3>
            <p className="text-xs text-green-500">{chat.members?.length || 0} عضو</p>
          </div>
        </div>

        {isAdmin && (
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-2 hover:bg-gray-100 rounded-full">
              <MoreHorizontal size={20} className="text-gray-700" />
            </button>
            {showMenu && (
              <div className="absolute left-0 top-12 w-56 bg-white rounded-2xl shadow-lg p-2 border border-gray-100 z-20">
                <button onClick={handleCopyLink} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                  <Link size={16} /> کپی لینک گروه
                </button>
                <button onClick={() => { setShowAddMemberModal(true); setShowMenu(false); }} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                  <UserPlus size={16} /> افزودن عضو
                </button>
                <button onClick={() => { setShowRemoveMemberModal(true); setShowMenu(false); }} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-gray-700">
                  <UserMinus size={16} /> حذف عضو
                </button>
                <button onClick={handleDeleteGroup} className="w-full text-right px-3 py-2 hover:bg-[#E5E7FB] rounded-xl flex items-center gap-2 text-red-500">
                  <X size={16} /> حذف گروه
                </button>
              </div>
            )}
          </div>
        )}

        {isMember && !isAdmin && (
          <button onClick={handleLeaveGroup} className="p-2 hover:bg-red-50 rounded-full text-red-500">
            <UserMinus size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isAdmin && pendingRequests.map((req) => (
          <div key={req.id} className="bg-[#E5E7FB] rounded-2xl p-4 shadow-sm border-2 border-[#6C63FF] mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  <Users size={24} className="text-gray-500" />
                </div>
                <div>
                  <p className="font-bold text-gray-800">{req.targetName}</p>
                  <p className="text-sm text-gray-500">درخواست عضویت دارد</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleAcceptRequest(req)} className="px-4 py-2 bg-green-500 text-white rounded-xl font-medium">
                  قبول
                </button>
                <button onClick={() => handleRejectRequest(req)} className="px-4 py-2 bg-red-500 text-white rounded-xl font-medium">
                  رد
                </button>
              </div>
            </div>
          </div>
        ))}

        {(isAdmin || (isMember && !hasPendingRequest)) && messages.map((msg) => {
          const sender = getUserById(msg.senderId);
          return (
            <div key={msg.id} className={`flex flex-col ${msg.isMe ? "items-end" : "items-start"} mb-2`}>
              {!msg.isMe && sender && (
                <div className="flex items-center gap-2 mb-1 mr-1">
                  <img 
                    src={sender.profileImage || (sender.gender === "female" ? DEFAULT_FEMALE_IMAGE : DEFAULT_MALE_IMAGE)} 
                    alt="" 
                    className="w-6 h-6 rounded-full object-cover" 
                  />
                  <span className="text-xs font-bold text-gray-700">{msg.senderName || sender.fullName}</span>
                </div>
              )}
              
              <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${msg.isMe ? "bg-[#6C63FF] text-white rounded-bl-none" : "bg-white text-gray-700 rounded-br-none border border-gray-100 shadow-sm"}`}>
                <p>{msg.text}</p>
                <span className={`text-[10px] mt-1 block ${msg.isMe ? "text-white/70 text-left" : "text-gray-400 text-right"}`}>
                  {msg.time}
                </span>
              </div>
            </div>
          );
        })}

        {isMember && hasPendingRequest && !isAdmin && (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>در انتظار تایید ادمین برای دسترسی به پیام‌ها...</p>
          </div>
        )}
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
          disabled={!canSendMessage}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white ml-1 transition ${!canSendMessage ? "bg-gray-400 cursor-not-allowed" : "bg-[#6C63FF]"}`}
        >
          <Send size={18} />
        </button>
      </div>

      {showMembersModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowMembersModal(false)}>
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">اعضای گروه</h3>
              <button onClick={() => setShowMembersModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {groupMembers.map((member) => (
                <div 
                  key={member.id} 
                  onClick={() => member.id !== "current" && navigate(`/roommate-search/${member.id}`)} 
                  className="flex items-center justify-between p-3 bg-[#F0F2F8] rounded-2xl cursor-pointer hover:bg-[#E5E7FB] transition"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={member.profileImage || (member.gender === "female" ? DEFAULT_FEMALE_IMAGE : DEFAULT_MALE_IMAGE)} 
                      alt={member.fullName} 
                      className="w-10 h-10 rounded-full object-cover" 
                    />
                    <span className="font-medium text-gray-800">{member.fullName}</span>
                  </div>
                  {member.id === chat.adminId && (
                    <span className="text-xs bg-[#6C63FF] text-white px-3 py-1 rounded-full">ادمین</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAddMemberModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-[#6C63FF] w-full max-w-sm rounded-3xl p-6 text-white">
            <h2 className="text-xl font-bold mb-4 text-right">افزودن عضو</h2>
            <input 
              type="text" 
              placeholder="ایدی شخص را وارد کنید" 
              value={addMemberId}
              onChange={(e) => setAddMemberId(e.target.value)}
              className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-6 outline-none text-right" 
            />
            <div className="flex gap-3 mt-2">
              <button onClick={() => { setShowAddMemberModal(false); setAddMemberId(""); }} className="flex-1 py-3 bg-white/20 rounded-xl font-medium">
                انصراف
              </button>
              <button onClick={handleAddMember} className="flex-1 py-3 bg-white rounded-xl text-[#6C63FF] font-bold">
                ثبت
              </button>
            </div>
          </div>
        </div>
      )}

      {showRemoveMemberModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-[#FF6B6B] w-full max-w-sm rounded-3xl p-6 text-white">
            <h2 className="text-xl font-bold mb-4 text-right">حذف عضو</h2>
            <input 
              type="text" 
              placeholder="ایدی شخص را وارد کنید" 
              value={removeMemberId}
              onChange={(e) => setRemoveMemberId(e.target.value)}
              className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-6 outline-none text-right" 
            />
            <div className="flex gap-3 mt-2">
              <button onClick={() => { setShowRemoveMemberModal(false); setRemoveMemberId(""); }} className="flex-1 py-3 bg-white/20 rounded-xl font-medium">
                انصراف
              </button>
              <button onClick={handleRemoveMember} className="flex-1 py-3 bg-white rounded-xl text-[#FF6B6B] font-bold">
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}