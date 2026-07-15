import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AdBanner from "./AdBanner";
import FeaturesSection from "./FeaturesSection";
import MainImageUpload from "./MainImageUpload";
import SelectionModal from "./SelectionModal";
import AdDetailsSection from "./AdDetailsSection";
import GalleryUpload from "./GalleryUpload";
import SubmitButton from "./SubmitButton";
import BottomNav from "../BottomNav";
import { createAdvertisement, updateAdvertisement } from "../../lib/api";

export default function CreatePropertyAd() {
  const navigate = useNavigate();
  const location = useLocation();

  const editMode = location.state?.editMode || false;
  const editingRoom = location.state?.room || null;

  const [title, setTitle] = useState(editingRoom?.title || "");
  const [roomDescription, setRoomDescription] = useState(editingRoom?.roomDescription || "");
  const [rent, setRent] = useState(editingRoom?.rent || "");
  const [deposit, setDeposit] = useState(editingRoom?.deposit || "");
  const [city, setCity] = useState(editingRoom?.city || "");
  const [district, setDistrict] = useState(editingRoom?.district || "");
  const [roommatesCount, setRoommatesCount] = useState(editingRoom?.roommates || "");
  const [bathroomsCount, setBathroomsCount] = useState(editingRoom?.bathrooms || "");
  const [mainImage, setMainImage] = useState(editingRoom?.mainImage || null);
  const [galleryImages, setGalleryImages] = useState(editingRoom?.galleryImages || []);
  const [unitType, setUnitType] = useState(editingRoom?.unitType || "");
  const [bedrooms, setBedrooms] = useState(editingRoom?.bedrooms || "");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeModal, setActiveModal] = useState(null);

  const isPersian = (text) => {
    return /^[\u0600-\u06FF\s0-9]+$/.test(text);
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const prepareApiData = () => {
    const cleanNumber = (value) => {
      if (!value) return 0;
      return parseFloat(String(value).replace(/[^\d.]/g, ''));
    };

    return {
      title: title.trim(),
      description: roomDescription.trim(),
      property_type: unitType || "apartment",
      city: city.trim(),
      district: district.trim(),
      address: `${city.trim()} - ${district.trim()}`,
      area_m2: 50,
      room_count: parseInt(bedrooms) || 1,
      monthly_price: String(cleanNumber(rent)),
      available_from: new Date().toISOString(),
      expiration_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      listing_type: "roommate",
      bathroom_count: parseInt(bathroomsCount) || 1,
      deposit_amount: String(cleanNumber(deposit)),
      maximum_occupants: parseInt(roommatesCount) || 1,
      postal_code: "",
      latitude: "",
      longitude: "",
      floor_number: null,
      total_floors: null,
      construction_year: null,
      minimum_stay_months: 1,
      preferred_gender: "",
      preferred_min_age: null,
      preferred_max_age: null,
      status: "published",
    };
  };

  const handleSubmit = async () => {
    setErrorMessage("");
    setLoading(true);

    if (!title.trim()) {
      setLoading(false);
      return setErrorMessage("عنوان آگهی الزامی است");
    }

    if (!isPersian(title)) {
      setLoading(false);
      return setErrorMessage("عنوان آگهی باید فارسی باشد");
    }

    if (!roomDescription.trim()) {
      setLoading(false);
      return setErrorMessage("توضیحات اتاق الزامی است");
    }

    if (!rent) {
      setLoading(false);
      return setErrorMessage("اجاره ماهیانه را وارد کنید");
    }

    if (!deposit) {
      setLoading(false);
      return setErrorMessage("مبلغ ودیعه را وارد کنید");
    }

    if (!unitType) {
      setLoading(false);
      return setErrorMessage("نوع واحد را انتخاب کنید");
    }

    if (!bedrooms) {
      setLoading(false);
      return setErrorMessage("تعداد خواب را انتخاب کنید");
    }

    if (!roommatesCount) {
      setLoading(false);
      return setErrorMessage("تعداد هم‌اتاقی الزامی است");
    }

    if (!bathroomsCount) {
      setLoading(false);
      return setErrorMessage("تعداد سرویس الزامی است");
    }

    if (!city.trim()) {
      setLoading(false);
      return setErrorMessage("شهر را انتخاب کنید");
    }

    if (!district.trim()) {
      setLoading(false);
      return setErrorMessage("محله را انتخاب کنید");
    }

    if (!mainImage) {
      setLoading(false);
      return setErrorMessage("تصویر اصلی الزامی است");
    }

    try {
      const mainImageBase64 = typeof mainImage === "string"
        ? mainImage
        : await fileToBase64(mainImage);

      const galleryImagesBase64 = await Promise.all(
        galleryImages.map((img) =>
          typeof img === "string" ? img : fileToBase64(img)
        )
      );

      const apiData = prepareApiData();

      let response;
      
      if (editMode && editingRoom) {
        response = await updateAdvertisement(editingRoom.id, apiData);
        alert("آگهی با موفقیت ویرایش شد");
      } else {
        response = await createAdvertisement(apiData);
        alert("آگهی با موفقیت ایجاد شد");
      }
      navigate("/my-rooms");

    } catch (error) {
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 400) {
          const errorMessages = [];
          for (const [key, value] of Object.entries(data)) {
            errorMessages.push(`${key}: ${Array.isArray(value) ? value[0] : value}`);
          }
          setErrorMessage(errorMessages.join(" | "));
        } else if (status === 401) {
          setErrorMessage("احراز هویت ناموفق. لطفاً دوباره وارد شوید");
        } else {
          setErrorMessage(data?.detail || "خطا در ثبت آگهی");
        }
      } else {
        setErrorMessage(error.message || "خطا در ثبت آگهی");
      }
    } finally {
      setLoading(false);
    }
  };

  const unitOptions = [
    { value: "", label: "نوع واحد" },
    { value: "apartment", label: "آپارتمان" },
    { value: "villa", label: "خانه ویلایی" },
    { value: "dormitory", label: "خوابگاه" },
    { value: "guesthouse", label: "مهمانسرا" },
    { value: "shared_apartment", label: "آپارتمان اشتراکی" },
    { value: "garden_house", label: "خانه باغ" },
    { value: "basement", label: "زیرزمین" },
  ];

  const bedroomOptions = [
    { value: "", label: "تعداد خواب" },
    { value: 1, label: "یک خواب" },
    { value: 2, label: "دو خواب" },
    { value: 3, label: "سه خواب" },
    { value: 4, label: "چهار خواب" },
    { value: 5, label: "پنج خواب" },
    { value: 6, label: "شش خواب" },
    { value: 7, label: "هفت خواب" },
    { value: "studio", label: "استودیو" },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6F7FB] py-6 px-4 pb-32 md:pt-30">
      <div className="max-w-4xl mx-auto">
        <AdBanner />

        <div className="bg-white rounded-[40px] shadow-sm overflow-hidden">
          <AdDetailsSection
            title={title}
            setTitle={setTitle}
            roomDescription={roomDescription}
            setRoomDescription={setRoomDescription}
            rent={rent}
            setRent={setRent}
            deposit={deposit}
            setDeposit={setDeposit}
          />

          <FeaturesSection
            unitType={unitType}
            bedrooms={bedrooms}
            setActiveModal={setActiveModal}
            city={city}
            setCity={setCity}
            district={district}
            setDistrict={setDistrict}
            roommatesCount={roommatesCount}
            setRoommatesCount={setRoommatesCount}
            bathroomsCount={bathroomsCount}
            setBathroomsCount={setBathroomsCount}
          />

          <MainImageUpload
            mainImage={mainImage}
            setMainImage={setMainImage}
          />

          <GalleryUpload
            galleryImages={galleryImages}
            setGalleryImages={setGalleryImages}
          />

          {errorMessage && (
            <p className="text-red-500 text-sm text-center mb-4 px-6">
              {errorMessage}
            </p>
          )}

          <SubmitButton
            onClick={handleSubmit}
            text={editMode ? "ویرایش آگهی" : "ثبت آگهی"}
            loading={loading}
          />

          <SelectionModal
            activeModal={activeModal}
            setActiveModal={setActiveModal}
            options={
              activeModal === "unit"
                ? unitOptions
                : bedroomOptions
            }
            value={
              activeModal === "unit"
                ? unitType
                : bedrooms
            }
            onSelect={(item) => {
              if (activeModal === "unit") setUnitType(item);
              if (activeModal === "bedrooms") setBedrooms(item);
              setActiveModal(null);
            }}
          />
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm overflow-hidden mb-24"></div>

      <BottomNav />
    </div>
  );
}