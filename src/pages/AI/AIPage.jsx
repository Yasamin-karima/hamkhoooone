import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import BottomNav from "../BottomNav";

export default function AIPage() {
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

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    setTimeout(() => {
      const responses = [
        "ممنون از سوالت! در حال حاضر در حال توسعه این بخش هستیم.",
        "سوال خوبی پرسیدید. تیم ما به زودی پاسخ کامل را ارائه خواهد داد.",
        "این یک پاسخ نمونه از هوش مصنوعی است. به زودی قابلیت‌های بیشتری اضافه می‌شود.",
        "در حال یادگیری و بهبود هستیم. سوال شما ثبت شد!"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const aiResponse = {
        id: Date.now() + 1,
        text: randomResponse,
        sender: "ai"
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 md:pt-16">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-[35px] shadow-sm overflow-hidden">
          <div className="bg-linear-to-r from-indigo-500 to-sky-500 p-6">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-2xl">
                <Bot className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">دستیار هوش مصنوعی</h1>
                <p className="text-white/80 text-sm">همیشه آنلاین برای کمک به شما</p>
              </div>
              <div className="mr-auto flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                <Sparkles size={14} className="text-white" />
                <span className="text-white text-xs">فعال</span>
              </div>
            </div>
          </div>

          <div className="h-[calc(100vh-380px)] overflow-y-auto p-6 space-y-4">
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
        </div>
      </div>
      <BottomNav />
    </div>
  );
}