import React, { useState, useEffect, useCallback } from "react";
import SearchFilters from "./SearchFilters";
import BottomNav from "../BottomNav";
import RoomCard from "./RoomCard";
import AdvancedFilterModal from "./AdvancedFilterModal";
import { listAdvertisements, favoriteAdvertisement, requestAdvertisementAsUser } from "../../lib/api";

export default function RoomSearchPage() {
  const [gender, setGender] = useState(null);
  const [activeSort, setActiveSort] = useState(null);
  const [advancedModal, setAdvancedModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [advertisements, setAdvertisements] = useState([]);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  
  const [filters, setFilters] = useState({
    limit: 20,
    offset: 0,
    city: "",
    listing_type: "",
    property_type: "",
    min_price: "",
    max_price: "",
  });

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
      createdByMe: apiRoom.created_by_me || false,
      is_favorited: apiRoom.is_favorited || false,
      favorites_count: apiRoom.favorites_count || 0,
    };
  };

  const loadAdvertisements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {};
      if (filters.limit) params.limit = filters.limit;
      if (filters.offset) params.offset = filters.offset;
      if (filters.city) params.city = filters.city;
      if (filters.listing_type) params.listing_type = filters.listing_type;
      if (filters.property_type) params.property_type = filters.property_type;
      
      if (advancedFilters.maxRent) {
        params.max_price = advancedFilters.maxRent;
      }
      if (advancedFilters.maxDeposit) {
        params.max_deposit = advancedFilters.maxDeposit;
      }
      if (advancedFilters.minBedrooms) {
        params.min_room_count = advancedFilters.minBedrooms;
      }
      if (advancedFilters.mapType) {
        params.map_type = advancedFilters.mapType;
      }
      if (advancedFilters.unitType) {
        params.unit_type = advancedFilters.unitType;
      }
      
      const data = await listAdvertisements(params);
      
      const mappedRooms = (data.results || []).map(mapApiRoomToCard);
      
      setAdvertisements(mappedRooms);
      setPagination({
        count: data.count || 0,
        next: data.next,
        previous: data.previous,
      });
      
    } catch (err) {
      console.error("Error loading advertisements:", err);
      setError(err.message || "خطا در بارگذاری آگهی‌ها");
    } finally {
      setLoading(false);
    }
  }, [filters, advancedFilters]);

  useEffect(() => {
    loadAdvertisements();
  }, [loadAdvertisements]);

  const getFilteredByGender = () => {
    if (!gender) return advertisements;
    return advertisements.filter(ad => ad.gender === gender);
  };

  const getSortedRooms = (rooms) => {
    if (!activeSort) return rooms;
    
    const sorted = [...rooms];
    const durationOrder = { flexible: 1, yearly: 2, fixed: 3 };
    
    switch (activeSort) {
      case "deposit":
        sorted.sort((a, b) => getNumber(a.deposit) - getNumber(b.deposit));
        break;
      case "rent":
        sorted.sort((a, b) => getNumber(a.rent) - getNumber(b.rent));
        break;
      case "duration":
        sorted.sort((a, b) => durationOrder[a.duration] - durationOrder[b.duration]);
        break;
      case "latest":
        sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      default:
        break;
    }
    return sorted;
  };

  const filteredByGender = getFilteredByGender();
  const finalRooms = getSortedRooms(filteredByGender);

  const handlePageChange = (newOffset) => {
    setFilters(prev => ({ ...prev, offset: newOffset }));
  };

  const handleToggleFavorite = async (adId) => {
    try {
      await favoriteAdvertisement(adId);
      setAdvertisements(prev => 
        prev.map(ad => 
          ad.id === adId 
            ? { ...ad, is_favorited: !ad.is_favorited, favorites_count: ad.favorites_count + (ad.is_favorited ? -1 : 1) }
            : ad
        )
      );
    } catch (err) {
      console.error("Error toggling favorite:", err);
      alert(err.message || "خطا در افزودن به علاقه‌مندی‌ها");
    }
  };

  const handleRequestRoom = async (adId) => {
    try {
      await requestAdvertisementAsUser(adId);
      alert("درخواست شما با موفقیت ارسال شد");
    } catch (err) {
      console.error("Error requesting room:", err);
      alert(err.message || "خطا در ارسال درخواست");
    }
  };

  const handleApplyAdvancedFilters = () => {
    setAdvancedFilters(draftFilters);
    setAdvancedModal(false);
    setFilters(prev => ({ ...prev, offset: 0 }));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa] md:pt-16">
      <div className="max-w-7xl mx-auto p-4 pb-32">

        <div className="mb-6">
          <div className="hidden md:flex items-center justify-between">
            <h1 className="text-2xl font-bold">جستجوی اتاق</h1>
            <div className="flex bg-yellow-100 text-yellow-800 px-4 py-2 rounded-xl text-sm font-medium">
              {finalRooms.length} اتاق فعال پیدا شد
            </div>
          </div>

          <div className="md:hidden">
            <h1 className="text-2xl font-bold mb-2">جستجوی اتاق</h1>
            <div className="flex w-full bg-yellow-100 text-yellow-800 px-4 py-2 rounded-xl text-sm font-medium">
              {finalRooms.length} اتاق فعال پیدا شد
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
        ) : finalRooms.length === 0 ? (
          <div className="mt-5 bg-white rounded-3xl p-10 text-center text-gray-500">
            آگهی‌ای  پیدا نشد
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {finalRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                />
              ))}
            </div>

            {pagination.count > 0 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => handlePageChange(filters.offset - filters.limit)}
                  disabled={!pagination.previous}
                  className="px-4 py-2 bg-gray-200 rounded-xl disabled:opacity-50"
                >
                  قبلی
                </button>
                <span className="px-4 py-2">
                  {Math.floor(filters.offset / filters.limit) + 1} / {Math.ceil(pagination.count / filters.limit)}
                </span>
                <button
                  onClick={() => handlePageChange(filters.offset + filters.limit)}
                  disabled={!pagination.next}
                  className="px-4 py-2 bg-gray-200 rounded-xl disabled:opacity-50"
                >
                  بعدی
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AdvancedFilterModal
        open={advancedModal}
        onClose={() => setAdvancedModal(false)}
        filters={draftFilters}
        setFilters={setDraftFilters}
        onApply={handleApplyAdvancedFilters}
      />

      <BottomNav />
    </div>
  );
}