import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { userService } from "../../../services/userService";
import type { User } from "../../../types";

export function StudentProfile() {
  const [profile, setProfile] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await userService.getProfile();
        setProfile(data);
      } catch {
        setError("Khong the tai ho so ca nhan.");
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const updateField = (field: keyof User, value: string) => {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!profile) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      const updated = await userService.updateProfile({
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl,
        phone: profile.phone,
        bio: profile.bio,
      });
      setProfile(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError("Khong the cap nhat ho so.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
        Dang tai ho so...
      </div>
    );
  }

  if (!profile) {
    return <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error || "Khong co du lieu ho so"}</div>;
  }

  return (
    <div>
      <h1 className="text-2xl mb-1" style={{ fontWeight: 700 }}>Ho so ca nhan</h1>
      <p className="text-sm text-gray-500 mb-6">Dong bo du lieu voi user service</p>

      <div className="max-w-2xl rounded-xl border bg-white p-6">
        <div className="mb-6 flex items-center gap-4 border-b pb-6">
          <img
            src={profile.avatarUrl || "https://i.pravatar.cc/150?img=12"}
            alt="avatar"
            className="h-20 w-20 rounded-full object-cover"
          />
          <div>
            <p className="text-sm" style={{ fontWeight: 700 }}>{profile.fullName || "Unknown user"}</p>
            <p className="text-xs text-gray-500">{profile.email || ""}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-gray-500">Ho va ten</label>
            <input
              value={profile.fullName || ""}
              onChange={(e) => updateField("fullName", e.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">So dien thoai</label>
            <input
              value={profile.phone || ""}
              onChange={(e) => updateField("phone", e.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-gray-500">Avatar URL</label>
            <input
              value={profile.avatarUrl || ""}
              onChange={(e) => updateField("avatarUrl", e.target.value)}
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-gray-500">Bio</label>
            <textarea
              rows={4}
              value={profile.bio || ""}
              onChange={(e) => updateField("bio", e.target.value)}
              className="w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
        </div>

        {error ? <p className="mt-4 text-sm text-amber-600">{error}</p> : null}

        <div className="mt-6 flex items-center justify-end gap-3">
          {saved ? <span className="text-sm text-green-600">Da luu thanh cong</span> : null}
          <button
            onClick={() => {
              void handleSave();
            }}
            disabled={saving}
            className="rounded-lg bg-[#3dcbb1] px-8 py-2.5 text-sm text-white hover:bg-[#35b89f] disabled:opacity-60"
            style={{ fontWeight: 600 }}
          >
            {saving ? "Dang luu..." : "Luu thay doi"}
          </button>
        </div>
      </div>
    </div>
  );
}
