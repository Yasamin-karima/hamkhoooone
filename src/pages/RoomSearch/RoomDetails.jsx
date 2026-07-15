import { useLocation } from "react-router-dom";
import BottomNav from "../BottomNav";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { AddToFavorites } from "../../lib/api";

import {
  Heart,
  Pencil,
  Calendar,
  BedDouble,
  Home,
  Wallet,
  Users,
  Bath,
  MapPin,
  RefreshCw,
} from "lucide-react";

// ============================================================================
// API INTEGRATION POINT — Favorites (add / remove an advertisement)
// ============================================================================
// Confirmed from Swagger ("advertisement-favorite" group):
//
//   POST /api/advertisement/favorite/create/
//     Body: { advertisement: <roomId> }
//     Description: "Add an advertisement to the authenticated user's
//     favorites." — this is scoped to the logged-in user via auth, not a
//     userId in the body, so it needs an Authorization header.
//     Responses:
//       201 Created  -> { id, advertisement, user }
//                        (id = the FAVORITE record's id, NOT the room id —
//                        we need to hang on to it, it's required to delete
//                        this favorite later)
//       400 Bad Request
//       401 Unauthorized
//       409 Conflict -> already favorited by this user
//
// NOT in Swagger yet / assumed for now (per product decision — build the
// UI as if these exist, confirm the real path/shape once available):
//
//   DELETE /api/advertisement/favorite/{favoriteId}/
//     Removes a favorite. Path and response shape are a guess — replace
//     once the real endpoint is confirmed.
//
//   (No GET/list endpoint exists to fetch the current user's favorites.
//   Because of that, every room currently loads as "not favorited" even
//   if the user favorited it in an earlier visit/session — there's no way
//   to know that upfront yet. If a list endpoint gets added later, use it
//   in a useEffect below to set the initial isFavorite/favoriteId state.)
//
// TODO: same as the AI page — figure out where the current user's auth
// token actually lives in the app (context, hook, storage, etc.) and wire
// it in below instead of this placeholder.
const AUTH_TOKEN = "REPLACE_WITH_AUTH_TOKEN";
const API_BASE_URL = "REPLACE_WITH_API_BASE_URL";

const addFavorite = async (advertisementId) => {
  const response = await fetch(`${API_BASE_URL}/api/advertisement/favorite/create/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AUTH_TOKEN}`,
    },
    body: JSON.stringify({ advertisement: advertisementId }),
  });

  if (response.status === 409) {
    // Already favorited server-side (e.g. from an earlier session — we
    // have no way to know that ahead of time without a list endpoint).
    const conflictError = new Error("ALREADY_FAVORITED");
    conflictError.code = 409;
    throw conflictError;
  }

  if (!response.ok) {
    throw new Error(`Favorite request failed with status ${response.status}`);
  }

  return response.json(); // { id, advertisement, user }
};

// ASSUMED endpoint — not confirmed in Swagger. Update path/method once we
// have the real "remove favorite" endpoint.
const removeFavorite = async (favoriteId) => {
  const response = await fetch(`${API_BASE_URL}/api/advertisement/favorite/${favoriteId}/`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${AUTH_TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Unfavorite request failed with status ${response.status}`);
  }
};
// ============================================================================

export default function RoomDetails() {
  const navigate = useNavigate();


  const location = useLocation();

  const labels = {
  // duration
  flexible: "قابل انعطاف",
  fixed: "تمدید ثابت",
  yearly: "سالانه",

  // mapType
  full_unit: "کل واحد",
  private_room: "اتاق اختصاصی",
  shared_room: "اتاق اشتراکی",

  // unitType
  apartment: "آپارتمان",
  villa: "خانه ویلایی",
  dormitory: "خوابگاه",
  guesthouse: "مهمانسرا",
  shared_apartment: "آپارتمان اشتراکی",
  garden_house: "خانه باغ",
  basement: "زیرزمین",

  studio: "استودیو",
  1: "یک خواب",
  2: "دو خواب",
  3: "سه خواب",
  4: "چهار خواب",
  5: "پنج خواب",
  6: "شش خواب",
  7: "هفت خواب",
};

  const room = location.state?.room;
  const isMyRoom = room?.createdByMe;

  // NOTE: always starts as "not favorited" — there's no list endpoint yet
  // to check the real state on load (see API integration comment above).
  const [isFavorite, setIsFavorite] = useState(false);
  // The favorite RECORD's id (returned by the create call), needed to call
  // the delete endpoint later. Not the room id.
  const [favoriteId, setFavoriteId] = useState(null);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);

  if (!room) {
    return (
      <div className="p-10 text-center">
        اطلاعات آگهی پیدا نشد
      </div>
    );
  }

  const toggleFavorite = async () => {
    if (isFavoriteLoading) return;
    setIsFavoriteLoading(true);

    try {
      if (!isFavorite) {
        // Try to add it.
        try {
          const created = await AddToFavorites(room.id);
          setFavoriteId(created.id);
          setIsFavorite(true);
        } catch (err) {
          if (err.code === 409) {
            // Backend says this is already favorited (likely from an
            // earlier session we have no visibility into). Reflect that
            // in the UI instead of surfacing it as an error.
            // NOTE: we still don't have a favoriteId in this case, since
            // there's no endpoint to fetch it — removing it later won't
            // work until that's addressed.
            setIsFavorite(true);
          } else {
            throw err;
          }
        }
      } else {
        // Already favorited -> remove it.
        await removeFavorite(favoriteId);
        setIsFavorite(false);
        setFavoriteId(null);
      }
    } catch (err) {
      console.error("Favorite toggle failed:", err);
      // TODO: surface a user-facing error (toast/snackbar) once the app has one.
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="
        min-h-screen
        bg-white
        text-gray-900
        p-8
        md:p-8
        pt-24
        md:pt-28
      "
    >
      <div
        className="
          max-w-7xl
          mx-auto
          grid
          grid-cols-1
          md:grid-cols-12
          gap-8
        "
      >
        <div className="col-span-1 md:col-span-12 flex mb-4 md:mb-0">
          <button
            onClick={() => navigate(-1)}
            className="p-2 flex items-center gap-2 text-gray-700 hover:bg-gray-100 rounded-full transition bg-white/80 backdrop-blur-sm md:bg-transparent"
          >
            <ArrowRight size={24} className="text-gray-700" />
          </button>
        </div>

      <div 
        className="
         md:col-span-8
         bg-white
         border
         border-gray-200
         rounded-[40px]
         p-6
         shadow-sm
        "
      >

          <img
            src={room.mainImage}
            alt=""
            className="
              w-full
              h-64
              md:h-150
              rounded-[30px]
              object-cover
            "
          />

          <div className="flex overflow-x-auto gap-4 mt-4">

            {Array.isArray(room.galleryImages) &&
      room.galleryImages.map((img, index) => (
    <img
      key={index}
      src={img}
      alt=""
      className="
        w-32
        h-24
        rounded-2xl
        object-cover
      "
    />
))}

          </div>
          
        <div className="mt-8">
          <h3 className="text-2xl  text-right">
             درباره اتاق
         </h3>
         
        <p className="text-gray-400 text-sm mt-2 mb-4 text-right">
           توضیحات صاحب آگهی
        </p>
        
        <div
         className="
          bg-gray-50
          border
          border-gray-200
          rounded-3xl
          p-5
          "
        >
          <p className="leading-8 text-gray-600 whitespace-pre-line">
            {room.roomDescription}
          </p>
          
        </div>
          </div>

          <div className="mt-8">
          <h3 className="text-2xl ">
              درباره محله
         </h3>
         
        <p className="text-gray-400 text-sm mt-2 mb-4">
           اطلاعات محیط و محله
        </p>
        
        <div
         className="
          bg-gray-50
          border
          border-gray-200
          rounded-3xl
          p-5
          "
        >
          <p className="leading-8 text-gray-600 whitespace-pre-line">
            {room.neighborhoodDescription}
          </p>
          
        </div>
          </div>

        </div>
        <div
         className="
          md:col-span-4
          bg-white
          border
          border-gray-200
          rounded-[40px]
          p-6
         shadow-sm
         "
        >
        
        {isMyRoom ? (
           <button
             onClick={() =>
              navigate("/create-property", {
                state: {
                  editMode: true,
                  room,
                },
              })
          }
          className="
           w-12 h-12
           rounded-2xl
           border border-gray-200
           flex items-center justify-center
          "
          >
          <Pencil size={20} />
         </button>
          ) 
          : (
           <button
            onClick={toggleFavorite}
            disabled={isFavoriteLoading}
            className={
              "w-12 h-12 rounded-2xl border border-gray-200 flex items-center justify-center transition-opacity " +
              (isFavoriteLoading ? "opacity-50 cursor-not-allowed" : "")
            }
            >
            <Heart
             size={20}
             fill={isFavorite ? 'red' : 'none'}
             color={isFavorite ? 'red' : 'currentColor'}
            />
            </button>
          )}

          <div
            className="
              bg-white
              text-gray-900
              rounded-[30px]
              p-6
            "
          >
            <div className="p-2">
              
              
        <h1 className="text-3xl md:text-4xl text-center mb-6">
          {room.title}
        </h1>

  {/* map type */}
      <div className="flex justify-center mb-4">
         <div
           className="
           inline-flex
           items-center
           gap-2
           bg-blue-50
           text-blue-700
           px-10
           py-3
           rounded-2xl
           text-sm
           font-medium
           h-11
           "
         >
          {labels[room.mapType]}
        </div>
      </div>
      
      <div className="flex justify-center mb-4">
        <div
          className="
           inline-flex
           items-center
           gap-2
           bg-blue-50
           text-blue-700
           px-20
           py-3
           rounded-2xl
           text-sm
           font-medium
           h-12
          "
        >
          <Calendar size={16} />
           {room.date}
        </div>
      </div>

  {/* unit + bedrooms */}
     <div className="grid grid-cols-2 gap-3 mb-5">
       <div
        className="
        border-2
        border-black
        rounded-2xl
        h-12
        flex
        items-center
        justify-center
        gap-2
      "
      >
      <Home size={18} />
      {labels[room.unitType]}
     </div>
     
      <div
       className="
       border-2
       border-black
       rounded-2xl
       h-12
       flex
       items-center
       justify-center
       gap-2
      "
      >
        <BedDouble size={18} />
         {labels[room.bedrooms]}
      </div>

    </div>

  {/* rent */}
    <div className="flex justify-center mb-4">
      <div
      className="
      bg-green-50
      inline-flex
      items-center
      gap-2
      text-green-700
      px-20
      py-3
      rounded-2xl
      text-sm
      font-medium
      h-12
      border
      border-green-200
    "
    >
      <Wallet size={18} />
      <span >
         ماهانه {room.rent}
      </span>
      </div>
    </div>

  {/* deposit */}
  <div className="flex justify-center mb-4">
     <div
      className="
      bg-green-50
      inline-flex
      items-center
      gap-1
      text-green-700
      px-16
      py-3
      rounded-2xl
      text-sm
      font-medium
      h-12
      border
      border-green-200
    "
    >
      <Wallet size={18} />
       <span>
         رهن {room.deposit}
      </span>
    </div>
   </div>
  {/* roommates + bath */}
   <div className="grid grid-cols-2 gap-3 mb-4">

    <div
      className="
      bg-gray-100
      rounded-2xl
      p-3
      flex
      items-center
      justify-center
      gap-1
      text-xs
      whitespace-nowrap
      "
    >
      <Users size={18} className="text-blue-500 shrink-0" />
       <span>{room.roommates} هم‌اتاقی</span>
    </div>

    <div
      className="
        bg-gray-100
      rounded-2xl
      p-3
      flex
      items-center
      justify-center
      gap-2
      text-xs
      whitespace-nowrap
      "
    >
      <Bath size={18} />
      {room.bathrooms} سرویس
    </div>

  </div>

  {/* duration */}
  <div className="flex justify-center mb-4">
   <div
     className="
     inline-flex
     items-center
     gap-2
     bg-gray-100
     rounded-2xl
     px-6
     py-3
     text-sm
     font-medium
     h-12
    "
    >
     <RefreshCw size={18} />
       {labels[room.duration]}
     </div>
    </div>
  {/* location */}

   <div className="flex justify-center mb-4">
    <div
      className="
      inline-flex
      items-center
      gap-2
      bg-gray-100
      rounded-2xl
      px-6
      py-3
      text-sm
      font-medium
      h-12
    "
  >
    <MapPin size={18} className="text-red-500" />
    {room.city} ، {room.district}
  </div>
</div>
</div>
</div>


    <div className="border-t border-gray-200 mt-6 pt-6">
       <div
          className="
           bg-gray-50
           border
           border-gray-200
           rounded-3xl
           p-6
           text-center
          "
        >
        <img
         src={room.profileImage}
         alt=""
         className="
         w-24
         h-24
         rounded-full
         mx-auto
         object-cover
        "
      />

      <h3 className="mt-4 text-2xl">
       {room.fullName}
      </h3>

      <p className="text-gray-400 mt-2">
        {room.gender === "male"
            ? "آقا"
            : "خانم"}{" "}
          • {room.age} ساله
      </p>

      {isMyRoom ? (
  <button
    onClick={() => setDeleteMode(true)}
    className="
      mt-6
      w-full
      h-14
      rounded-2xl
      border
      border-red-500
      text-red-500
    "
  >
    حذف آگهی
  </button>
) : (
  <button
    className="
      mt-6
      w-full
      h-14
      rounded-2xl
      border
      border-blue-500
      text-blue-400
    "
  >
    ارسال درخواست چت
  </button>
)}
    </div>
       </div>
        </div>

      </div>

      <div className="
      bg-white
      rounded-[40px]
      shadow-sm
      overflow-hidden
      mb-24"
    >
    </div>
      {deleteMode && (
  <div
    className="
      fixed inset-0
      bg-black/40
      flex items-center justify-center
      z-50
    "
  >
    <div
      className="
        bg-white
        rounded-3xl
        p-6
        w-[320px]
        text-center
      "
    >
      <h3 className="text-lg mb-4">
        حذف آگهی
      </h3>

      <p className="text-gray-500 mb-6">
        مطمئنی میخوای این آگهی حذف بشه؟
      </p>

      <div className="flex gap-3">
        <button
          className="
            flex-1
            bg-red-500
            text-white
            py-3
            rounded-2xl
          "
          onClick={() => {
            const rooms =
              JSON.parse(
                localStorage.getItem("myRooms")
              ) || [];

            const updated =
              rooms.filter(
                (item) => item.id !== room.id
              );

            localStorage.setItem(
              "myRooms",
              JSON.stringify(updated)
            );

            navigate("/my-rooms");
          }}
        >
          حذف
        </button>

        <button
          className="
            flex-1
            border
            py-3
            rounded-2xl
          "
          onClick={() =>
            setDeleteMode(false)
          }
        >
          انصراف
        </button>
      </div>
    </div>
  </div>
)}
      <BottomNav />
    </div>
  );
}