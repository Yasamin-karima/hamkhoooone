import { useParams, useNavigate } from "react-router-dom";
import { ArrowRight, Phone, Mail } from "lucide-react";
import { useState, useEffect } from "react";
import BottomNav from "../BottomNav";
import { listUsers, getUserTags, listUserVectors, getProfile } from "../../lib/api";

const DEFAULT_MALE_IMAGE = "https://uploadkon.ir/uploads/649a15_26default-male.png";
const DEFAULT_FEMALE_IMAGE = "https://uploadkon.ir/uploads/e4bb15_26default-female.png";

export default function RoommateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roommate, setRoommate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tags, setTags] = useState([]);
  const [vectors, setVectors] = useState([]);

  useEffect(() => {
    async function loadRoommate() {
      try {
        setLoading(true);
        const response = await listUsers({ homie_desired: true });
        const users = response.results || [];
        const foundUser = users.find(user => user.id === id);
        
        if (foundUser) {
          const fullProfile = await getProfile(foundUser.id);
          
          const age = parseInt(fullProfile.occupation) || calculateAge(fullProfile.birth_date);
          
          const gender = fullProfile.gender || "male";
          const defaultImage = gender === "male" ? DEFAULT_MALE_IMAGE : DEFAULT_FEMALE_IMAGE;
          
          setRoommate({
            id: fullProfile.id,
            fullName: fullProfile.name || fullProfile.username || "کاربر هم‌خونه",
            username: fullProfile.username || "",
            age: age,
            gender: gender,
            profileImage: fullProfile.picture || defaultImage,
            haveHouse: false,
            about: fullProfile.bio || "",
            rentBudget: fullProfile.budget_min || 0,
            depositBudget: fullProfile.budget_max || 0,
            city: fullProfile.city || "",
            neighborhood: fullProfile.neighborhood || "",
            phone: fullProfile.phone || null,
            email: fullProfile.email || "",
            phoneVerified: false,
            emailVerified: false,
            createdAt: fullProfile.created_at || "",
          });

          try {
            const [userTags, allVectors] = await Promise.all([
              getUserTags(fullProfile.id),
              listUserVectors().catch(() => [])
            ]);
            
            if (userTags.results) {
              setTags(userTags.results.map(t => t.tag_detail?.name || ""));
            }
            
            if (allVectors && typeof allVectors === 'object') {
              let vectorsArray = [];
              if (Array.isArray(allVectors)) {
                vectorsArray = allVectors;
              } else if (allVectors.results && Array.isArray(allVectors.results)) {
                vectorsArray = allVectors.results;
              }
              
              const userVector = vectorsArray.find(v => v.user === fullProfile.id);
              if (userVector) {
                setVectors([userVector]);
              } else {
                setVectors([]);
              }
            } else {
              setVectors([]);
            }
          } catch (err) {
            console.log("Error fetching tags/vectors:", err);
            setVectors([]);
          }
        } else {
          setError("کاربری با این شناسه پیدا نشد");
        }
      } catch (err) {
        console.log(err);
        setError("خطا در دریافت اطلاعات کاربر");
      } finally {
        setLoading(false);
      }
    }
    
    loadRoommate();
  }, [id]);

  function calculateAge(birthDate) {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    if (isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDelta = today.getMonth() - birth.getMonth();
    if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) {
      age -= 1;
    }
    return age;
  }

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#f5f6fa] flex items-center justify-center md:pt-16">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (error || !roommate) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#f5f6fa] flex items-center justify-center md:pt-16">
        <div className="text-center">
          <p className="text-red-500 text-lg">{error || "کاربری با این شناسه پیدا نشد"}</p>
          <button
            onClick={() => navigate("/roommate-search")}
            className="mt-4 text-indigo-600 font-medium"
          >
            بازگشت به صفحه جستجو
          </button>
        </div>
      </div>
    );
  }

  const formatPrice = (price) => {
    return price ? price.toLocaleString("fa-IR") : "۰";
  };

  const hasPhone = roommate.phone && roommate.phone.trim() !== "";
  const hasEmail = roommate.email && roommate.email.trim() !== "";

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 space-y-6 pb-32">
        <button
          onClick={() => navigate(-1)}
          className="p-1 flex items-center gap-2 text-gray-700 hover:bg-gray-100 rounded-full transition"
        >
          <ArrowRight size={24} className="text-gray-700" />
        </button>

        <div className="bg-white rounded-[35px] shadow-sm overflow-hidden">
          <div className="text-center p-6">
            <div className="relative inline-block">
              <img
                src={roommate.profileImage}
                alt={roommate.fullName}
                className="w-40 h-40 rounded-full object-cover shadow-lg"
              />
            </div>

            <h1 className="mt-4 text-3xl font-bold">{roommate.fullName}</h1>
            <p className="text-sm text-gray-400 mt-1">@{roommate.username}</p>

            <div className="mt-2 text-gray-500 space-y-1">
              <p>{roommate.gender === "female" ? "زن" : "مرد"}</p>
              <p>{roommate.age ? `${roommate.age} ساله` : "سن نامشخص"}</p>
            </div>
          </div>

          <div className="px-5 pb-5">
            <h2 className="font-bold text-lg mb-3">درباره من</h2>
            <div className="bg-indigo-50 rounded-3xl p-4">
              <p className="leading-8">{roommate.about || "توضیحی ثبت نشده است"}</p>
            </div>
          </div>

          <div className="px-5 pb-5">
            <h2 className="font-bold text-lg mb-3">موقعیت مکانی</h2>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <label className="block text-sm text-gray-500 mb-1">شهر</label>
                <div className="bg-gray-50 rounded-xl p-3 border-2 border-indigo-200">
                  <p className="text-gray-600">{roommate.city || "تعیین نشده"}</p>
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-500 mb-1">محله</label>
                <div className="bg-gray-50 rounded-xl p-3 border-2 border-indigo-200">
                  <p className="text-gray-600">{roommate.neighborhood || "تعیین نشده"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 pb-5">
            <h2 className="font-bold text-lg mb-3">شرایط مالی</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-gray-500 text-sm">بودجه اجاره</p>
                <p className="font-bold">{formatPrice(roommate.rentBudget)} تومان</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-gray-500 text-sm">بودجه رهن</p>
                <p className="font-bold">{formatPrice(roommate.depositBudget)} تومان</p>
              </div>
            </div>
          </div>

          <div className="px-5 pb-6">
            <h2 className="font-bold text-lg mb-3">هشتگ‌ها</h2>
            <div className="flex flex-wrap gap-2">
              {tags && tags.map((tag) => (
                <span key={tag} className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full">
                  #{tag}
                </span>
              ))}
              {(!tags || tags.length === 0) && (
                <p className="text-gray-400">هیچ هشتگی ثبت نشده است</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[35px] p-5">
          <h2 className="font-bold text-xl mb-5">نشان‌ها</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`rounded-3xl p-4 text-center ${
                hasPhone ? "bg-green-50" : "bg-red-50"
              }`}
            >
              <Phone
                className={`mx-auto ${
                  hasPhone ? "text-green-600" : "text-red-600"
                }`}
              />
              <p className="mt-2 text-sm">تلفن همراه</p>
            </div>
            <div
              className={`rounded-3xl p-4 text-center ${
                hasEmail ? "bg-green-50" : "bg-red-50"
              }`}
            >
              <Mail
                className={`mx-auto ${
                  hasEmail ? "text-green-600" : "text-red-600"
                }`}
              />
              <p className="mt-2 text-sm">ایمیل</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5">
          <h2 className="text-2xl font-bold mb-6">تحلیل روانشناختی</h2>
          <div className="space-y-4">
            {vectors && vectors.length > 0 ? (
              vectors.map((item) => {
                const testNameMap = {
                  'mbti': 'MBTI',
                  'big5': 'Big Five',
                  'disc': 'DISC'
                };
                const displayName = testNameMap[item.test_name] || item.test_name.toUpperCase();
                
                return (
                  <div
                    key={item.id || item.test_name}
                    className="flex items-center justify-between p-4 rounded-2xl bg-gray-50"
                  >
                    <div>
                      <p className="font-medium">{displayName}</p>
                      {item.result && (
                        <p className="text-sm text-gray-500 mt-1">{item.result}</p>
                      )}
                    </div>
                    <span className={`text-xl font-bold ${item.result ? "text-green-500" : "text-red-500"}`}>
                      {item.result ? "✓" : "✕"}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-400 text-center py-4"></p>
            )}
          </div>
        </div>

        <button
          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg"
        >
          ارسال درخواست هم‌اتاقی
        </button>
      </div>

      <BottomNav />
    </div>
  );
}