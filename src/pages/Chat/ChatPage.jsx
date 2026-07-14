import React, { useState, useEffect } from "react";
import ChatList from "./ChatList";
import PrivateChat from "./PrivateChat";
import GroupChat from "./GroupChat";
import BottomNav from "../BottomNav";
import * as api from "../../lib/api";

export default function ChatPage() {
  const [currentView, setCurrentView] = useState("list");
  const [activeChat, setActiveChat] = useState(null);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showJoinGroupModal, setShowJoinGroupModal] = useState(false);
  const [groupCreationStep, setGroupCreationStep] = useState("form");
  const [createdGroupLink, setCreatedGroupLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [myGroups, setMyGroups] = useState([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      const groups = await api.listMyGroups();
      setMyGroups(groups?.results || []);
      
      const usersData = await api.listUsers();
      setUsers(usersData?.results || []);
      
      const chatList = [
        ...(groups?.results || []).map(g => ({
          id: g.id,
          fullName: g.name,
          username: `group_${g.id}`,
          type: "group",
          profileImage: g.picture || null,
          adminId: g.admin_id || "current",
          members: g.members || [],
          lastMessage: "",
          time: "",
          unread: 0,
          isPending: false
        })),
        ...(usersData?.results || []).map(u => ({
          id: u.id,
          fullName: u.name || u.username,
          username: u.username,
          type: "private",
          profileImage: u.picture || null,
          lastMessage: "",
          time: "",
          unread: 0,
          isPending: false
        }))
      ];
      
      setChats(chatList);
      
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      const groups = await api.listMyGroups();
      setMyGroups(groups?.results || []);
      
      setChats(prev => {
        const groupChats = (groups?.results || []).map(g => ({
          id: g.id,
          fullName: g.name,
          username: `group_${g.id}`,
          type: "group",
          profileImage: g.picture || null,
          adminId: g.admin_id || "current",
          members: g.members || [],
          lastMessage: "",
          time: "",
          unread: 0,
          isPending: false
        }));
        const privateChats = prev.filter(c => c.type === "private");
        return [...privateChats, ...groupChats];
      });
      
    } catch (error) {
      console.error("Error loading groups:", error);
    }
  };

  const handleSelect = (chat) => {
    setActiveChat(chat);
    setCurrentView(chat.type === "private" ? "private" : "group");
  };

  const handleBack = () => {
    setCurrentView("list");
    setActiveChat(null);
  };

  const handleDeleteChat = (chatId) => {
    setPendingRequests(prev => prev.filter(r => r.targetChatId !== chatId));
    setChats(prev => prev.filter(c => c.id !== chatId));
    if (activeChat && activeChat.id === chatId) {
      handleBack();
    }
  };

  const handleAcceptRequest = (request) => {
    setPendingRequests(prev => prev.filter(r => r.id !== request.id));
  };

  const handleRejectRequest = (request) => {
    setPendingRequests(prev => prev.filter(r => r.id !== request.id));
    handleDeleteChat(request.targetChatId);
  };

  const handleCreateGroup = async (groupName, memberIds) => {
    try {
      setLoading(true);
      
      const group = await api.createGroup({
        name: groupName || "گروه جدید",
        description: "",
        picture: ""
      });
      
      console.log("✅ گروه ایجاد شد:", group);
      
      const newGroup = {
        id: group.id,
        fullName: group.name || groupName || "گروه جدید",
        username: `group_${group.id}`,
        type: "group",
        profileImage: group.picture || null,
        adminId: "current",
        members: ["current"],
        lastMessage: "گروه ایجاد شد",
        time: new Date().toLocaleTimeString(),
        unread: 0,
        isPending: false
      };
      
      setChats(prev => [newGroup, ...prev]);

      setMyGroups(prev => [...prev, group]);
      
      if (memberIds && memberIds.length > 0) {
        for (const userId of memberIds) {
          try {
            await api.inviteToGroup(group.id, userId);
          } catch (e) {
            console.error(`Error inviting user ${userId}:`, e);
          }
        }
      }
      
      setCreatedGroupLink(`group/${group.id}`);
      setGroupCreationStep("link");
      
    } catch (error) {
      alert(error.message || "خطا در ایجاد گروه");
    } finally {
      setLoading(false);
    }
  };

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(createdGroupLink);
    setShowNewGroupModal(false);
    setGroupCreationStep("form");
    setShowPlusMenu(false);
  };

  const handleAddContact = async (userId) => {
    try {
      setLoading(true);
      
      const targetUser = users.find(u => u.id === userId);
      if (!targetUser) {
        alert("کاربر یافت نشد");
        return;
      }
      
      setPendingRequests(prev => [...prev, { 
        id: Date.now(), 
        type: "private", 
        fromUserId: "current", 
        toUserId: userId, 
        status: "pending", 
        targetChatId: targetUser.id, 
        targetName: targetUser.name || targetUser.username 
      }]);
      
      setShowAddContactModal(false);
      setShowPlusMenu(false);
      alert("درخواست ارسال شد");
      
    } catch (error) {
      alert(error.message || "خطا در ارسال درخواست");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (link) => {
    try {
      setLoading(true);
      
      const groupId = link.split('/').pop() || link;
      
      await api.sendGroupJoinRequest(groupId);
      
      setShowJoinGroupModal(false);
      setShowPlusMenu(false);

      await loadGroups();
      
      alert("درخواست عضویت ارسال شد");
      
    } catch (error) {
      alert(error.message || "خطا در ارسال درخواست عضویت");
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveGroup = async (groupId) => {
    try {
      setLoading(true);
      
      await api.leaveGroup(groupId);
      
      setChats(prev => prev.filter(c => c.id !== groupId));
      setMyGroups(prev => prev.filter(g => g.id !== groupId));
      
      if (activeChat && activeChat.id === groupId) {
        handleBack();
      }
      
      alert("از گروه خارج شدید");
      
    } catch (error) {
      alert(error.message || "خطا در خروج از گروه");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (groupId, userId) => {
    try {
      setLoading(true);
      await api.inviteToGroup(groupId, userId);
      alert("دعوت نامه ارسال شد");
    } catch (error) {

      alert(error.message || "خطا در ارسال دعوت نامه");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (groupId, userId) => {
    try {
      setLoading(true);
      await api.removeMemberFromGroup(groupId, userId);
      alert("عضو حذف شد");
      await loadGroups();
    } catch (error) {

      alert(error.message || "خطا در حذف عضو");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (chatId, content) => {
    try {
      const chat = chats.find(c => c.id === chatId);
      if (!chat) return;
      
      if (chat.type === "group") {
      } else {
      }
    } catch (error) {
    }
  };

  return (
    <div dir="rtl" className="h-screen w-screen bg-[#f5f6fa] flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col w-full h-full overflow-hidden relative">
        {loading && (
          <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
            <div className="bg-white p-4 rounded-xl">در حال بارگذاری...</div>
          </div>
        )}

        {currentView === "list" && (
          <ChatList 
            chats={chats} 
            onChatSelect={handleSelect} 
            showPlusMenu={showPlusMenu}
            setShowPlusMenu={setShowPlusMenu}
            onCreateGroup={() => { setShowNewGroupModal(true); setShowPlusMenu(false); }}
            onAddContact={() => { setShowAddContactModal(true); setShowPlusMenu(false); }}
            onJoinGroup={() => { setShowJoinGroupModal(true); setShowPlusMenu(false); }}
            onDeleteChat={handleDeleteChat}
            loading={loading}
          />
        )}

        {currentView === "private" && activeChat && (
          <PrivateChat 
            chat={activeChat} 
            messages={messages[activeChat.id] || []} 
            pendingRequests={pendingRequests.filter(r => r.type === "private" && r.targetChatId === activeChat.id)}
            onBack={handleBack} 
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            onDeleteChat={handleDeleteChat}
          />
        )}

        {currentView === "group" && activeChat && (
          <GroupChat 
            chat={activeChat} 
            messages={messages[activeChat.id] || []} 
            allUsers={users}
            pendingRequests={pendingRequests.filter(r => r.type === "group" && r.targetChatId === activeChat.id)}
            onBack={handleBack} 
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            onDeleteChat={handleDeleteChat}
            createdGroupLink={createdGroupLink}
            onSendMessage={handleSendMessage}
            onLeaveGroup={handleLeaveGroup}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}

        {showNewGroupModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-[#6C63FF] w-full max-w-sm rounded-3xl p-6 text-white">
              {groupCreationStep === "form" ? (
                <>
                  <h2 className="text-xl font-bold mb-4 text-right">گروه جدید</h2>
                  <input 
                    type="text" 
                    placeholder="نام گروه را وارد کنید" 
                    id="groupName"
                    className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-4 outline-none text-right" 
                  />
                  <input 
                    type="text" 
                    placeholder="ایدی اشخاص را وارد کنید (با کاما جدا کنید)" 
                    id="groupMembers"
                    className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-6 outline-none text-right" 
                  />
                  <div className="flex gap-3 mt-2">
                    <button 
                      onClick={() => { setShowNewGroupModal(false); setGroupCreationStep("form"); }} 
                      className="flex-1 py-3 bg-white/20 rounded-xl font-medium"
                    >
                      انصراف
                    </button>
                    <button 
                      onClick={() => {
                        const name = document.getElementById('groupName').value;
                        const members = document.getElementById('groupMembers').value;
                        const memberIds = members ? members.split(',').map(m => parseInt(m.trim())).filter(id => !isNaN(id)) : [];
                        handleCreateGroup(name, memberIds);
                      }} 
                      className="flex-1 py-3 bg-white rounded-xl text-[#6C63FF] font-bold"
                      disabled={loading}
                    >
                      {loading ? "..." : "ثبت"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold mb-4 text-right">کپی لینک دعوت</h2>
                  <p className="text-white/80 text-sm mb-6 text-right">لینک دعوت گروه ایجاد شد. برای کپی کردن دکمه زیر را بزنید.</p>
                  <button onClick={copyLinkToClipboard} className="w-full py-3 bg-white rounded-xl text-[#6C63FF] font-bold">
                    کپی لینک دعوت
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {showAddContactModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-[#6C63FF] w-full max-w-sm rounded-3xl p-6 text-white">
              <h2 className="text-xl font-bold mb-4 text-right">مخاطب جدید</h2>
              <input 
                type="text" 
                placeholder="ایدی فرد مورد نظر را وارد کنید" 
                id="contactId"
                className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-6 outline-none text-right" 
              />
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={() => setShowAddContactModal(false)} 
                  className="flex-1 py-3 bg-white/20 rounded-xl font-medium"
                >
                  انصراف
                </button>
                <button 
                  onClick={() => {
                    const userId = document.getElementById('contactId').value;
                    handleAddContact(userId);
                  }} 
                  className="flex-1 py-3 bg-white rounded-xl text-[#6C63FF] font-bold"
                  disabled={loading}
                >
                  {loading ? "..." : "ارسال درخواست"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showJoinGroupModal && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-[#6C63FF] w-full max-w-sm rounded-3xl p-6 text-white">
              <h2 className="text-xl font-bold mb-4 text-right">عضویت با لینک گروه</h2>
              <input 
                type="text" 
                placeholder="لینک را وارد کنید" 
                id="joinLink"
                className="w-full bg-white/20 text-white placeholder-white/70 rounded-xl px-4 py-3 mb-6 outline-none text-right" 
              />
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={() => setShowJoinGroupModal(false)} 
                  className="flex-1 py-3 bg-white/20 rounded-xl font-medium"
                >
                  انصراف
                </button>
                <button 
                  onClick={() => {
                    const link = document.getElementById('joinLink').value;
                    handleJoinGroup(link);
                  }} 
                  className="flex-1 py-3 bg-white rounded-xl text-[#6C63FF] font-bold"
                  disabled={loading}
                >
                  {loading ? "..." : "ارسال درخواست"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}