import { useEffect, useState } from "react";
import ProfileInfoCard from "./ProfileInfoCard";
import HousingSection from "./HousingSection";
import BadgesSection from "./BadgesSection";
import PsychologySection from "./PsychologySection";
import BottomNav from "../BottomNav";
import { getProfile } from "../../lib/api";

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDelta = today.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

function mapProfileToUser(profile) {
  const defaultImage = profile.gender === "male" 
    ? "/images/default-male.png" 
    : "/images/default-female.png";

  return {
    id: profile.id || "",
    username: profile.username || "",
    fullName: profile.name || "",
    phone: profile.phone || null,
    phoneVerified: profile.phone_verified || false,
    email: profile.email || "",
    emailVerified: profile.email_verified || false,
    profileImage: profile.picture || defaultImage,
    gender: profile.gender || "male",
    age: calculateAge(profile.birth_date),
    about: profile.bio || "",
    rentBudget: profile.budget_min ?? "",
    depositBudget: profile.budget_max ?? "",
    haveHouse: profile.have_house || false,
    city: profile.city || "",
    neighborhood: profile.neighborhood || "",
    deadline: profile.deadline || "",
    tags: [],
    psychology: profile.psychology || {
      mbti: {
        result: "",
        completed: false,
        vectors: { mbti: [] }
      },
      big5: {
        result: "",
        completed: false,
        vectors: { big5: [] }
      },
      disc: {
        result: "",
        completed: false,
        vectors: { disc: [] }
      }
    },
    createdAt: profile.created_at || "",
    updatedAt: profile.updated_at || "",
  };
}

function mapUserToProfilePayload(user) {
  return {
    name: user.fullName || "",
    picture: user.profileImage || "",
    gender: user.gender || "male",
    bio: user.about || "",
    budget_min: user.rentBudget || null,
    budget_max: user.depositBudget || null,
    have_house: user.haveHouse || false,
    city: user.city || "",
    neighborhood: user.neighborhood || "",
    deadline: user.deadline || "",
    phone: user.phone || null,
    phone_verified: user.phoneVerified || false,
    email: user.email || "",
    email_verified: user.emailVerified || false,
    psychology: user.psychology || null,
  };
}

function isProfileComplete(user) {
  const requiredFields = [
    user.fullName,
    user.gender,
    user.about,
    user.rentBudget,
    user.depositBudget,
    user.city,
    user.neighborhood,
  ];
  return requiredFields.every(field => field && field.toString().trim() !== "");
}

function getMissingFields(user) {
  const missing = [];
  if (!user.fullName || !user.fullName.trim()) missing.push("نام و نام خانوادگی");
  if (!user.gender) missing.push("جنسیت");
  if (!user.about || !user.about.trim()) missing.push("درباره من");
  if (!user.rentBudget || !user.rentBudget.toString().trim()) missing.push("بودجه اجاره");
  if (!user.depositBudget || !user.depositBudget.toString().trim()) missing.push("بودجه رهن");
  if (!user.city || !user.city.trim()) missing.push("شهر");
  if (!user.neighborhood || !user.neighborhood.trim()) missing.push("محله");
  return missing;
}

export default function ProfilePage() {
  const [user, setUser] = useState({
    id: "",
    username: "",
    fullName: "",
    phone: null,
    phoneVerified: false,
    email: "",
    emailVerified: false,
    profileImage: null,
    gender: "male",
    age: null,
    about: "",
    rentBudget: "",
    depositBudget: "",
    haveHouse: false,
    city: "",
    neighborhood: "",
    deadline: "",
    tags: [],
    psychology: {
      mbti: {
        result: "",
        completed: false,
        vectors: { mbti: [] }
      },
      big5: {
        result: "",
        completed: false,
        vectors: { big5: [] }
      },
      disc: {
        result: "",
        completed: false,
        vectors: { disc: [] }
      }
    },
    createdAt: "",
    updatedAt: "",
  });
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showCompletionWarning, setShowCompletionWarning] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
        const profile = await getProfile();
        if (isMounted) {
          setUser(mapProfileToUser(profile));
          setLoadError("");
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(error instanceof Error ? error.message : "خطا در دریافت پروفایل");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const availableTags = [
    "برونگرا", "درونگرا", "کتابخوان", "ورزشکار", "اجتماعی",
    "هنری", "مهمانی", "ساکت", "مسئولیت‌پذیر", "خلاق",
    "سالمند", "مطالعه‌گر", "پر انرژی", "آرام", "شب‌زنده‌دار",
    "کم‌تحرک", "فعال", "منظم", "طبیعت‌دوست",
  ];

  const addTag = (tag) => {
    if (!user.tags.includes(tag)) {
      setUser({ ...user, tags: [...user.tags, tag] });
    }
  };

  const removeTag = (tag) => {
    setUser({ ...user, tags: user.tags.filter((t) => t !== tag) });
  };

  const handleNavigation = (path) => {
    if (!isProfileComplete(user)) {
      setShowCompletionWarning(true);
      setTimeout(() => setShowCompletionWarning(false), 5000);
      return;
    }
  };

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#f5f6fa] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 space-y-6 pb-32">
        {loadError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
            {loadError}
          </div>
        )}

        {showCompletionWarning && (
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-center text-sm text-yellow-700">
            <p className="font-bold mb-2">لطفاً اطلاعات زیر را کامل کنید:</p>
            <p>{getMissingFields(user).join("، ")}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:mt-20 space-y-6">
            <ProfileInfoCard user={user} setUser={setUser} />
          </div>

          <div className="space-y-6">
            <HousingSection user={user} />
            <BadgesSection user={user} setUser={setUser} />
            <PsychologySection user={user} setUser={setUser} />
          </div>
        </div>
      </div>

      <BottomNav onNavigate={handleNavigation} />
    </div>
  );
}