import { useNavigate } from "react-router-dom";
import { MapPin, Home, Check } from "lucide-react";

const DEFAULT_MALE_IMAGE = "https://uploadkon.ir/uploads/649a15_26default-male.png";
const DEFAULT_FEMALE_IMAGE = "https://uploadkon.ir/uploads/e4bb15_26default-female.png";

export default function RoommateCard({ roommate }) {
  const navigate = useNavigate();

  const formatPrice = (price) => {
    return price ? price.toLocaleString("fa-IR") : "۰";
  };

  const handleClick = () => {
    navigate(`/roommate-search/${roommate.id}`);
  };

  const isVerified = roommate.phoneVerified && roommate.emailVerified;
  const gender = roommate.gender || "male";
  const defaultImage = gender === "male" ? DEFAULT_MALE_IMAGE : DEFAULT_FEMALE_IMAGE;

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col"
    >
      <div className="p-5 flex flex-col h-full">
        <div className="flex items-start gap-3 mb-3">
          <div className="relative shrink-0">
            <div className={`w-16 h-16 rounded-full ${isVerified ? "ring-2 ring-offset-2 ring-blue-500" : ""}`}>
              <img
                src={roommate.profileImage || defaultImage}
                alt={roommate.fullName}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            {isVerified && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center">
                <Check size={12} className="text-white" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base truncate">{roommate.fullName}</h3>
              <span className="text-xs text-gray-400">{"@" + roommate.username}</span>
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xs bg-pink-100 text-pink-700 px-2 py-0.5 rounded-lg border border-pink-300">
                {roommate.gender === "female" ? "زن" : "مرد"}
              </span>
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-lg border border-yellow-300">
                {roommate.age || "نامشخص"} ساله
              </span>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-lg border border-purple-300 flex items-center gap-1">
                <MapPin size={12} />
                {roommate.city || "نامشخص"}
              </span>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
          {roommate.about || ""}
        </p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-linear-to-br from-indigo-50 to-indigo-100 rounded-xl p-3 border border-indigo-200">
            <p className="text-xs text-indigo-600 font-medium">بودجه اجاره</p>
            <p className="font-bold text-indigo-700 text-sm mt-1">
              {roommate.rentBudget ? formatPrice(roommate.rentBudget) : "۰"} تومان
            </p>
          </div>

          <div className="bg-linear-to-br from-emerald-50 to-emerald-100 rounded-xl p-3 border border-emerald-200">
            <p className="text-xs text-emerald-600 font-medium">بودجه رهن</p>
            <p className="font-bold text-emerald-700 text-sm mt-1">
              {roommate.depositBudget ? formatPrice(roommate.depositBudget) : "۰"} تومان
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-auto">
          {roommate.tags && roommate.tags.length > 0 ? (
            roommate.tags.slice(0, 8).map((tag) => (
              <span
                key={tag}
                className="bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full text-xs font-medium"
              >
                #{tag}
              </span>
            ))
          ) : (
            <span className="text-gray-400 text-xs"></span>
          )}
          {roommate.tags && roommate.tags.length > 8 && (
            <span className="text-gray-400 text-xs">+{roommate.tags.length - 8}</span>
          )}
        </div>
      </div>
    </div>
  );
}