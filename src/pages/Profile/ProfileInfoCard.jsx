import {
  Camera,
  Pencil,
  X,
  Search,
} from "lucide-react";
import { useState } from "react";
import { updateProfile } from "../../lib/api";

function normalizeNumber(value) {
  const persianDigits = "۰۱۲۳۴۵6۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const normalized = String(value ?? "")
    .replace(/[۰-۹]/g, (digit) => persianDigits.indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => arabicDigits.indexOf(digit))
    .replace(/,/g, ".")
    .replace(/[^\d.]/g, "");
  return normalized || null;
}

function mapUserToProfilePayload(user) {
  return {
    name: user.fullName || "",
    username: user.username || "",
    gender: user.gender || "male",
    bio: user.about || "",
    budget_min: normalizeNumber(user.rentBudget),
    budget_max: normalizeNumber(user.depositBudget),
    city: user.city || "",
    neighborhood: user.neighborhood || "",
    email: user.email || null,
    phone: user.phone || null,
    homie_desired: user.homieDesired || false,
    occupation: user.age ? String(user.age) : "0",
  };
}

function validateUsername(username) {
  if (!username || username.trim() === "") {
    return "نام کاربری نمی‌تواند خالی باشد";
  }
  const regex = /^[a-zA-Z0-9_]+$/;
  if (!regex.test(username)) {
    return "نام کاربری فقط می‌تواند شامل حروف انگلیسی، اعداد و زیرخط (_) باشد";
  }
  if (username.length < 3) {
    return "نام کاربری باید حداقل ۳ کاراکتر باشد";
  }
  if (username.length > 30) {
    return "نام کاربری باید حداکثر ۳۰ کاراکتر باشد";
  }
  return null;
}

export default function ProfileInfoCard({ 
  user, 
  setUser,
  availableTags = [],
  tagSearch = "",
  setTagSearch = () => {},
  filteredTags = [],
  addTag = () => {},
  removeTag = () => {}
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [tempImage, setTempImage] = useState(null);
  const [usernameError, setUsernameError] = useState("");

  const defaultMaleImage = "/images/default-male.png";
  const defaultFemaleImage = "/images/default-female.png";

  const gender = user.gender || "male";
  const profileImage = tempImage || user.profileImage || (gender === "male" ? defaultMaleImage : defaultFemaleImage);
  
  const handleUsernameChange = (value) => {
    const error = validateUsername(value);
    setUsernameError(error || "");
    setUser({
      ...user,
      username: value,
    });
  };

  const saveProfile = async () => {
    if (isSaving) return;

    const usernameValidation = validateUsername(user.username);
    if (usernameValidation) {
      setUsernameError(usernameValidation);
      return;
    }

    try {
      setIsSaving(true);
      setSaveError("");

      let payload = mapUserToProfilePayload(user);
      
      if (selectedFile) {
        const formData = new FormData();
        Object.keys(payload).forEach(key => {
          if (payload[key] !== undefined && payload[key] !== null) {
            formData.append(key, payload[key]);
          }
        });
        formData.append("picture", selectedFile);
        payload = formData;
      }

      const profile = await updateProfile(payload);

      setUser({
        ...user,
        fullName: profile.name || user.fullName,
        username: profile.username || user.username,
        gender: profile.gender || user.gender,
        about: profile.bio ?? user.about,
        rentBudget: profile.budget_min ?? user.rentBudget,
        depositBudget: profile.budget_max ?? user.depositBudget,
        profileImage: profile.picture || user.profileImage,
        city: profile.city ?? user.city,
        neighborhood: profile.neighborhood ?? user.neighborhood,
        email: profile.email ?? user.email,
        phone: profile.phone ?? user.phone,
        homieDesired: profile.homie_desired ?? user.homieDesired,
        age: parseInt(profile.occupation) || user.age,
      });
      setSelectedFile(null);
      setTempImage(null);
      setIsEditing(false);
      setSaveError("");
      setUsernameError("");
    } catch (error) {
      console.log(error);
      setSaveError("خطا در ارتباط با سرور");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setTempImage(e.target.result);
    };
    reader.onerror = () => {
      
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white rounded-[35px] shadow-sm overflow-hidden">
      <div className="text-center p-6">
        <div className="relative inline-block">
          <img
            src={profileImage}
            alt={user.fullName}
            className="w-40 h-40 rounded-full object-cover shadow-lg"
          />

          <label className="absolute bottom-0 left-0 p-3 rounded-2xl bg-white shadow cursor-pointer">
            <Camera />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
        </div>

        {isEditing ? (
          <input
            value={user.fullName}
            onChange={(e) =>
              setUser({
                ...user,
                fullName: e.target.value,
              })
            }
            className="mt-4 mx-auto block w-72 max-w-full text-center text-xl font-bold border-2 border-indigo-400 bg-yellow-50 rounded-xl p-2"
          />
        ) : (
          <h1 className="mt-4 text-3xl font-bold">{user.fullName}</h1>
        )}

        {isEditing ? (
          <div className="mt-1 flex flex-col items-center gap-1">
            <div className="flex items-center justify-center gap-2">
              <span className="text-gray-400 text-sm">@</span>
              <input
                value={user.username || ""}
                onChange={(e) => handleUsernameChange(e.target.value)}
                placeholder="نام کاربری"
                className={`text-center text-sm border-2 rounded-lg p-1 px-3 ${
                  usernameError ? "border-red-400 bg-red-50" : "border-indigo-400 bg-yellow-50"
                }`}
              />
            </div>
            {usernameError && (
              <p className="text-xs text-red-500 mt-1">{usernameError}</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-400 mt-1">
            @{user.username || "نام کاربری"}
          </p>
        )}

        <div className="mt-2 text-gray-500 space-y-1">
          {isEditing ? (
            <>
              <select
                value={user.gender}
                onChange={(e) =>
                  setUser({
                    ...user,
                    gender: e.target.value,
                  })
                }
                className="border-2 border-indigo-400 rounded-lg p-2 bg-yellow-50 text-gray-700"
              >
                <option value="male">مرد</option>
                <option value="female">زن</option>
              </select>

              <input
                type="number"
                value={user.age || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    age: e.target.value,
                  })
                }
                className="border-2 border-indigo-400 rounded-lg p-2 bg-yellow-50 w-24 text-center block mx-auto mt-2 text-gray-700"
              />
            </>
          ) : (
            <>
              <p>{user.gender === "male" ? "مرد" : "زن"}</p>
              <p>{user.age} ساله</p>
            </>
          )}
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-lg">درباره من</h2>
          <button
            onClick={() => {
              if (isEditing) {
                saveProfile();
              } else {
                setIsEditing(true);
              }
            }}
            disabled={isSaving}
            className="flex items-center gap-1 text-indigo-600 text-sm whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil size={16} />
            <span>{isEditing ? (isSaving ? "در حال ثبت..." : "ثبت") : "ویرایش"}</span>
          </button>
        </div>

        {saveError && (
          <div className="mb-3 bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-center text-sm">
            {saveError}
          </div>
        )}

        <div className="bg-indigo-50 rounded-3xl p-4">
          {isEditing ? (
            <textarea
              value={user.about}
              onChange={(e) =>
                setUser({
                  ...user,
                  about: e.target.value,
                })
              }
              className="w-full rounded-xl border-2 border-indigo-400 bg-yellow-50 p-3 text-gray-700"
            />
          ) : (
            <p className="leading-8">{user.about}</p>
          )}
        </div>
      </div>

      <div className="px-5 pb-5">
        <h2 className="font-bold text-lg mb-3">موقعیت مکانی</h2>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-sm text-gray-500 mb-1">شهر</label>
            {isEditing ? (
              <input
                type="text"
                value={user.city || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    city: e.target.value,
                  })
                }
                placeholder="شهر مورد نظر را وارد کنید"
                className="w-full p-3 border-2 border-indigo-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-yellow-50 text-gray-700"
              />
            ) : (
              <div className="bg-gray-50 rounded-xl p-3 border-2 border-indigo-200">
                <p className="text-gray-600">{user.city || "تعیین نشده"}</p>
              </div>
            )}
          </div>

          <div className="flex-1">
            <label className="block text-sm text-gray-500 mb-1">محله</label>
            {isEditing ? (
              <input
                type="text"
                value={user.neighborhood || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    neighborhood: e.target.value,
                  })
                }
                placeholder="محله مورد نظر را وارد کنید"
                className="w-full p-3 border-2 border-indigo-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-yellow-50 text-gray-700"
              />
            ) : (
              <div className="bg-gray-50 rounded-xl p-3 border-2 border-indigo-200">
                <p className="text-gray-600">{user.neighborhood || "تعیین نشده"}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5">
        <h2 className="font-bold text-lg mb-3">شرایط مالی</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-gray-500 text-sm">بودجه اجاره</p>
            {isEditing ? (
              <input
                value={user.rentBudget}
                onChange={(e) =>
                  setUser({
                    ...user,
                    rentBudget: e.target.value,
                  })
                }
                className="w-full border-2 border-indigo-400 rounded-lg p-2 bg-yellow-50 text-gray-700"
              />
            ) : (
              <p className="font-bold">{user.rentBudget}</p>
            )}
          </div>

          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-gray-500 text-sm">بودجه رهن</p>
            {isEditing ? (
              <input
                value={user.depositBudget}
                onChange={(e) =>
                  setUser({
                    ...user,
                    depositBudget: e.target.value,
                  })
                }
                className="w-full border-2 border-indigo-400 rounded-lg p-2 bg-yellow-50 text-gray-700"
              />
            ) : (
              <p className="font-bold">{user.depositBudget}</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-6">
        <h2 className="font-bold text-lg mb-3">هشتگ‌ها</h2>

        {isEditing ? (
          <>
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">
                هشتگ‌های من ({user.tags.length}/6)
              </p>
              <div className="flex flex-wrap gap-2">
                {user.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full text-sm flex items-center gap-2"
                  >
                    #{tag.name}
                    <button
                      onClick={() => removeTag(tag.id)}
                      className="text-indigo-400 hover:text-red-500 transition"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {user.tags.length === 0 && (
                  <p className="text-gray-400 text-sm">هیچ هشتگی انتخاب نشده است</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-2">هشتگ‌های موجود</p>
              <div className="relative mb-3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="جستجوی هشتگ..."
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  className="w-full p-2 pr-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {filteredTags.length > 0 ? (
                  filteredTags
                    .filter(tag => !user.tags.some(t => t.tag === tag.id))
                    .map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => addTag(tag.id, tag.name)}
                        disabled={user.tags.length >= 6}
                        className={`px-3 py-1.5 rounded-full text-sm transition ${
                          user.tags.length >= 6
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-600"
                        }`}
                      >
                        #{tag.name}
                      </button>
                    ))
                ) : (
                  <p className="text-gray-400 text-sm">هشتگی یافت نشد</p>
                )}
              </div>
              {user.tags.length >= 6 && (
                <p className="text-xs text-red-500 mt-2">حداکثر 6 تگ می‌توانید انتخاب کنید</p>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            {user.tags.map((tag) => (
              <span
                key={tag.id}
                className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full"
              >
                #{tag.name}
              </span>
            ))}
            {user.tags.length === 0 && (
              <p className="text-gray-400 text-sm">هیچ هشتگی انتخاب نشده است</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}