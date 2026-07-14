import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { signup, updateProfile } from "../../lib/api";

export default function SignUp() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isValidUsername = (value) => {
    return /^[\w.@+-]+$/.test(value) && value.length >= 3 && value.length <= 150;
  };

  const handleRegister = async () => {
    setMessage("");

    if (!username.trim()) {
      setIsSuccess(false);
      setMessage("نام کاربری را وارد کنید");
      return;
    }

    if (username.trim().length < 3) {
      setIsSuccess(false);
      setMessage("نام کاربری باید حداقل ۳ کاراکتر باشد");
      return;
    }

    if (username.trim().length > 150) {
      setIsSuccess(false);
      setMessage("نام کاربری نباید بیشتر از ۱۵۰ کاراکتر باشد");
      return;
    }

    if (!isValidUsername(username.trim())) {
      setIsSuccess(false);
      setMessage("نام کاربری فقط می‌تواند شامل حروف، اعداد و @/./+/-/_ باشد");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setIsSuccess(false);
      setMessage("شماره تلفن باید دقیقاً ۱۰ رقم باشد");
      return;
    }

    if (email.trim().length > 254) {
      setIsSuccess(false);
      setMessage("ایمیل نباید بیشتر از ۲۵۴ کاراکتر باشد");
      return;
    }

    if (password.length < 8) {
      setIsSuccess(false);
      setMessage("رمز عبور باید حداقل ۸ کاراکتر باشد");
      return;
    }

    if (password.length > 128) {
      setIsSuccess(false);
      setMessage("رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد");
      return;
    }

    if (!/[A-Za-z]/.test(password)) {
      setIsSuccess(false);
      setMessage("رمز عبور باید شامل حداقل یک حرف انگلیسی باشد");
      return;
    }

    if (!/\d/.test(password)) {
      setIsSuccess(false);
      setMessage("رمز عبور باید شامل حداقل یک عدد باشد");
      return;
    }

    if (!/^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]+$/.test(password)) {
      setIsSuccess(false);
      setMessage("رمز عبور شامل کاراکترهای غیرمجاز است");
      return;
    }

    if (password !== confirmPassword) {
      setIsSuccess(false);
      setMessage("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }

    try {
      setIsLoading(true);
      
      const response = await signup({ 
        username: username.trim(), 
        email: email.trim(), 
        password: password 
      });
      
      if (response?.access) {
        localStorage.setItem("accessToken", response.access);
        localStorage.setItem("refreshToken", response.refresh);
      }
      
      await updateProfile({ name: username.trim() });
      
      setIsSuccess(true);
      setMessage("ثبت نام با موفقیت انجام شد");

      setTimeout(() => {
        navigate("/profile");
      }, 800);
      
    } catch (error) {
      setIsSuccess(false);
    
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 400) {
          let errorMessage = "اطلاعات وارد شده معتبر نیست";
          
          if (data?.username) {
            if (Array.isArray(data.username)) {
              errorMessage = data.username[0];
            } else {
              errorMessage = data.username;
            }
          }
          else if (data?.email) {
            if (Array.isArray(data.email)) {
              errorMessage = data.email[0];
            } else {
              errorMessage = data.email;
            }
          }
          else if (data?.password) {
            if (Array.isArray(data.password)) {
              errorMessage = data.password[0];
            } else {
              errorMessage = data.password;
            }
          }
          else if (data?.detail) {
            errorMessage = data.detail;
          } else if (data?.non_field_errors) {
            errorMessage = Array.isArray(data.non_field_errors) 
              ? data.non_field_errors[0] 
              : data.non_field_errors;
          }
          
          setMessage(errorMessage);
        } else if (status === 401) {
          setMessage("احراز هویت ناموفق بود");
        } else {
          setMessage("خطا در ارتباط با سرور");
        }
      } else if (error instanceof Error) {
        setMessage(error.message || "ثبت نام ناموفق بود");
      } else {
        setMessage("ثبت نام ناموفق بود");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">
        <h1 className="text-4xl text-center font-bold mb-8">ثبت نام</h1>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="نام کاربری"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-4 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={isLoading}
          />

          <input
            type="email"
            placeholder="ایمیل"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-4 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={isLoading}
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="رمز عبور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded-xl border pl-12 focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isLoading}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              disabled={isLoading}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="تکرار رمز عبور"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-4 rounded-xl border pl-12 focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isLoading}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              disabled={isLoading}
            >
              {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        {message && (
          <p
            className={`text-sm mt-4 text-center ${
              isSuccess ? "text-green-600" : "text-red-500"
            }`}
          >
            {message}
          </p>
        )}

        <button
          onClick={handleRegister}
          disabled={isLoading}
          className="w-full mt-8 bg-green-600 hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed text-white py-4 rounded-full text-xl transition-colors"
        >
          {isLoading ? "در حال ثبت نام..." : "ثبت نام"}
        </button>

        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
          >
            بازگشت به ورود
          </Link>
        </div>
      </div>
    </div>
  );
}