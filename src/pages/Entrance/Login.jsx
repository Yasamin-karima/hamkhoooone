import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { login } from "../../lib/api";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsSuccess(false);
    

    if (!username.trim()) {
      setMessage("نام کاربری را وارد کنید");
      return;
    }

    if (!password) {
      setMessage("رمز عبور را وارد کنید");
      return;
    }

    try {
      setIsLoading(true);
      await login(username.trim(), password);
      setIsSuccess(true);
      setMessage("ورود با موفقیت انجام شد");

      setTimeout(() => {
        navigate("/profile");
      }, 800);
    } catch (error) {
      setIsSuccess(false);
         
      if (error.response) {
       const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 401:
            setMessage("نام کاربری یا رمز عبور اشتباه است");
            break;
          case 400:
            setMessage("اطلاعات وارد شده معتبر نیست");
            break;
          case 404:
            setMessage("کاربری با این مشخصات یافت نشد");
            break;
          default:
            setMessage(error.message || "ورود ناموفق بود");
        }
      } else {
        setMessage(error.message || "ورود ناموفق بود");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">

        <h1 className="text-4xl text-center font-bold mb-2">
          ورود به پنل کاربری
        </h1>

        <p className="text-center text-gray-400 mb-10 tracking-widest">
          WELCOME BACK
        </p>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="نام کاربری"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full p-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={isLoading}
          />

          <input
            type="password"
            placeholder="رمز عبور"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full p-4 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={isLoading}
          />
        </div>

        {message && (
          <p className={`mt-4 text-center text-sm ${
            isSuccess ? "text-green-600" : "text-red-500"
          }`}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white py-4 rounded-full text-xl transition"
        >
          {isLoading ? "در حال ورود..." : "ورود به حساب"}
        </button>

        <div className="text-center mt-8 flex flex-col items-center gap-2">
          <span className="text-gray-500">
            هنوز عضو نشده‌اید؟
          </span>

          <Link
            to="/signup"
<<<<<<< HEAD
            className="text-indigo-600 font-bold hover:text-indigo-800"
=======
            className="text-indigo-600 font-bold mr-2 hover:text-indigo-800"
>>>>>>> favorite-fix
          >
            ایجاد حساب جدید
          </Link>
        </div>

      </form>
    </div>
  );
}