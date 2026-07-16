import React, { useState, useEffect, useCallback } from "react";
import SearchFilters from "./SearchFilters";
import BottomNav from "../BottomNav";
import RoomCard from "./RoomCard";
import AdvancedFilterModal from "./AdvancedFilterModal";
import { listAdvertisements, getAdvertisement, favoriteAdvertisement, requestAdvertisementAsUser, getProfile, listUsers } from "../../lib/api";

export default function RoomSearchPage() {
  const [gender, setGender] = useState(null);
  const [activeSort, setActiveSort] = useState(null);
  const [advancedModal, setAdvancedModal] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [usersMap, setUsersMap] = useState({});
  
  const [advertisements, setAdvertisements] = useState([]);
  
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
    unitType: "",
  });
  
  const [draftFilters, setDraftFilters] = useState({
    maxRent: "",
    maxDeposit: "",
    minBedrooms: "",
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

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await listUsers({ limit: 100 });
        const map = {};
        data.results?.forEach(user => {
          map[user.id] = user;
        });
        setUsersMap(map);
      } catch (err) {
      }
    };
    loadUsers();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        setCurrentUserId(profile.id);
      } catch (err) {
      }
    };
    loadProfile();
  }, []);

  const getNumber = (value) => {
    if (!value) return 0;
    return Number(
      String(value)
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[^\d]/g, "")
    );
  };
  
  function calculateAge(birthDate) {
  if (!birthDate) return null;

  const birth = new Date(birthDate);
  if (isNaN(birth.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();

  const monthDelta = today.getMonth() - birth.getMonth();

  if (
    monthDelta < 0 ||
    (monthDelta === 0 && today.getDate() < birth.getDate())
  ) {
    age--;
  }

  return age;
}

  const mapApiRoomToCard = (apiRoom) => {
    const isMyRoom = currentUserId ? apiRoom.created_by_person === currentUserId : false;
    const owner = usersMap[apiRoom.created_by_person] || {};
    const age =parseInt(owner.occupation) ||calculateAge(owner.birth_date);
    
    return {
      id: apiRoom.id,
      title: apiRoom.title || "بدون عنوان",
      roomDescription: apiRoom.description || "",
      city: apiRoom.city || "",
      district: apiRoom.district || "",
      mainImage: apiRoom.image || "/images/room1.jpg",
      galleryImages: apiRoom.gallery_images || [],
      bathrooms: apiRoom.bathroom_count || 0,
      roommates: apiRoom.maximum_occupants || 0,
      deposit: apiRoom.deposit_amount 
        ? `${Number(apiRoom.deposit_amount).toLocaleString()}` 
        : "نامشخص",
      rent: apiRoom.monthly_price 
        ? `${Number(apiRoom.monthly_price).toLocaleString()}` 
        : "نامشخص",
      bedrooms: apiRoom.room_count || 1,
      unitType: apiRoom.property_type || "apartment",
      fullName: owner.name || apiRoom.created_by_name || "کاربر ناشناس",
      gender: owner.gender || apiRoom.gender || "male",
      age: age ,
      profileImage: owner.picture || apiRoom.owner_profile_image || "/images/default-female.png",
      createdByMe: isMyRoom,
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
      if (advancedFilters.unitType) {
        params.unit_type = advancedFilters.unitType;
      }

      const data = await listAdvertisements(params);
      
      const fullAdvertisements = await Promise.all(
        (data.results || []).map(async (ad) => {
          try {
            const fullAd = await getAdvertisement(ad.id);
            return fullAd;
          } catch (err) {
  
            return {
              ...ad,
              description: ad.description || "",
              deposit_amount: ad.deposit_amount || "0",
              bathroom_count: ad.bathroom_count || 0,
              maximum_occupants: ad.maximum_occupants || 0,
              image: ad.image || "/images/default-room.jpg",
              gallery_images: ad.gallery_images || [],
              created_by_person: ad.created_by_person || null,
              created_by_name: ad.created_by_name || "کاربر ناشناس",
              gender: ad.gender || "male",
              age: ad.age || 25,
              owner_profile_image: ad.owner_profile_image || "public/images/default-female.png",
            };
          }
        })
      );
      
      const mappedRooms = fullAdvertisements.map(mapApiRoomToCard);
      const myRoomsCount = mappedRooms.filter(room => room.createdByMe).length;
      
      setAdvertisements(mappedRooms);
    } catch (err) {
      setError(err.message || "خطا در بارگذاری آگهی‌ها");
    } finally {
      setLoading(false);
    }
  }, [filters, advancedFilters, currentUserId, usersMap]);

  useEffect(() => {
    if (currentUserId && Object.keys(usersMap).length > 0) {
      loadAdvertisements().finally(() => {
        setInitialLoading(false);
      });
    }
  }, [loadAdvertisements, currentUserId, usersMap]);

  useEffect(() => {
    if (!initialLoading && currentUserId && Object.keys(usersMap).length > 0) {
      loadAdvertisements();
    }
  }, [gender, activeSort]);

  const getFilteredByGender = () => {
    if (!gender) return advertisements;
    return advertisements.filter(ad => ad.gender === gender);
  };

  const getSortedRooms = (rooms) => {
    if (!activeSort) return rooms;
    
    const sorted = [...rooms];
    const isDesc = activeSort.startsWith('-');
    const sortKey = isDesc ? activeSort.substring(1) : activeSort;

    switch (sortKey) {
      case "deposit":
        sorted.sort((a, b) => {
          const valA = getNumber(a.deposit);
          const valB = getNumber(b.deposit);
          return isDesc ? valB - valA : valA - valB;
        });
        break;
      case "rent":
        sorted.sort((a, b) => {
          const valA = getNumber(a.rent);
          const valB = getNumber(b.rent);
          return isDesc ? valB - valA : valA - valB;
        });
        break;
      case "latest":
        sorted.sort((a, b) => {
          const dateA = new Date(a.date);
          const dateB = new Date(b.date);
          return isDesc ? dateB - dateA : dateA - dateB;
        });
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
      alert(err.message || "خطا در افزودن به علاقه‌مندی‌ها");
    }
  };

  const handleRequestRoom = async (adId) => {
    try {
      await requestAdvertisementAsUser(adId);
      alert("درخواست شما با موفقیت ارسال شد");
    } catch (err) {
      alert(err.message || "خطا در ارسال درخواست");
    }
  };

  const handleApplyAdvancedFilters = () => {
    setAdvancedFilters(draftFilters);
    setAdvancedModal(false);
    setFilters(prev => ({ ...prev, offset: 0 }));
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
      <div className="max-w-7xl mx-auto p-4 pb-32">
        <h1 className="text-2xl font-bold mb-4">جستجوی اتاق</h1>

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
            آگهی‌ای پیدا نشد
          </div>
        ) : (
          <>
            <p className="text-gray-500 mb-4 mt-4">{finalRooms.length} آگهی پیدا شد</p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {finalRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                />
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
        onApply={handleApplyAdvancedFilters}
      />

      <BottomNav />
    </div>
  );
}