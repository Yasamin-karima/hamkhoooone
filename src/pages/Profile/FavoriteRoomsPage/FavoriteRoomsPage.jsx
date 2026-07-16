import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SearchFilters from "../../RoomSearch/SearchFilters";
import AdvancedFilterModal from "../../RoomSearch/AdvancedFilterModal";
import RoomCard from "../../RoomSearch/RoomCard";
import BottomNav from "../../BottomNav";
import { listFavoriteAdvertisements, getAdvertisement, getProfile, RemoveFromFavorites } from "../../../lib/api";

const handleRemoveFavorite = async (roomId, favoriteId, e) => {
  e.stopPropagation();
  try {
    await RemoveFromFavorites(favoriteId);
    setRooms(prev => prev.filter(room => room.id !== roomId));
  } catch (err) {
    console.log(err);
    alert("خطا در حذف از علاقه‌مندی‌ها");
  }
};

export default function FavoritePage() {
  const navigate = useNavigate();
  const [gender, setGender] = useState(null);
  const [activeSort, setActiveSort] = useState(null);
  const [advancedModal, setAdvancedModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [advancedFilters, setAdvancedFilters] = useState({
    maxRent: "",
    maxDeposit: "",
    minBedrooms: "",
    mapType: "",
    unitType: "",
  });
  
  const [draftFilters, setDraftFilters] = useState({
    maxRent: "",
    maxDeposit: "",
    minBedrooms: "",
    mapType: "",
    unitType: "",
  });
  
  const bedroomValue = {
    studio: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
  };
  
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const response = await listFavoriteAdvertisements();
      const favorites = response.results || [];
      
      const fullRooms = await Promise.all(
        favorites.map(async (fav) => {
          try {
            const fullAd = await getAdvertisement(fav.advertisement);
            
            let owner = {};
            let age = 25;
            if (fullAd.created_by_person) {
              try {
                owner = await getProfile(fullAd.created_by_person);
                if (owner.birth_date) {
                  const birthDate = new Date(owner.birth_date);
                  const today = new Date();
                  age = today.getFullYear() - birthDate.getFullYear();
                  const monthDiff = today.getMonth() - birthDate.getMonth();
                  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                  }
                }
              } catch (err) {
                console.log("Error loading owner profile:", err);
              }
            }

            return {
              id: fullAd.id,
              title: fullAd.title || "بدون عنوان",
              roomDescription: fullAd.description || "",
              city: fullAd.city || "",
              district: fullAd.district || "",
              mainImage: fullAd.image || "/images/room1.jpg",
              galleryImages: fullAd.gallery_images || [],
              bathrooms: fullAd.bathroom_count || 0,
              roommates: fullAd.maximum_occupants || 0,
              deposit: fullAd.deposit_amount ? `${Number(fullAd.deposit_amount).toLocaleString()}` : "نامشخص",
              rent: fullAd.monthly_price ? `${Number(fullAd.monthly_price).toLocaleString()}` : "نامشخص",
              bedrooms: fullAd.room_count || 1,
              unitType: fullAd.property_type || "apartment",
              fullName: owner.name || "کاربر ناشناس",
              gender: owner.gender || "male",
              age: age,
              profileImage: owner.picture || "/images/default-female.png",
              createdByMe: false,
              is_favorited: true,
              favorites_count: fullAd.favorites_count || 0,
            };
          } catch (err) {
            console.log("Error loading favorite details:", err);
            return null;
          }
        })
      );
      
      setRooms(fullRooms.filter(room => room !== null));
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const getNumber = (value) =>
    Number(
      value
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[^\d]/g, "")
    );

  const durationOrder = {
    flexible: 1,
    yearly: 2,
    fixed: 3,
  };

  let filteredRooms = [...rooms];

  if (gender) {
    filteredRooms = filteredRooms.filter((room) => room.gender === gender);
  }

  if (advancedFilters.mapType) {
    filteredRooms = filteredRooms.filter((room) => room.mapType === advancedFilters.mapType);
  }

  if (advancedFilters.unitType) {
    filteredRooms = filteredRooms.filter((room) => room.unitType === advancedFilters.unitType);
  }

  if (advancedFilters.minBedrooms) {
    filteredRooms = filteredRooms.filter((room) => bedroomValue[room.bedrooms] >= Number(advancedFilters.minBedrooms));
  }

  if (advancedFilters.maxRent) {
    filteredRooms = filteredRooms.filter((room) => getNumber(room.rent) <= Number(advancedFilters.maxRent));
  } 

  if (advancedFilters.maxDeposit) {
    filteredRooms = filteredRooms.filter((room) => getNumber(room.deposit) <= Number(advancedFilters.maxDeposit));
  }

  if (activeSort === "deposit") {
    filteredRooms.sort((a, b) => getNumber(a.deposit) - getNumber(b.deposit));
  }

  if (activeSort === "rent") {
    filteredRooms.sort((a, b) => getNumber(a.rent) - getNumber(b.rent));
  }

  if (activeSort === "duration") {
    filteredRooms.sort((a, b) => durationOrder[a.duration] - durationOrder[b.duration]);
  }

  if (activeSort === "latest") {
    filteredRooms.sort(
      (a, b) => new Date(b.date?.replaceAll("/", "-") || 0) - new Date(a.date?.replaceAll("/", "-") || 0)
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 pb-32">
        <div className="mb-6 flex items-center gap-3">
          <button onClick={() => navigate("/profile")} className="p-1 flex items-center gap-2 text-gray-700 hover:bg-gray-100 rounded-full transition">
            <ArrowRight size={24} className="text-gray-700" />
          </button>
          <h1 className="text-2xl font-bold">اتاق های مورد علاقه</h1>
        </div>

        <SearchFilters
          gender={gender}
          setGender={setGender}
          activeSort={activeSort}
          setActiveSort={setActiveSort}
          onAdvancedClick={() => {
            setDraftFilters(advancedFilters);
            setAdvancedModal(true);
          }}
        />

        {loading ? (
          <div className="mt-5 bg-white rounded-3xl p-10 text-center text-gray-500">
            در حال بارگذاری...
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="mt-5 bg-white rounded-3xl p-10 text-center text-gray-500">
            هیچ اتاقی به علاقه‌مندی‌ها اضافه نشده است
          </div>
        ) : (
          <>
            <p className="text-gray-500 mb-4 mt-4">{filteredRooms.length} اتاق پیدا شد</p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          </>
        )}
      </div>

      <AdvancedFilterModal
        open={advancedModal}
        onClose={() => setAdvancedModal(false)}
        filters={draftFilters}
        setFilters={setDraftFilters}
        onApply={() => {
          setAdvancedFilters(draftFilters);
          setAdvancedModal(false);
        }}
      />

      <BottomNav />
    </div>
  );
}