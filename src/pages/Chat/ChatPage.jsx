import React, { useState, useEffect } from "react";
import ChatList from "./ChatList";
import PrivateChat from "./PrivateChat";
import GroupChat from "./GroupChat";
import BottomNav from "../BottomNav";
import * as api from  "../../lib/api";

export default function ChatPage() {
  const [currentView, setCurrentView] = useState("list");
  const [activeChat, setActiveChat] = useState(null);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showJoinGroupModal, setShowJoinGroupModal] = useState(false);
  const [groupCreationStep, setGroupCreationStep] = useState("form");
  const [createdGroupLink, setCreatedGroupLink] = useState("");
  const [loading, setLoading] = useState(false); // اضافه شد

    const FAKE_USERS_DATA = [
    {
      id: 1,
      fullName: "زهرا محمدی",
      username: "zahra_mohammadi",
      gender: "female",
      age: 30,
      profileImage: "https://i.pravatar.cc/150?u=1",
      haveHouse: false,
      about: "دانشجوی مهندسی نرم افزار و به دنبال هم‌خانه‌ای منظم و اجتماعی.",
      rentBudget: 8000000,
      depositBudget: 300000000,
      deadline: "۱۴۰۴/۰۱/۱۵",
      city: "تهران",
      neighborhood: "ونک",
      tags: ["برونگرا", "کتابخوان", "ورزشکار", "اجتماعی"],
      psychology: {
        mbti: { result: "ENTJ", completed: true, vectors: { mbti: [0.68, 0.72, 0.65, 0.58, 0.62, 0.70, 0.55, 0.60] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.72, 0.45, 0.88, 0.30, 0.65] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.90, 0.85, 0.50, 0.45] } }
      },
      phoneVerified: true,
      emailVerified: false,
      lastMessage: "درخواست چت ارسال شده است",
      time: "۱۰:۲۴",
      unread: 2,
      type: "private"
    },
    {
      id: 2,
      fullName: "علی رضایی",
      username: "ali_rezaei",
      gender: "male",
      age: 28,
      profileImage: "https://i.pravatar.cc/150?u=2",
      haveHouse: false,
      about: "مهندس کامپیوتر، علاقه‌مند به برنامه‌نویسی و موسیقی.",
      rentBudget: 7000000,
      depositBudget: 250000000,
      deadline: "۱۴۰۴/۰۲/۰۵",
      city: "تهران",
      neighborhood: "پاسداران",
      tags: ["ساکت", "فعال", "مسئولیت‌پذیر"],
      psychology: {
        mbti: { result: "INTJ", completed: true, vectors: { mbti: [0.40, 0.60, 0.55, 0.45, 0.70, 0.30, 0.65, 0.35] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.35, 0.55, 0.42, 0.60, 0.70] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.30, 0.70, 0.55, 0.45] } }
      },
      phoneVerified: true,
      emailVerified: true,
      lastMessage: "جلسه فردا ساعت ۳ هست.",
      time: "۰۹:۱۵",
      unread: 1,
      type: "private"
    },
    {
      id: 3,
      fullName: "سارا حسینی",
      username: "sara_hosseini",
      gender: "female",
      age: 22,
      profileImage: "https://i.pravatar.cc/150?u=3",
      haveHouse: false,
      about: "دانشجوی پزشکی، نیاز به محیط آرام برای مطالعه.",
      rentBudget: 5000000,
      depositBudget: 150000000,
      deadline: "۱۴۰۴/۰۱/۲۵",
      city: "شیراز",
      neighborhood: "قصردشت",
      tags: ["مطالعه‌گر", "ساکت", "سالمند"],
      psychology: {
        mbti: { result: "ISFJ", completed: true, vectors: { mbti: [0.30, 0.70, 0.40, 0.60, 0.65, 0.35, 0.40, 0.60] } },
        big5: { result: "eacno", completed: true, vectors: { big5: [0.30, 0.65, 0.55, 0.45, 0.50] } },
        disc: { result: "disc", completed: true, vectors: { disc: [0.25, 0.45, 0.75, 0.55] } }
      },
      phoneVerified: true,
      emailVerified: false,
      lastMessage: "سلام، وقت بخیر",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 4,
      fullName: "محمد کریمی",
      username: "mohammad_karimi",
      gender: "male",
      age: 35,
      profileImage: "https://i.pravatar.cc/150?u=4",
      haveHouse: true,
      about: "فریلنسر، بیشتر وقت‌ها خونه هستم و دنبال هم‌خانه‌ای اجتماعی.",
      rentBudget: 10000000,
      depositBudget: 400000000,
      deadline: "۱۴۰۴/۰۱/۱۰",
      city: "تهران",
      neighborhood: "جردن",
      tags: ["اجتماعی", "مهمانی", "ورزشکار"],
      psychology: {
        mbti: { result: "ENFP", completed: true, vectors: { mbti: [0.75, 0.25, 0.65, 0.35, 0.70, 0.30, 0.60, 0.40] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.80, 0.50, 0.60, 0.35, 0.75] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.85, 0.75, 0.40, 0.50] } }
      },
      phoneVerified: true,
      emailVerified: true,
      lastMessage: "باشه، حتما میام",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 5,
      fullName: "فاطمه نوری",
      username: "fatemeh_nouri",
      gender: "female",
      age: 27,
      profileImage: "https://i.pravatar.cc/150?u=5",
      haveHouse: true,
      about: "معلم ریاضی، خونه دارم دنبال هم‌خانه‌ای مسئولیت‌پذیر.",
      rentBudget: 4000000,
      depositBudget: 100000000,
      deadline: "۱۴۰۴/۰۱/۰۵",
      city: "مشهد",
      neighborhood: "سجاد",
      tags: ["مسئولیت‌پذیر", "ساکت", "کتابخوان"],
      psychology: {
        mbti: { result: "ESTJ", completed: true, vectors: { mbti: [0.70, 0.30, 0.55, 0.45, 0.40, 0.60, 0.65, 0.35] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.65, 0.70, 0.85, 0.30, 0.45] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.80, 0.50, 0.60, 0.70] } }
      },
      phoneVerified: true,
      emailVerified: false,
      lastMessage: "چطور میتونم کمک کنم؟",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 6,
      fullName: "حسن احمدی",
      username: "hassan_ahmadi",
      gender: "male",
      age: 24,
      profileImage: "https://i.pravatar.cc/150?u=6",
      haveHouse: false,
      about: "دانشجوی رشته هنر، دنبال هم‌خانه‌ای خلاق و اجتماعی.",
      rentBudget: 6000000,
      depositBudget: 200000000,
      deadline: "۱۴۰۴/۰۲/۱۰",
      city: "اصفهان",
      neighborhood: "چهارباغ",
      tags: ["هنری", "اجتماعی", "خلاق"],
      psychology: {
        mbti: { result: "INTP", completed: true, vectors: { mbti: [0.55, 0.45, 0.70, 0.30, 0.40, 0.60, 0.75, 0.25] } },
        big5: { result: "eacno", completed: true, vectors: { big5: [0.50, 0.40, 0.70, 0.45, 0.65] } },
        disc: { result: "disc", completed: true, vectors: { disc: [0.40, 0.60, 0.75, 0.35] } }
      },
      phoneVerified: false,
      emailVerified: true,
      lastMessage: "اتاق خالی دارید؟",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 7,
      fullName: "زینب عباسی",
      username: "zeinab_abbasi",
      gender: "female",
      age: 26,
      profileImage: "https://i.pravatar.cc/150?u=7",
      haveHouse: false,
      about: "کارشناس اقتصاد، دنبال فضای آرام برای کار.",
      rentBudget: 7500000,
      depositBudget: 280000000,
      deadline: "۱۴۰۴/۰۱/۲۰",
      city: "تهران",
      neighborhood: "ونک",
      tags: ["ساکت", "منظم", "کتابخوان"],
      psychology: {
        mbti: { result: "INFJ", completed: true, vectors: { mbti: [0.35, 0.65, 0.45, 0.55, 0.75, 0.25, 0.50, 0.50] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.40, 0.75, 0.65, 0.35, 0.55] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.45, 0.55, 0.70, 0.40] } }
      },
      phoneVerified: true,
      emailVerified: false,
      lastMessage: "ممنونم، بررسی میکنم",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 8,
      fullName: "رضا مرادی",
      username: "reza_moradi",
      gender: "male",
      age: 31,
      profileImage: "https://i.pravatar.cc/150?u=8",
      haveHouse: true,
      about: "مهندس معماری، دنبال هم‌خانه‌ای با سلیقه.",
      rentBudget: 9000000,
      depositBudget: 350000000,
      deadline: "۱۴۰۴/۰۱/۳۰",
      city: "شیراز",
      neighborhood: "قصردشت",
      tags: ["خلاق", "اجتماعی", "هنری"],
      psychology: {
        mbti: { result: "ISFP", completed: true, vectors: { mbti: [0.30, 0.70, 0.35, 0.65, 0.45, 0.55, 0.40, 0.60] } },
        big5: { result: "eacno", completed: true, vectors: { big5: [0.60, 0.35, 0.45, 0.75, 0.65] } },
        disc: { result: "disc", completed: true, vectors: { disc: [0.35, 0.65, 0.55, 0.45] } }
      },
      phoneVerified: false,
      emailVerified: true,
      lastMessage: "ملک رو نشون میدید؟",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 9,
      fullName: "نرگس رحیمی",
      username: "narges_rahimi",
      gender: "female",
      age: 23,
      profileImage: "https://i.pravatar.cc/150?u=9",
      haveHouse: false,
      about: "دانشجوی روانشناسی، به دنبال محیطی آرام و دوستانه.",
      rentBudget: 5500000,
      depositBudget: 180000000,
      deadline: "۱۴۰۴/۰۱/۱۵",
      city: "مشهد",
      neighborhood: "سجاد",
      tags: ["برونگرا", "کتابخوان", "اجتماعی"],
      psychology: {
        mbti: { result: "ENFJ", completed: true, vectors: { mbti: [0.75, 0.25, 0.65, 0.35, 0.70, 0.30, 0.60, 0.40] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.75, 0.65, 0.55, 0.40, 0.70] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.80, 0.70, 0.45, 0.55] } }
      },
      phoneVerified: true,
      emailVerified: true,
      lastMessage: "کی میتونیم ملاقات کنیم؟",
      time: "دیروز",
      unread: 0,
      type: "private"
    },
    {
      id: 10,
      fullName: "امیررضا حسین‌زاده",
      username: "amirreza_hosseinzadeh",
      gender: "male",
      age: 29,
      profileImage: "https://i.pravatar.cc/150?u=10",
      haveHouse: false,
      about: "برنامه‌نویس و توسعه‌دهنده وب، علاقه‌مند به تکنولوژی.",
      rentBudget: 8500000,
      depositBudget: 300000000,
      deadline: "۱۴۰۴/۰۲/۰۱",
      city: "اصفهان",
      neighborhood: "چهارباغ",
      tags: ["فعال", "ساکت", "مسئولیت‌پذیر"],
      psychology: {
        mbti: { result: "INTP", completed: true, vectors: { mbti: [0.45, 0.55, 0.65, 0.35, 0.40, 0.60, 0.80, 0.20] } },
        big5: { result: "EACNO", completed: true, vectors: { big5: [0.40, 0.60, 0.75, 0.25, 0.50] } },
        disc: { result: "DISC", completed: true, vectors: { disc: [0.50, 0.50, 0.80, 0.30] } }
      },
      phoneVerified: true,
      emailVerified: true,
      lastMessage: "کد رو چک کردم، اوکیه",
      time: "دیروز",
      unread: 0,
      type: "private"
    }
  ];

  const GROUP_DATA = [
    {
      id: 1001,
      fullName: "گروه مطالعه (ادمین)",
      username: "study_group",
      gender: "male",
      age: 0,
      profileImage: "https://i.pravatar.cc/150?u=group1",
      haveHouse: false,
      about: "",
      rentBudget: 0,
      depositBudget: 0,
      deadline: "",
      city: "",
      neighborhood: "",
      tags: [],
      psychology: {
        mbti: { result: "", completed: false, vectors: {} },
        big5: { result: "", completed: false, vectors: {} },
        disc: { result: "", completed: false, vectors: {} }
      },
      phoneVerified: false,
      emailVerified: false,
      lastMessage: "جلسه فردا ساعت ۳ هست.",
      time: "۰۹:۱۵",
      unread: 1,
      type: "group",
      adminId: "current", 
      members: ["current", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    },
    {
      id: 1002,
      fullName: "گروه هم‌اتاقی‌ها (ادمین)",
      username: "roommate_group",
      gender: "female",
      age: 0,
      profileImage: "https://i.pravatar.cc/150?u=group2",
      haveHouse: false,
      about: "",
      rentBudget: 0,
      depositBudget: 0,
      deadline: "",
      city: "",
      neighborhood: "",
      tags: [],
      psychology: {
        mbti: { result: "", completed: false, vectors: {} },
        big5: { result: "", completed: false, vectors: {} },
        disc: { result: "", completed: false, vectors: {} }
      },
      phoneVerified: false,
      emailVerified: false,
      lastMessage: "گروه هم‌اتاقی‌ها ایجاد شد",
      time: "همین الان",
      unread: 0,
      type: "group",
      adminId: "current",
      members: ["current", 1, 2, 3, 4, 5]
    },
    {
      id: 1003,
      fullName: "گروه ورزش (ممبر)",
      username: "sports_group",
      gender: "male",
      age: 0,
      profileImage: "https://i.pravatar.cc/150?u=group3",
      haveHouse: false,
      about: "",
      rentBudget: 0,
      depositBudget: 0,
      deadline: "",
      city: "",
      neighborhood: "",
      tags: [],
      psychology: {
        mbti: { result: "", completed: false, vectors: {} },
        big5: { result: "", completed: false, vectors: {} },
        disc: { result: "", completed: false, vectors: {} }
      },
      phoneVerified: false,
      emailVerified: false,
      lastMessage: "برنامه هفتگی ارسال شد",
      time: "دیروز",
      unread: 0,
      type: "group",
      adminId: 2,
      members: ["current", 3, 5, 7, 9]
    },
    {
      id: 1004,
      fullName: "گروه فیلم و سریال (ممبر)",
      username: "movies_group",
      gender: "female",
      age: 0,
      profileImage: "https://i.pravatar.cc/150?u=group4",
      haveHouse: false,
      about: "",
      rentBudget: 0,
      depositBudget: 0,
      deadline: "",
      city: "",
      neighborhood: "",
      tags: [],
      psychology: {
        mbti: { result: "", completed: false, vectors: {} },
        big5: { result: "", completed: false, vectors: {} },
        disc: { result: "", completed: false, vectors: {} }
      },
      phoneVerified: false,
      emailVerified: false,
      lastMessage: "فیلم جدید معرفی شد",
      time: "دیروز",
      unread: 2,
      type: "group",
      adminId: 4,
      members: ["current", 1, 6, 8, 10]
    },
    {
      id: 1005,
      fullName: "گروه کتاب‌خوانی (درخواست)",
      username: "book_group",
      gender: "female",
      age: 0,
      profileImage: "https://i.pravatar.cc/150?u=group5",
      haveHouse: false,
      about: "",
      rentBudget: 0,
      depositBudget: 0,
      deadline: "",
      city: "",
      neighborhood: "",
      tags: [],
      psychology: {
        mbti: { result: "", completed: false, vectors: {} },
        big5: { result: "", completed: false, vectors: {} },
        disc: { result: "", completed: false, vectors: {} }
      },
      phoneVerified: false,
      emailVerified: false,
      lastMessage: "درخواست عضویت",
      time: "همین الان",
      unread: 0,
      type: "group",
      adminId: "current",
      members: ["current", 2, 4, 6, 8, 10]
    }
  ];

  const FAKE_USERS_AND_GROUPS = [...FAKE_USERS_DATA, ...GROUP_DATA];

  const FAKE_MESSAGES_DATA = {
    1: [],
    2: [
      { id: 201, text: "جلسه فردا ساعت ۳ هست.", time: "۱۰:۲۴", isMe: false, senderId: 2, senderName: "علی رضایی" },
      { id: 202, text: "باشه حتما حضور دارم.", time: "۱۰:۲۶", isMe: true, senderId: "current", senderName: "من" }
    ],
    1001: [
      { id: 101, text: "جلسه فردا ساعت ۳ هست.", time: "۱۰:۲۴", isMe: false, senderId: 2, senderName: "علی رضایی" },
      { id: 102, text: "باشه حتما حضور دارم.", time: "۱۰:۲۶", isMe: true, senderId: "current", senderName: "من" },
      { id: 103, text: "من هم میام.", time: "۱۰:۲۸", isMe: false, senderId: 3, senderName: "سارا حسینی" },
      { id: 104, text: "عالی! منتظریم.", time: "۱۰:۳۰", isMe: false, senderId: 1, senderName: "زهرا محمدی" }
    ],
    1002: [
      { id: 201, text: "سلام به گروه هم‌اتاقی‌ها خوش آمدید.", time: "۱۰:۰۰", isMe: true, senderId: "current", senderName: "من" },
      { id: 202, text: "ممنون از دعوتتون.", time: "۱۰:۰۵", isMe: false, senderId: 5, senderName: "فاطمه نوری" },
      { id: 203, text: "خوشحالم که عضو شدم.", time: "۱۰:۰۷", isMe: false, senderId: 2, senderName: "علی رضایی" }
    ],
    1003: [
      { id: 301, text: "برنامه هفتگی ارسال شد", time: "۰۹:۰۰", isMe: false, senderId: 2, senderName: "علی رضایی" },
      { id: 302, text: "ممنون، حتما بررسی میکنم.", time: "۰۹:۱۰", isMe: true, senderId: "current", senderName: "من" },
      { id: 303, text: "من میتونم سه‌شنبه بیام.", time: "۰۹:۱۵", isMe: false, senderId: 7, senderName: "زینب عباسی" }
    ],
    1004: [
      { id: 401, text: "فیلم جدید معرفی شد", time: "۰۸:۰۰", isMe: false, senderId: 4, senderName: "محمد کریمی" },
      { id: 402, text: "عالی بود، ممنون.", time: "۰۸:۱۵", isMe: true, senderId: "current", senderName: "من" },
      { id: 403, text: "کی میتونیم ببینیمش؟", time: "۰۸:۲۰", isMe: false, senderId: 1, senderName: "زهرا محمدی" }
    ],
    1005: []
  };

  const [pendingRequests, setPendingRequests] = useState([
    { id: 101, type: "private", fromUserId: 1, toUserId: "current", status: "pending", targetChatId: 1, targetName: "زهرا محمدی" },
    { id: 102, type: "group", fromUserId: 3, toUserId: "current", status: "pending", targetChatId: 1005, targetName: "گروه کتاب‌خوانی (درخواست)" }
  ]);

  // ==================== بارگذاری گروه‌ها از API ====================
  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await api.listMyGroups();
      console.log("گروه‌های من:", data);
      // فعلاً فقط لاگ می‌کنیم، هنوز به لیست اضافه نمی‌کنیم
    } catch (error) {
      console.error("Error loading groups:", error);
    } finally {
      setLoading(false);
    }
  };

  // ==================== منطق‌های قبلی (همونまま) ====================
  const allChats = FAKE_USERS_AND_GROUPS.filter(u => u.type === "private" || u.type === "group");
  
  const pendingChats = allChats.filter(chat => 
    pendingRequests.some(r => r.targetChatId === chat.id)
  ).map(chat => ({ ...chat, isPending: true }));

  const activeChats = allChats.filter(chat => 
    !pendingRequests.some(r => r.targetChatId === chat.id)
  ).map(chat => ({ ...chat, isPending: false }));

  const chatsList = [...pendingChats, ...activeChats];

  // ==================== هندلرها ====================
  const handleSelect = (chat) => {
    const fullChatData = FAKE_USERS_AND_GROUPS.find(u => u.id === chat.id);
    setActiveChat(fullChatData);
    setCurrentView(fullChatData.type === "private" ? "private" : "group");
  };

  const handleBack = () => {
    setCurrentView("list");
    setActiveChat(null);
  };

  const handleDeleteChat = (chatId) => {
    setPendingRequests(prev => prev.filter(r => r.targetChatId !== chatId));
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

  // ==================== ایجاد گروه (با API) ====================
  const handleCreateGroup = async (groupName, memberIds) => {
    try {
      setLoading(true);
      // استفاده از API: POST /api/group/create/
      const group = await api.createGroup({
        name: groupName || "گروه جدید",
        description: "",
        picture: ""
      });
      
      console.log("گروه ایجاد شد:", group);
      
      // اضافه کردن به لیست FAKE برای نمایش
      const newGroup = {
        id: group.id,
        fullName: group.name || groupName || "گروه جدید",
        username: `group_${group.id}`,
        gender: "male",
        age: 0,
        profileImage: null,
        haveHouse: false,
        about: "",
        rentBudget: 0,
        depositBudget: 0,
        deadline: "",
        city: "",
        neighborhood: "",
        tags: [],
        psychology: { mbti: { result: "", completed: false, vectors: {} }, big5: { result: "", completed: false, vectors: {} }, disc: { result: "", completed: false, vectors: {} } },
        phoneVerified: false,
        emailVerified: false,
        lastMessage: "گروه ایجاد شد",
        time: "همین الان",
        unread: 0,
        type: "group",
        adminId: "current",
        members: ["current"]
      };
      FAKE_USERS_AND_GROUPS.push(newGroup);
      
      setCreatedGroupLink(`group/${group.id}`);
      setGroupCreationStep("link");
    } catch (error) {
      console.error("Error creating group:", error);
      alert("خطا در ایجاد گروه");
    } finally {
      setLoading(false);
    }
  };

  // ==================== کپی لینک (همونまま) ====================
  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(createdGroupLink);
    setShowNewGroupModal(false);
    setGroupCreationStep("form");
    setShowPlusMenu(false);
  };

  // ==================== افزودن مخاطب (با API) ====================
  const handleAddContact = async (userId) => {
    try {
      setLoading(true);
      // استفاده از API: POST /api/group/{group_id}/request/
      // برای چت خصوصی، فعلاً از همین استفاده میکنیم
      await api.sendGroupJoinRequest(parseInt(userId));
      
      // حالت Mock (برای نمایش)
      const targetUser = FAKE_USERS_DATA.find(u => u.id === parseInt(userId));
      if (targetUser) {
        setPendingRequests(prev => [...prev, { 
          id: Date.now(), 
          type: "private", 
          fromUserId: "current", 
          toUserId: parseInt(userId), 
          status: "pending", 
          targetChatId: targetUser.id, 
          targetName: targetUser.fullName 
        }]);
      }
      setShowAddContactModal(false);
      setShowPlusMenu(false);
    } catch (error) {
      console.error("Error adding contact:", error);
      alert("خطا در ارسال درخواست");
    } finally {
      setLoading(false);
    }
  };

  // ==================== عضویت در گروه (با API) ====================
  const handleJoinGroup = async (link) => {
    try {
      setLoading(true);
      // استفاده از API: POST /api/group/{group_id}/request/
      // یا POST /api/group/invites/{invite_id}/accept/
      const groupId = parseInt(link);
      await api.sendGroupJoinRequest(groupId);
      
      setShowJoinGroupModal(false);
      setShowPlusMenu(false);
      alert("درخواست عضویت ارسال شد");
    } catch (error) {
      console.error("Error joining group:", error);
      alert("خطا در ارسال درخواست عضویت");
    } finally {
      setLoading(false);
    }
  };

  // ==================== خروج از گروه (برای ارسال به GroupChat) ====================
  const handleLeaveGroup = async (groupId) => {
    try {
      setLoading(true);
      await api.leaveGroup(groupId);
      // حذف از لیست
      const index = FAKE_USERS_AND_GROUPS.findIndex(g => g.id === groupId);
      if (index !== -1) {
        FAKE_USERS_AND_GROUPS.splice(index, 1);
      }
      if (activeChat && activeChat.id === groupId) {
        handleBack();
      }
    } catch (error) {
      console.error("Error leaving group:", error);
      alert("خطا در خروج از گروه");
    } finally {
      setLoading(false);
    }
  };

  // ==================== افزودن عضو (برای ارسال به GroupChat) ====================
  const handleAddMember = async (groupId, userId) => {
    try {
      setLoading(true);
      await api.inviteToGroup(groupId, userId);
      alert("دعوت نامه ارسال شد");
    } catch (error) {
      console.error("Error adding member:", error);
      alert("خطا در ارسال دعوت نامه");
    } finally {
      setLoading(false);
    }
  };

  // ==================== حذف عضو (برای ارسال به GroupChat) ====================
  const handleRemoveMember = async (groupId, userId) => {
    try {
      setLoading(true);
      await api.removeMemberFromGroup(groupId, userId);
      alert("عضو حذف شد");
    } catch (error) {
      console.error("Error removing member:", error);
      alert("خطا در حذف عضو");
    } finally {
      setLoading(false);
    }
  };

  // ==================== ارسال پیام (برای ارسال به GroupChat) ====================
  const handleSendMessage = async (chatId, content) => {
    try {
      // اگر API برای ارسال پیام دارید
      // await api.sendGroupMessage(chatId, content);
      console.log("پیام ارسال شد:", { chatId, content });
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div dir="rtl" className="h-screen w-screen bg-[#f5f6fa] flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col w-full h-full overflow-hidden relative">
        {currentView === "list" && (
          <ChatList 
            chats={chatsList} 
            onChatSelect={handleSelect} 
            showPlusMenu={showPlusMenu}
            setShowPlusMenu={setShowPlusMenu}
            onCreateGroup={() => { setShowNewGroupModal(true); setShowPlusMenu(false); }}
            onAddContact={() => { setShowAddContactModal(true); setShowPlusMenu(false); }}
            onJoinGroup={() => { setShowJoinGroupModal(true); setShowPlusMenu(false); }}
            onDeleteChat={handleDeleteChat}
          />
        )}

        {currentView === "private" && activeChat && (
          <PrivateChat 
            chat={activeChat} 
            messages={FAKE_MESSAGES_DATA[activeChat.id] || []} 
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
            messages={FAKE_MESSAGES_DATA[activeChat.id] || []} 
            allUsers={FAKE_USERS_DATA}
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

        {/* ==================== مودال‌ها ==================== */}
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
                        const memberIds = members ? members.split(',').map(m => parseInt(m.trim())) : [];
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