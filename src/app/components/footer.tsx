import { Link } from "react-router";

export function Footer() {
  return (
    <footer className="bg-[#1b1b1b] text-white pt-10 pb-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-[#3dcbb1] rounded-full w-[36px] h-[36px] flex items-center justify-center">
                <span className="text-white text-xl" style={{ fontWeight: 900 }}>m</span>
              </div>
              <span className="text-lg" style={{ fontWeight: 800 }}>MyCourse.io</span>
            </div>
          </div>
          {[
            ["Lập trình Web", "Lập trình Mobile", "Java cơ bản", "PHP cơ bản"],
            ["Adobe Illustrator", "Adobe Photoshop", "Thiết kế Logo", "Chỉnh sửa Video"],
            ["Viết lách", "Nhiếp ảnh", "Marketing", "Khoa học dữ liệu"],
          ].map((col, i) => (
            <div key={i} className="space-y-2">
              {col.map((item) => (
                <Link key={item} to="/search" className="block text-sm text-gray-400 hover:text-white">{item}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-gray-700 pt-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-sm text-gray-500">Copyright © MyCourse.io 2026. All Rights Reserved</p>
          <div className="flex gap-4 text-gray-500">
            <span className="cursor-pointer hover:text-white">Twitter</span>
            <span className="cursor-pointer hover:text-white">Instagram</span>
            <span className="cursor-pointer hover:text-white">Facebook</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
