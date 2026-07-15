import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProfileInfoCard from "./ProfileInfoCard";
import HousingSection from "./HousingSection";
import BadgesSection from "./BadgesSection";
import PsychologySection from "./PsychologySection";
import BottomNav from "../BottomNav";
import { getProfile, listProfileTags, getUserTags, addTagToUser, removeTagFromUser, getUserVectors } from "../../lib/api";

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

function generateUsername(name) {
  if (!name) return "example";
  return name.replace(/\s+/g, "_");
}

function mapProfileToUser(profile) {
  const gender = profile.gender || "male";
  const defaultImage = gender === "male" 
    ? "/images/default-male.png" 
    : "/images/default-female.png";
  const username = profile.username || generateUsername(profile.name || profile.email || "example");
  const age = parseInt(profile.occupation) || calculateAge(profile.birth_date);

  return {
    id: profile.id || "",
    username: username,
    fullName: profile.name || profile.username || "نام نام خانوادگی",
    email: profile.email || null,
    phone: profile.phone || null,
    profileImage: profile.picture || defaultImage,
    gender: gender,
    age: age,
    about: profile.bio || "",
    rentBudget: profile.budget_min ?? "",
    depositBudget: profile.budget_max ?? "",
    city: profile.city || "",
    neighborhood: profile.neighborhood || "",
    homieDesired: profile.homie_desired || false,
    haveHouse: false,
    deadline: "۳۰ روز",
    tags: [],
    phoneVerified: false,
    emailVerified: false,
    createdAt: "",
    updatedAt: "",
  };
}

function mapUserToProfilePayload(user) {
  const payload = {};
  if (user.fullName) payload.name = user.fullName;
  if (user.username) payload.username = user.username;
  if (user.gender) payload.gender = user.gender;
  if (user.about) payload.bio = user.about;
  if (user.rentBudget) payload.budget_min = user.rentBudget;
  if (user.depositBudget) payload.budget_max = user.depositBudget;
  if (user.city) payload.city = user.city;
  if (user.neighborhood) payload.neighborhood = user.neighborhood;
  if (user.email) payload.email = user.email;
  if (user.phone) payload.phone = user.phone;
  if (user.homieDesired !== undefined) payload.homie_desired = user.homieDesired;
  if (user.age) payload.occupation = String(user.age);
  return payload;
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
  const navigate = useNavigate();
  const [user, setUser] = useState({
    id: "",
    username: "",
    fullName: "",
    email: "",
    phone: null,
    profileImage: null,
    gender: "male",
    age: null,
    about: "",
    rentBudget: "",
    depositBudget: "",
    city: "",
    neighborhood: "",
    homieDesired: false,
    tags: [],
    createdAt: "",
    updatedAt: "",
  });
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showCompletionWarning, setShowCompletionWarning] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [tagSearch, setTagSearch] = useState("");
  const [vectors, setVectors] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
        const [profile, allTags] = await Promise.all([
          getProfile(),
          listProfileTags()
        ]);
        
        if (isMounted) {
          setUser(mapProfileToUser(profile));
          setAvailableTags(allTags.results || []);
          
          if (profile.id) {
            try {
              const userTags = await getUserTags(profile.id);
              if (isMounted && userTags.results) {
                setUser(prev => ({
                  ...prev,
                  tags: userTags.results.map(t => ({
                    id: t.id,
                    tag: t.tag,
                    name: t.tag_detail?.name || ""
                  }))
                }));
              }
            } catch (tagError) {
              if (isMounted) {
                console.log("Error fetching tags:", tagError.message);
              }
            }
          }
          
          try {
            const userVectors = await getUserVectors();
            if (isMounted) {
              if (Array.isArray(userVectors)) {
                setVectors(userVectors);
              } else if (userVectors && typeof userVectors === 'object') {
                setVectors(Object.values(userVectors));
              } else {
                setVectors([]);
              }
              console.log("Vectors loaded:", userVectors);
            }
          } catch (vectorError) {
            if (isMounted) {
              console.log("No vectors found:", vectorError.message);
              setVectors([]);
            }
          }
          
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

  const addTag = async (tagId, tagName) => {
    if (!user.id) return;
    if (user.tags.length >= 6) {
      alert("حداکثر ۶ تگ می‌توانید انتخاب کنید");
      return;
    }
    if (user.tags.some(t => t.tag === tagId)) return;

    try {
      const result = await addTagToUser(user.id, tagId);
      setUser(prev => ({
        ...prev,
        tags: [...prev.tags, { 
          id: result.id,
          tag: tagId,
          name: tagName 
        }]
      }));
    } catch (error) {
      console.log(error);
      alert("خطا در افزودن تگ");
    }
  };

  const removeTag = async (membershipId) => {
    if (!user.id) return;
    try {
      await removeTagFromUser(user.id, membershipId);
      setUser(prev => ({
        ...prev,
        tags: prev.tags.filter(t => t.id !== membershipId)
      }));
    } catch (error) {
      console.log(error);
      alert("خطا در حذف تگ");
    }
  };

  const handleNavigation = (path) => {
    if (!isProfileComplete(user)) {
      setShowCompletionWarning(true);
      setTimeout(() => setShowCompletionWarning(false), 5000);
      return;
    }
    navigate(path);
  };

  const filteredTags = availableTags.filter(tag =>
    tag.name?.toLowerCase().includes(tagSearch.toLowerCase()) &&
    !user.tags.some(t => t.tag === tag.id)
  );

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

        <button
          onClick={() => {
            localStorage.removeItem("hamkhoone_access_token");
            localStorage.removeItem("hamkhoone_refresh_token");
            window.location.href = "/";
          }}
          className="bg-red-500 text-white px-4 py-2 rounded-lg"
        >
          خروج
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:mt-20 space-y-6">
            <ProfileInfoCard 
              user={user} 
              setUser={setUser}
              availableTags={availableTags}
              tagSearch={tagSearch}
              setTagSearch={setTagSearch}
              filteredTags={filteredTags}
              addTag={addTag}
              removeTag={removeTag}
            />
          </div>

          <div className="space-y-6">
            <HousingSection user={user} setUser={setUser} />
            <BadgesSection user={user} setUser={setUser} />
            <PsychologySection 
              user={user}
              vectors={vectors}
              setVectors={setVectors}
            />
          </div>
        </div>
      </div>

      <BottomNav onNavigate={handleNavigation} />
    </div>
  );
}