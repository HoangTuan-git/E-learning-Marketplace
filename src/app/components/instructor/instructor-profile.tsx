import { useEffect, useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { userService } from "../../../services/userService";
import defaultAvatar from "../../../assets/default_avatar.jfif";
import type { User } from "../../../types";

export function InstructorProfilePage() {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await userService.getInstructorProfile();
        setProfile(data);
      } catch {
        setError("Khong the tai ho so giang vien.");
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const updateField = (field: keyof User, value: string) => {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const handlePickAvatar = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Vui long chon file anh hop le.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateField("avatarUrl", String(reader.result || ""));
      setError("");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSave = async () => {
    if (!profile) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      const updated = await userService.updateInstructorProfile({
        displayName: profile.displayName,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
      });
      setProfile(updated);
    } catch {
      setError("Khong the cap nhat ho so giang vien.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border bg-white py-16 text-center text-sm text-gray-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />
        Dang tai ho so giang vien...
      </div>
    );
  }

  if (!profile) {
    return <div className="rounded-xl border bg-white py-16 text-center text-sm text-amber-600">{error || "Khong co du lieu"}</div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl" style={{ fontWeight: 700 }}>Ho so giang vien</h1>

      <div className="max-w-3xl rounded-xl border bg-white p-6">
        <div className="mb-6 flex items-center gap-4 border-b pb-6">
          <div className="relative h-20 w-20">
            <button type="button" onClick={handlePickAvatar} className="h-20 w-20 overflow-hidden rounded-full">
              <img
                src={profile.avatarUrl || defaultAvatar}
                alt="avatar"
                className="h-20 w-20 rounded-full object-cover"
              />
            </button>
            <button
              type="button"
              onClick={handlePickAvatar}
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-black/70"
            >
              <Camera size={14} className="text-white" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <div>
            <p style={{ fontWeight: 700 }}>{profile.displayName || profile.fullName || "Instructor"}</p>
            <p className="text-sm text-gray-500">{profile.email || ""}</p>
            <p className="mt-1 text-[11px] text-gray-400">Bam vao avatar de thay doi anh</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-gray-500">Ten hien thi</label>
            <input
              value={profile.displayName || ""}
              onChange={(e) => updateField("displayName", e.target.value)}
              className="w-full rounded-lg border px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">Bio</label>
            <textarea
              rows={4}
              value={profile.bio || ""}
              onChange={(e) => updateField("bio", e.target.value)}
              className="w-full resize-none rounded-lg border px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3dcbb1]/30"
            />
          </div>
        </div>

        {error ? <p className="mt-4 text-sm text-amber-600">{error}</p> : null}

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => {
              void handleSave();
            }}
            disabled={saving}
            className="rounded-lg bg-[#3dcbb1] px-6 py-2.5 text-sm text-white hover:bg-[#35b89f] disabled:opacity-50"
            style={{ fontWeight: 600 }}
          >
            {saving ? "Dang luu..." : "Luu thay doi"}
          </button>
        </div>
      </div>
    </div>
  );
}
