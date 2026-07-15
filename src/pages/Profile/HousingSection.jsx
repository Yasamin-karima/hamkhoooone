import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Home,
  DoorOpen,
  Heart,
  Users,
  Loader2,
} from "lucide-react";
import { updateProfile, getProfile } from "../../lib/api";

export default function HousingSection({ user, setUser }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [cancelSuccessMessage, setCancelSuccessMessage] = useState(false);
  const [propertySuccessMessage, setPropertySuccessMessage] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    const published = localStorage.getItem("propertyPublished");
    if (published === "true") {
      setPropertySuccessMessage(true);
      localStorage.removeItem("propertyPublished");
      setTimeout(() => setPropertySuccessMessage(false), 2000);
    }
  }, []);

  const validateUserData = () => {
    const requiredFields = [
      { key: "fullName", label: "نام کامل" },
      { key: "username", label: "نام کاربری" },
      { key: "gender", label: "جنسیت" },
      { key: "about", label: "درباره من" },
      { key: "city", label: "شهر" },
      { key: "neighborhood", label: "محله" },
      { key: "rentBudget", label: "بودجه اجاره" },
      { key: "depositBudget", label: "بودجه رهن" },
    ];

    for (const field of requiredFields) {
      if (!user[field.key] || user[field.key].toString().trim() === "") {
        return `لطفاً فیلد "${field.label}" را تکمیل کنید.`;
      }
    }

    if (!user.tags || user.tags.length === 0) {
      return "لطفاً حداقل یک هشتگ انتخاب کنید.";
    }

    return null;
  };

  const publishAd = async () => {
    const error = validateUserData();
    if (error) {
      setValidationError(error);
      setTimeout(() => setValidationError(""), 5000);
      return;
    }

    try {
      setIsToggling(true);
      setSubmitError("");
      
      await updateProfile({ homie_desired: true });
      setUser(prev => ({ ...prev, homieDesired: true }));
      setShowConfirmModal(false);
      setSuccessMessage(true);
      
      setTimeout(() => setSuccessMessage(false), 2000);
    } catch (error) {
      console.log(error);
      setSubmitError("خطا در انتشار آگهی. لطفاً دوباره تلاش کنید.");
      setTimeout(() => setSubmitError(""), 5000);
    } finally {
      setIsToggling(false);
    }
  };

  const cancelAd = async () => {
    try {
      setIsToggling(true);
      setSubmitError("");
      
      await updateProfile({ homie_desired: false });
      setUser(prev => ({ ...prev, homieDesired: false }));
      setShowConfirmModal(false);
      setCancelSuccessMessage(true);
      
      setTimeout(() => setCancelSuccessMessage(false), 2000);
    } catch (error) {
      console.log(error);
      setSubmitError("خطا در لغو آگهی. لطفاً دوباره تلاش کنید.");
      setTimeout(() => setSubmitError(""), 5000);
    } finally {
      setIsToggling(false);
    }
  };

  const handleCreateProperty = () => {
    const error = validateUserData();
    if (error) {
      setValidationError(error);
      setTimeout(() => setValidationError(""), 5000);
      return;
    }
    navigate("/create-property");
  };

  return (
    <div className="bg-white rounded-[35px] p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-6">مدیریت آگهی و هم‌خونه</h2>

      {validationError && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-center">
          {validationError}
        </div>
      )}

      {submitError && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-center">
          {submitError}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 p-4 rounded-2xl text-center">
          آگهی شما با موفقیت منتشر شد
        </div>
      )}

      {cancelSuccessMessage && (
        <div className="mb-4 bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-2xl text-center">
          آگهی شما با موفقیت لغو شد
        </div>
      )}

      <div className="space-y-4">
        <div className="border border-dashed rounded-3xl p-8 text-center">
          <Users size={45} className="mx-auto text-indigo-500" />
          <h3 className="mt-4 text-xl">خانه ندارم، دنبال هم‌خونه می‌گردم</h3>
          {user.homieDesired ? (
            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={isToggling}
              className="mt-4 text-red-500 font-bold px-4 py-2 rounded-xl transition hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isToggling ? (
                <>
                  <Loader2 className="inline w-4 h-4 animate-spin ml-2" />
                  در حال لغو...
                </>
              ) : (
                "لغو آگهی"
              )}
            </button>
          ) : (
            <button
              onClick={() => {
                const error = validateUserData();
                if (error) {
                  setValidationError(error);
                  setTimeout(() => setValidationError(""), 5000);
                  return;
                }
                setShowConfirmModal(true);
              }}
              disabled={isToggling}
              className={`mt-4 font-bold px-4 py-2 rounded-xl transition ${
                isToggling
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "text-indigo-500 hover:bg-indigo-50"
              }`}
            >
              {isToggling ? (
                <>
                  <Loader2 className="inline w-4 h-4 animate-spin ml-2" />
                  در حال انتشار...
                </>
              ) : (
                "ثبت آگهی جدید"
              )}
            </button>
          )}
        </div>

        <div className="border border-dashed rounded-3xl p-8 text-center">
          <Home size={45} className="mx-auto text-sky-500" />
          <h3 className="mt-4 text-xl">خانه دارم، می‌خواهم اجاره بدهم</h3>
          <button
            onClick={handleCreateProperty}
            className="mt-4 text-sky-500 font-bold px-4 py-2 rounded-xl transition hover:bg-sky-50"
          >
            ثبت ملک جدید
          </button>
          {propertySuccessMessage && (
            <div className="mt-4 bg-green-50 border border-green-200 text-green-700 p-4 rounded-2xl text-center">
              آگهی ملک با موفقیت ثبت شد
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/my-rooms")}
            className="bg-gray-50 rounded-3xl p-5 flex items-center gap-4 hover:bg-indigo-50"
          >
            <DoorOpen className="text-indigo-500" />
            <span>اتاق‌های من</span>
          </button>
          <button
            onClick={() => navigate("/favorite-rooms")}
            className="bg-gray-50 rounded-3xl p-5 flex items-center gap-4 hover:bg-pink-50"
          >
            <Heart className="text-pink-500" />
            <span>اتاق‌های مورد علاقه</span>
          </button>
        </div>
      </div>

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[35px] w-full max-w-md overflow-hidden shadow-xl">
            <div className="p-8 text-center">
              <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${user.homieDesired ? "bg-red-100" : "bg-indigo-100"}`}>
                <Users size={40} className={user.homieDesired ? "text-red-600" : "text-indigo-600"} />
              </div>
              <h2 className="mt-5 text-2xl font-bold">
                {user.homieDesired ? "لغو آگهی" : "تایید انتشار آگهی"}
              </h2>
              <p className="mt-2 text-gray-500">
                {user.homieDesired 
                  ? "آیا از لغو این آگهی اطمینان دارید؟" 
                  : "بررسی نهایی اطلاعات و انتشار آگهی"}
              </p>
            </div>

            <div className="p-6">
              <div className={`rounded-3xl p-5 text-center ${user.homieDesired ? "bg-red-50 border border-red-200" : "bg-purple-50 border border-purple-200"}`}>
                <p className="text-sm leading-7 text-gray-700">
                  {user.homieDesired 
                    ? "با لغو آگهی، پروفایل شما از صفحه جستجو حذف خواهد شد." 
                    : "آگهی پس از انتشار در بخش جستجوی هم‌اتاقی نمایش داده خواهد شد."}
                </p>
              </div>
            </div>

            <div className="p-6 flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={isToggling}
                className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-700 font-bold disabled:opacity-50"
              >
                انصراف
              </button>
              <button
                onClick={user.homieDesired ? cancelAd : publishAd}
                disabled={isToggling}
                className={`flex-1 py-3 rounded-2xl text-white font-bold disabled:opacity-50 flex items-center justify-center gap-2 ${
                  user.homieDesired ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {isToggling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {user.homieDesired ? "در حال لغو..." : "در حال ثبت..."}
                  </>
                ) : (
                  user.homieDesired ? "لغو آگهی" : "تایید"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}