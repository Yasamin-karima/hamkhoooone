import { useNavigate, useLocation } from "react-router-dom";
import {
  MessageCircle,
  User,
  DoorOpen,
  Users,
  Bot
} from "lucide-react";

export default function BottomNav({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      name: "پروفایل",
      icon: User,
      path: "/profile",
    },
    {
      name: "هم‌اتاقی‌ها",
      icon: Users,
      path: "/roommate-search",
    },
    {
      name: "هوش مصنوعی",
      icon: Bot,
      path: "/ai",
      center: true,
    },
    {
      name: "اتاق‌ها",
      icon: DoorOpen,
      path: "/room-search",
    },
    {
      name: "چت‌ها",
      icon: MessageCircle,
      path: "/chats",
    },
  ];

  const handleNavigation = (path, e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigate(path);
    }
  };

  const isActive = (path) => {
    if (path === "/profile" && location.pathname === "/profile") return true;
    if (path === "/roommate-search" && location.pathname.startsWith("/roommate-search")) return true;
    if (path === "/room-search" && location.pathname.startsWith("/room-search")) return true;
    if (path === "/chats" && location.pathname.startsWith("/chats")) return true;
    if (path === "/ai" && location.pathname === "/ai") return true;
    return false;
  };

  return (
    <>
      <div className="md:hidden fixed bottom-4 left-4 right-4 max-w-md mx-auto bg-white rounded-[30px] shadow-xl p-4 z-50">
        <div className="flex justify-around items-end">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.path);

            if (tab.center) {
              return (
                <a
                  key={tab.path}
                  href={tab.path}
                  onClick={(e) => handleNavigation(tab.path, e)}
                  className="flex flex-col items-center"
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center -mt-10 shadow-lg transition ${active ? "bg-indigo-700" : "bg-indigo-600"} text-white hover:bg-indigo-700`}>
                    <Icon size={26} />
                  </div>
                  <span className={`text-xs mt-1 transition ${active ? "text-indigo-600 font-bold" : "text-gray-500"}`}>
                    {tab.name}
                  </span>
                </a>
              );
            }

            return (
              <a
                key={tab.path}
                href={tab.path}
                onClick={(e) => handleNavigation(tab.path, e)}
                className={`flex flex-col items-center text-xs transition ${active ? "text-indigo-600 font-bold" : "text-gray-500 hover:text-indigo-600"}`}
              >
                <Icon size={22} />
                <span className="mt-1">{tab.name}</span>
              </a>
            );
          })}
        </div>
      </div>

      <div className="hidden md:block fixed top-0 left-0 right-0 bg-white shadow-md z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-center items-center gap-8 h-16">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.path);

              if (tab.center) {
                return (
                  <a
                    key={tab.path}
                    href={tab.path}
                    onClick={(e) => handleNavigation(tab.path, e)}
                    className="flex flex-col items-center"
                  >
                    <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full transition ${active ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-indigo-600"}`}>
                      <Icon size={20} />
                      <span className="text-sm font-medium">{tab.name}</span>
                    </div>
                  </a>
                );
              }

              return (
                <a
                  key={tab.path}
                  href={tab.path}
                  onClick={(e) => handleNavigation(tab.path, e)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition ${active ? "text-indigo-600 font-bold" : "text-gray-500 hover:text-indigo-600"}`}
                >
                  <Icon size={20} />
                  <span className="text-sm font-medium">{tab.name}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}