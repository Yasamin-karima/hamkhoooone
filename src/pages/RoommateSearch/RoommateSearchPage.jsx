import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import BottomNav from "../BottomNav";
import SearchFilters from "./SearchFilters";
import RoommateCard from "./RoommateCard";
import { listUsers, getUserTags } from "../../lib/api";

const DEFAULT_MALE_IMAGE = "https://uploadkon.ir/uploads/649a15_26default-male.png";
const DEFAULT_FEMALE_IMAGE = "https://uploadkon.ir/uploads/e4bb15_26default-female.png";

export default function RoommateSearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roommates, setRoommates] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    gender: "",
    houseType: "",
    newest: false,
    sortByRent: "",
    sortByBudget: "",
    budgetMin: "",
    budgetMax: "",
    ageMin: "",
    ageMax: "",
  });

  useEffect(() => {
    async function loadRoommates() {
      try {
        setInitialLoading(true);
        setError("");
        const response = await listUsers({ homie_desired: true });
        const users = response.results || [];
        
        const mappedUsers = await Promise.all(users.map(async (user) => {
          const age = parseInt(user.occupation) || calculateAge(user.birth_date);
          let tags = [];
          try {
            const userTags = await getUserTags(user.id);
            if (userTags && userTags.results) {
              tags = userTags.results
                .filter(t => t.tag_detail?.name)
                .map(t => t.tag_detail.name);
            }
          } catch (tagError) {
            console.log(`No tags for user ${user.id}:`, tagError.message);
          }

          const gender = user.gender || "male";
          const defaultImage = gender === "male" ? DEFAULT_MALE_IMAGE : DEFAULT_FEMALE_IMAGE;

          return {
            id: user.id,
            fullName: user.name || user.username || "کاربر هم‌خونه",
            username: user.username || "",
            age: age,
            gender: gender,
            profileImage: user.picture || defaultImage,
            haveHouse: false,
            about: user.bio || "",
            rentBudget: user.budget_min || 0,
            depositBudget: user.budget_max || 0,
            city: user.city || "",
            neighborhood: user.neighborhood || "",
            tags: tags,
            phoneVerified: false,
            emailVerified: false,
            deadline: "۳۰ روز",
            createdAt: user.created_at || "",
            homieDesired: user.homie_desired || false,
          };
        }));
        
        setRoommates(mappedUsers);
      } catch (err) {
        console.log(err);
        setError("خطا در دریافت لیست هم‌اتاقی‌ها");
      } finally {
        setInitialLoading(false);
      }
    }
    
    loadRoommates();
  }, []);

  useEffect(() => {
    if (!initialLoading) {
      setLoading(true);
      setError("");
      
      const timer = setTimeout(() => {
        setLoading(false);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [filters, searchTerm]);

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

  const filteredRoommates = roommates.filter((roommate) => {
    if (!roommate.homieDesired) return false;
    
    const matchesSearch =
      searchTerm === "" ||
      roommate.fullName.includes(searchTerm) ||
      roommate.city.includes(searchTerm) ||
      roommate.neighborhood.includes(searchTerm) ||
      (roommate.tags && roommate.tags.some((tag) => tag.includes(searchTerm)));

    const matchesGender = !filters.gender || roommate.gender === filters.gender;
    const matchesHouseType = !filters.houseType || roommate.haveHouse === true;
    const matchesAgeMin = !filters.ageMin || (roommate.age && roommate.age >= parseInt(filters.ageMin));
    const matchesAgeMax = !filters.ageMax || (roommate.age && roommate.age <= parseInt(filters.ageMax));

    const roommateTotalBudget = (roommate.rentBudget || 0) + (roommate.depositBudget || 0);
    const matchesBudgetMin =
      !filters.budgetMin || roommateTotalBudget >= parseInt(filters.budgetMin);
    const matchesBudgetMax =
      !filters.budgetMax || roommateTotalBudget <= parseInt(filters.budgetMax);

    return (
      matchesSearch &&
      matchesGender &&
      matchesHouseType &&
      matchesAgeMin &&
      matchesAgeMax &&
      matchesBudgetMin &&
      matchesBudgetMax
    );
  });

  let sortedRoommates = [...filteredRoommates];

  if (filters.newest) {
    sortedRoommates.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  if (filters.sortByRent === "asc") {
    sortedRoommates.sort((a, b) => (a.rentBudget || 0) - (b.rentBudget || 0));
  } else if (filters.sortByRent === "desc") {
    sortedRoommates.sort((a, b) => (b.rentBudget || 0) - (a.rentBudget || 0));
  }

  if (filters.sortByBudget === "asc") {
    sortedRoommates.sort((a, b) => {
      const totalA = (a.rentBudget || 0) + (a.depositBudget || 0);
      const totalB = (b.rentBudget || 0) + (b.depositBudget || 0);
      return totalA - totalB;
    });
  } else if (filters.sortByBudget === "desc") {
    sortedRoommates.sort((a, b) => {
      const totalA = (a.rentBudget || 0) + (a.depositBudget || 0);
      const totalB = (b.rentBudget || 0) + (b.depositBudget || 0);
      return totalB - totalA;
    });
  }

  const clearFilters = () => {
    setFilters({
      gender: "",
      houseType: "",
      newest: false,
      sortByRent: "",
      sortByBudget: "",
      budgetMin: "",
      budgetMax: "",
      ageMin: "",
      ageMax: "",
    });
    setSearchTerm("");
  };

  if (initialLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#f5f6fa] flex items-center justify-center md:pt-16">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pb-32">
        <h1 className="text-2xl font-bold mb-4">جستجوی هم‌اتاقی</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-center mb-4">
            {error}
          </div>
        )}

        <div className="relative mb-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="جستجو بر اساس نام، شهر، محله یا هشتگ..."
            className="w-full p-4 pr-12 rounded-2xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>

        <SearchFilters
          filters={filters}
          setFilters={setFilters}
          onClear={clearFilters}
        />

        {loading ? (
          <div className="mt-5 bg-white rounded-3xl p-10 text-center text-gray-500">
            در حال بارگذاری...
          </div>
        ) : (
          <>
            <p className="text-gray-500 mb-4 mt-4">{sortedRoommates.length} نفر پیدا شد</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sortedRoommates.map((roommate) => (
                <RoommateCard key={roommate.id} roommate={roommate} />
              ))}
            </div>
          </>
        )}

        {!loading && sortedRoommates.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <p className="text-gray-500">هیچ هم‌اتاقی با این شرایط پیدا نشد</p>
            <button
              onClick={clearFilters}
              className="mt-4 text-indigo-600 font-medium"
            >
              حذف همه فیلترها
            </button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}