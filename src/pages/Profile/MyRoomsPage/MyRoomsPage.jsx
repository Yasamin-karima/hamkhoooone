import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchFilters from "../../RoomSearch/SearchFilters";
import AdvancedFilterModal from "../../RoomSearch/AdvancedFilterModal";
import RoomCard from "../../RoomSearch/RoomCard";
import BottomNav from "../../BottomNav";
import { listAdvertisements, deleteAdvertisement } from "../../../lib/api";

export default function MyRoomsPage() {
  const navigate = useNavigate();
  const [gender, setGender] = useState(null);
  const [activeSort, setActiveSort] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [advancedModal, setAdvancedModal] = useState(false);
  const [rooms, setRooms] = useState([]);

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

  const getNumber = (value) => {
    if (!value) return 0;
    return Number(
      String(value)
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[^\d]/g, "")
    );
  };

  const durationOrder = {
    flexible: 1,
    yearly: 2,
    fixed: 3,
  };

  // تبدیل داده‌های API به فرمت RoomCard
  const mapApiRoomToCard = (apiRoom) => {
    return {
      id: apiRoom.id,
      title: apiRoom.title,
      roomDescription: apiRoom.description || "",
      neighborhoodDescription: apiRoom.description || "",
      city: apiRoom.city || "",
      district: apiRoom.district || "",
      mainImage: apiRoom.image || "/images/default-room.jpg",
      galleryImages: apiRoom.gallery_images || [],
      bathrooms: apiRoom.bathroom_count || 0,
      roommates: apiRoom.maximum_occupants || 0,
      deposit: apiRoom.deposit_amount ? `${Number(apiRoom.deposit_amount).toLocaleString()}` : "نامشخص",
      rent: apiRoom.monthly_price ? `${Number(apiRoom.monthly_price).toLocaleString()}` : "نامشخص",
      mapType: apiRoom.map_type || "full_unit",
      bedrooms: apiRoom.room_count || 1,
      unitType: apiRoom.property_type || "apartment",
      fullName: apiRoom.created_by_name || "کاربر ناشناس",
      gender: apiRoom.gender || "male",
      age: apiRoom.age || 25,
      duration: apiRoom.duration || "flexible",
      profileImage: apiRoom.owner_profile_image || "/images/default-female.png",
      date: apiRoom.created_at ? new Date(apiRoom.created_at).toLocaleDateString('fa-IR') : "تاریخ نامشخص",
      createdByMe: true, 
      is_favorited: apiRoom.is_favorited || false,
      favorites_count: apiRoom.favorites_count || 0,
    };
  };

  const loadMyRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        limit: 100,
        offset: 0,
      };
      
      const data = await listAdvertisements(params);
      
      const myRoomsData = data.results?.filter(ad => ad.created_by_me === true) || [];
      
      const mappedRooms = myRoomsData.map(mapApiRoomToCard);
      setRooms(mappedRooms);
      
    } catch (err) {
      console.error("Error loading my rooms:", err);
      setError(err.message || "خطا در بارگذاری آگهی‌های من");
      
      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyRooms();
  }, []);

  let filteredRooms = [...rooms];

  if (gender) {
    filteredRooms = filteredRooms.filter(
      (room) => room.gender === gender
    );
  }

  if (advancedFilters.mapType) {
    filteredRooms = filteredRooms.filter(
      (room) => room.mapType === advancedFilters.mapType
    );
  }

  if (advancedFilters.unitType) {
    filteredRooms = filteredRooms.filter(
      (room) => room.unitType === advancedFilters.unitType
    );
  }

  if (advancedFilters.minBedrooms) {
    filteredRooms = filteredRooms.filter(
      (room) => bedroomValue[room.bedrooms] >= Number(advancedFilters.minBedrooms)
    );
  }

  if (advancedFilters.maxRent) {
    filteredRooms = filteredRooms.filter(
      (room) => getNumber(room.rent) <= Number(advancedFilters.maxRent)
    );
  }

  if (advancedFilters.maxDeposit) {
    filteredRooms = filteredRooms.filter(
      (room) => getNumber(room.deposit) <= Number(advancedFilters.maxDeposit)
    );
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
      (a, b) => new Date(b.date.replaceAll("/", "-")) - new Date(a.date.replaceAll("/", "-"))
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 pb-32">

        {/* Header */}
        <div className="mb-6">
          <div className="hidden md:flex items-center justify-between">
            <h1 className="text-2xl font-bold">آگهی های من</h1>
            <div className="flex bg-yellow-100 text-yellow-800 px-4 py-2 rounded-xl text-sm font-medium">
              {filteredRooms.length} اتاق فعال پیدا شد
            </div>
          </div>

          <div className="md:hidden">
            <h1 className="text-2xl font-bold mb-2">آگهی های من</h1>
            <div className="flex w-full bg-yellow-100 text-yellow-800 px-4 py-2 rounded-xl text-sm font-medium">
              {filteredRooms.length} اتاق فعال پیدا شد
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4">
            {error}
          </div>
        )}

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
            {error ? "خطا در بارگذاری آگهی‌ها" : "هنوز آگهی ثبت نکرده‌اید"}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
              />
            ))}
          </div>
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