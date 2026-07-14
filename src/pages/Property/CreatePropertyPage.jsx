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
  const [neighborhoodDescription, setNeighborhoodDescription] = useState(editingRoom?.neighborhoodDescription || "");
  const [rent, setRent] = useState(editingRoom?.rent || "");
  const [deposit, setDeposit] = useState(editingRoom?.deposit || "");
  const [city, setCity] = useState(editingRoom?.city || "");
  const [district, setDistrict] = useState(editingRoom?.district || "");
  const [roommatesCount, setRoommatesCount] = useState(editingRoom?.roommates || "");
  const [bathroomsCount, setBathroomsCount] = useState(editingRoom?.bathrooms || "");
  const [mainImage, setMainImage] = useState(editingRoom?.mainImage || null);
  const [galleryImages, setGalleryImages] = useState(editingRoom?.galleryImages || []);
  const [mapType, setMapType] = useState(editingRoom?.mapType || "");
  const [unitType, setUnitType] = useState(editingRoom?.unitType || "");
  const [duration, setDuration] = useState(editingRoom?.duration || "");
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

   return {
    title: title.trim(),
    description: roomDescription.trim(),
    city: city.trim(),
    district: district.trim(),
    address: `${city.trim()} - ${district.trim()}`,
    area_m2: 50,
    room_count: parseInt(bedrooms) || 1,
    bathroom_count: parseInt(bathroomsCount) || 1,
    monthly_price: String(cleanNumber(rent)), 
    deposit_amount: String(cleanNumber(deposit)),
    listing_type: "roommate",
    property_type: unitType || "apartment",
    available_from: new Date().toISOString(),
    expiration_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    minimum_stay_months: 1,
    maximum_occupants: parseInt(roommatesCount) || 1,
    status: "published",
    map_type: mapType || "full_unit",
    duration: duration || "flexible",
    gender: "female",
    age: 30, 
    image: mainImageBase64,
    gallery_images: galleryImagesBase64,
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

    if (!neighborhoodDescription.trim()) {
      setLoading(false);
      return setErrorMessage("توضیحات محله الزامی است");
    }

    if (!rent) {
      setLoading(false);
      return setErrorMessage("اجاره ماهیانه را وارد کنید");
    }

    if (!deposit) {
      setLoading(false);
      return setErrorMessage("مبلغ ودیعه را وارد کنید");
    }

    if (!mapType) {
      setLoading(false);
      return setErrorMessage("نوع نقشه را انتخاب کنید");
    }

    if (!unitType) {
      setLoading(false);
      return setErrorMessage("نوع واحد را انتخاب کنید");
    }

    if (!duration) {
      setLoading(false);
      return setErrorMessage("مدت اقامت را انتخاب کنید");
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

      const apiData = prepareApiData(mainImageBase64, galleryImagesBase64);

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
          setErrorMessage("احراز هویت ناموفق");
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

  const mapOptions = [
    { value: "", label: "نقشه" },
    { value: "full_unit", label: "کل واحد" },
    { value: "private_room", label: "اتاق اختصاصی" },
    { value: "shared_room", label: "اتاق اشتراکی" },
  ];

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

  const durationOptions = [
    { value: "", label: "مدت" },
    { value: "flexible", label: "قابل انعطاف" },
    { value: "fixed", label: "ثابت" },
    { value: "yearly", label: "سالانه" },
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
            neighborhoodDescription={neighborhoodDescription}
            setNeighborhoodDescription={setNeighborhoodDescription}
            rent={rent}
            setRent={setRent}
            deposit={deposit}
            setDeposit={setDeposit}
          />

          <FeaturesSection
            mapType={mapType}
            unitType={unitType}
            duration={duration}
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
              activeModal === "map"
                ? mapOptions
                : activeModal === "unit"
                ? unitOptions
                : activeModal === "duration"
                ? durationOptions
                : bedroomOptions
            }
            value={
              activeModal === "map"
                ? mapType
                : activeModal === "unit"
                ? unitType
                : activeModal === "duration"
                ? duration
                : bedrooms
            }
            onSelect={(item) => {
              if (activeModal === "map") setMapType(item);
              if (activeModal === "unit") setUnitType(item);
              if (activeModal === "duration") setDuration(item);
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