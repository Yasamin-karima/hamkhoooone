import { useState, useRef, useEffect } from "react";
import { Users, Sparkles, RefreshCw, Loader2, UserCircle2, Send, Bot, User, MessageCircle } from "lucide-react";
import BottomNav from "../BottomNav";

// ============================================================================
// API INTEGRATION POINT #1 — "Find a homemate" button
// ============================================================================
// There is no real LLM behind this tab. The backend exposes a matching
// endpoint that takes the current user's ID and returns the usernames of
// other users whose personality vector is compatible with theirs.
//
// We currently have a Swagger/OpenAPI spec for this service but haven't
// confirmed which endpoint/response shape is the correct, stable one yet.
// Once that's confirmed, replace the mock logic inside `fetchRoommateMatches`
// below with a real call. Everything else in this file (loading state,
// rendering, error handling, retry) already expects the shape described
// in the comments here, so ideally you only need to touch this one function.
//
// Suggested real implementation (adjust to match the actual Swagger contract):
//
//   const fetchRoommateMatches = async (userId) => {
//     const response = await fetch(`${API_BASE_URL}/api/ai/roommate-matches`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         // Authorization: `Bearer ${authToken}`,
//       },
//       body: JSON.stringify({ userId }),
//     });
//
//     if (!response.ok) {
//       throw new Error(`Match request failed with status ${response.status}`);
//     }
//
//     const data = await response.json();
//
//     // NOTE: confirm the actual field names from Swagger once known.
//     // Assumed shape: { matches: [{ userId, username, compatibilityScore }] }
//     return data.matches.map((m) => ({
//       userId: m.userId,
//       username: m.username,
//       compatibilityScore: m.compatibilityScore, // 0-100, optional
//     }));
//   };
//
// TODO: replace with the auth-derived current user id (e.g. from context,
// a hook like useAuth(), or wherever the logged-in user's id already lives
// elsewhere in the app). Hardcoded here as a placeholder only.
const CURRENT_USER_ID = "REPLACE_WITH_AUTH_USER_ID";

// Mock implementation — swap this out for the real call above once the
// Swagger endpoint is confirmed. Simulates network delay and returns
// fake usernames so the UI can be built/tested independently of the backend.
const fetchRoommateMatches = async (userId) => {
  await new Promise((resolve) => setTimeout(resolve, 1800));

  const mockUsernames = [
    "sara_m", "ali.reza", "niloofar_k", "amir_h", "mahsa_j"
  ];

  // Return a random subset of 2-4 "matches" to mimic a real response.
  const count = 2 + Math.floor(Math.random() * 3);
  const shuffled = [...mockUsernames].sort(() => Math.random() - 0.5);

  return shuffled.slice(0, count).map((username, i) => ({
    userId: `mock-${i}`,
    username,
    compatibilityScore: 70 + Math.floor(Math.random() * 30),
  }));
};
// ============================================================================

// ============================================================================
// API INTEGRATION POINT #2 — LLM chat (future work)
// ============================================================================
// This tab is UI-only for now: it shows the chat layout and cycles through
// canned responses so the page feels complete, but nothing here talks to a
// real model yet. Once we have an LLM endpoint to hit (own hosted model,
// Anthropic API, or whatever we settle on), replace the body of
// `getChatResponse` below with a real call.
//
// Things to decide before wiring this up for real:
//   - Endpoint/provider: our own backend proxying an LLM vs. calling a
//     model API directly from the client (probably NOT direct from client,
//     for auth/key-safety reasons — route it through our backend).
//   - Whether the assistant should get the user's personality vector /
//     match context as system context, so it can talk about their
//     roommate search specifically instead of being a generic chatbot.
//   - Conversation history: right now `messages` only lives in local state.
//     A real integration likely needs to send prior turns (or a server-side
//     session id) with each request so the model has context.
//   - Streaming vs. single response: if the backend supports streaming,
//     `isLoading` + a single appended message won't be enough; we'd want
//     to append tokens as they arrive instead.
//
// Suggested real implementation shape (adjust to actual backend contract):
//
//   const getChatResponse = async (userMessage, conversationHistory) => {
//     const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         // Authorization: `Bearer ${authToken}`,
//       },
//       body: JSON.stringify({
//         userId: CURRENT_USER_ID,
//         message: userMessage,
//         history: conversationHistory, // [{ sender, text }, ...]
//       }),
//     });
//
//     if (!response.ok) {
//       throw new Error(`Chat request failed with status ${response.status}`);
//     }
//
//     const data = await response.json();
//     return data.reply; // adjust field name based on actual backend response shape
//   };
//
// Mock implementation used for now — replace with the above once the
// chat endpoint exists.
const getChatResponse = async (userMessage, conversationHistory) => {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const responses = [
    "ممنون از سوالت! در حال حاضر در حال توسعه این بخش هستیم.",
    "سوال خوبی پرسیدید. تیم ما به زودی پاسخ کامل را ارائه خواهد داد.",
    "این یک پاسخ نمونه از هوش مصنوعی است. به زودی قابلیت‌های بیشتری اضافه می‌شود.",
    "در حال یادگیری و بهبود هستیم. سوال شما ثبت شد!"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
};
// ============================================================================

// Sub-component: the "find a homemate" button + results flow.
function MatchFinder() {
  // view: "idle" -> "loading" -> "results" | "error"
  const [view, setView] = useState("idle");
  const [matches, setMatches] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const handleFindMatches = async () => {
    setView("loading");
    setErrorMessage("");

    try {
      const results = await fetchRoommateMatches(CURRENT_USER_ID);
      setMatches(results);
      setView("results");
    } catch (err) {
      setErrorMessage("مشکلی در دریافت پیشنهادها پیش آمد. لطفاً دوباره تلاش کنید.");
      setView("error");
    }
  };

  return (
    <div className="min-h-[calc(100vh-430px)] p-6 flex flex-col items-center justify-center">

      {/* Idle state: explanation + CTA button */}
      {view === "idle" && (
        <div className="text-center max-w-md mx-auto py-10">
          <div className="bg-indigo-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Users className="text-indigo-500" size={36} />
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            آماده‌ای هم‌خانه مناسبت رو پیدا کنی؟
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            با استفاده از نتایج تست شخصیت‌شناسی‌ات، افرادی که بیشترین
            سازگاری رو با تو دارن پیدا می‌کنیم.
          </p>
          <button
            onClick={handleFindMatches}
            className="px-8 py-3.5 rounded-2xl text-white font-medium bg-linear-to-r from-indigo-500 to-sky-500 hover:shadow-lg hover:scale-105 transition-all inline-flex items-center gap-2"
          >
            <Sparkles size={18} />
            پیدا کردن هم‌خانه مناسب
          </button>
        </div>
      )}

      {/* Loading state */}
      {view === "loading" && (
        <div className="text-center py-10">
          <Loader2 className="animate-spin text-indigo-500 mx-auto mb-4" size={40} />
          <p className="text-sm text-gray-500">در حال تحلیل شخصیت شما...</p>
        </div>
      )}

      {/* Error state */}
      {view === "error" && (
        <div className="text-center max-w-md mx-auto py-10">
          <p className="text-sm text-red-500 mb-6">{errorMessage}</p>
          <button
            onClick={handleFindMatches}
            className="px-6 py-3 rounded-2xl text-white font-medium bg-linear-to-r from-indigo-500 to-sky-500 hover:shadow-lg transition-all inline-flex items-center gap-2"
          >
            <RefreshCw size={16} />
            تلاش دوباره
          </button>
        </div>
      )}

      {/* Results state */}
      {view === "results" && (
        <div className="w-full">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-gray-700">
              {matches.length} هم‌خانه پیشنهادی برای شما
            </h2>
            <button
              onClick={handleFindMatches}
              className="text-xs text-indigo-600 font-medium flex items-center gap-1 hover:text-indigo-700"
            >
              <RefreshCw size={14} />
              به‌روزرسانی پیشنهادها
            </button>
          </div>

          <div className="space-y-3">
            {matches.map((match) => (
              <div
                key={match.userId}
                className="flex items-center gap-4 bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                  <UserCircle2 className="text-indigo-500" size={26} />
                </div>
                <div className="flex-1 min-w-0 text-right">
                  <p className="text-sm font-bold text-gray-800 truncate">
                    {match.username}
                  </p>
                  {typeof match.compatibilityScore === "number" && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      {match.compatibilityScore}% سازگاری
                    </p>
                  )}
                </div>
                {typeof match.compatibilityScore === "number" && (
                  <div className="shrink-0 bg-indigo-500/10 text-indigo-600 text-xs font-bold px-3 py-1.5 rounded-full">
                    {match.compatibilityScore}%
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

// Sub-component: the chat UI (currently talks to the mock `getChatResponse`
// above; see API INTEGRATION POINT #2 for how to wire up a real LLM later).
function ChatWindow() {
  const [messages, setMessages] = useState([
    { id: 1, text: "سلام! چطور می‌توانم به شما کمک کنم؟", sender: "ai" }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputText,
      sender: "user"
    };

    const historyForRequest = messages; // snapshot before appending, for API integration point #2
    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      // Swap `getChatResponse` for a real LLM call — see
      // API INTEGRATION POINT #2 near the top of this file.
      const replyText = await getChatResponse(userMessage.text, historyForRequest);
      const aiResponse = {
        id: Date.now() + 1,
        text: replyText,
        sender: "ai"
      };
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div className="h-[calc(100vh-430px)] overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={"flex items-start gap-3 " + (message.sender === "user" ? "flex-row" : "flex-row-reverse")}
          >
            {message.sender === "user" ? (
              <>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-indigo-500">
                  <User size={20} className="text-white" />
                </div>
                <div className="max-w-[70%] rounded-2xl px-5 py-3 bg-indigo-500 text-white rounded-tr-none">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-right">{message.text}</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-gray-200">
                  <Bot size={20} className="text-gray-600" />
                </div>
                <div className="max-w-[70%] rounded-2xl px-5 py-3 bg-gray-100 text-gray-800 rounded-tl-none">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-right">{message.text}</p>
                </div>
              </>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 flex-row-reverse">
            <div className="w-10 h-10 rounded-2xl bg-gray-200 flex items-center justify-center shrink-0">
              <Bot size={20} className="text-gray-600" />
            </div>
            <div className="bg-gray-100 rounded-2xl rounded-tl-none px-5 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="پیام خود را بنویسید..."
              className="w-full resize-none rounded-2xl border border-gray-300 px-5 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all text-right"
              rows="2"
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !inputText.trim()}
            className={"px-6 py-3 rounded-2xl text-white font-medium transition-all flex items-center gap-2 " + (isLoading || !inputText.trim() ? "bg-gray-300 cursor-not-allowed" : "bg-linear-to-r from-indigo-500 to-sky-500 hover:shadow-lg hover:scale-105")}
          >
            <Send size={18} />
            ارسال
          </button>
        </div>
      </div>
    </>
  );
}

export default function AIPage() {
  // Which tab is active: "match" (button + results) or "chat" (LLM chat).
  const [activeTab, setActiveTab] = useState("match");

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 md:pt-16">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-[35px] shadow-sm overflow-hidden">
          <div className="bg-linear-to-r from-indigo-500 to-sky-500 p-6">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-2xl">
                {activeTab === "match" ? (
                  <Users className="text-white" size={28} />
                ) : (
                  <Bot className="text-white" size={28} />
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  {activeTab === "match" ? "پیشنهاد هم‌خانه" : "دستیار هوش مصنوعی"}
                </h1>
                <p className="text-white/80 text-sm">
                  {activeTab === "match" ? "بر اساس تست شخصیت‌شناسی شما" : "همیشه آنلاین برای کمک به شما"}
                </p>
              </div>
              <div className="mr-auto flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                <Sparkles size={14} className="text-white" />
                <span className="text-white text-xs">فعال</span>
              </div>
            </div>
          </div>

          {/* Tab switch: choose between the match-finder button UI and LLM chat */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              onClick={() => setActiveTab("match")}
              className={
                "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-all border-b-2 " +
                (activeTab === "match"
                  ? "text-indigo-600 border-indigo-500 bg-white"
                  : "text-gray-500 border-transparent hover:text-gray-700")
              }
            >
              <Users size={16} />
              پیدا کردن هم‌خانه
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={
                "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-all border-b-2 " +
                (activeTab === "chat"
                  ? "text-indigo-600 border-indigo-500 bg-white"
                  : "text-gray-500 border-transparent hover:text-gray-700")
              }
            >
              <MessageCircle size={16} />
              گفتگو با هوش مصنوعی
            </button>
          </div>

          {activeTab === "match" ? <MatchFinder /> : <ChatWindow />}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
