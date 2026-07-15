import { Megaphone, Loader2 } from "lucide-react";

export default function ConfirmCancelModal({ onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[35px] w-full max-w-md overflow-hidden shadow-xl">
        <div className="p-8 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-red-100 flex items-center justify-center">
            <Megaphone size={40} className="text-red-600" />
          </div>
          <h2 className="mt-5 text-2xl font-bold">لغو آگهی</h2>
          <p className="mt-2 text-gray-500">آیا از لغو این آگهی اطمینان دارید؟</p>
        </div>

        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-3xl p-5 text-center">
            <p className="text-sm leading-7 text-gray-700">
              با لغو آگهی، پروفایل شما از صفحه جستجو حذف خواهد شد.
            </p>
          </div>
        </div>

        <div className="p-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 rounded-2xl bg-gray-100 text-gray-700 font-bold disabled:opacity-50"
          >
            انصراف
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-3 rounded-2xl bg-red-600 text-white font-bold disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                در حال لغو...
              </>
            ) : (
              "لغو آگهی"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}