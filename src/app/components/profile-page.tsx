import { useState } from "react";
import { Camera } from "lucide-react";

export function ProfilePage() {
  const [fullName, setFullName] = useState("Jonathan Doe");
  const [bio, setBio] = useState("");

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl mb-6 text-center" style={{ fontWeight: 700 }}>Tài khoản của tôi</h1>

      {/* Avatar */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1649589244330-09ca58e4fa64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=200" alt="" className="w-full h-full object-cover" />
          </div>
          <button className="absolute bottom-0 right-0 bg-black/70 rounded-full w-7 h-7 flex items-center justify-center">
            <Camera size={14} className="text-white" />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Họ và tên</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border-b pb-2 text-sm outline-none focus:border-[#3dcbb1]" />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Giới thiệu bản thân</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Hãy giới thiệu ngắn gọn về bản thân bạn..." className="w-full border-b pb-2 text-sm outline-none focus:border-[#3dcbb1] resize-none" />
        </div>
      </div>

      <div className="flex justify-center mt-8">
        <button className="bg-[#3dcbb1] text-white px-12 py-2.5 rounded-xl text-sm hover:bg-[#35b89f]" style={{ fontWeight: 600 }}>
          Lưu
        </button>
      </div>
    </div>
  );
}
