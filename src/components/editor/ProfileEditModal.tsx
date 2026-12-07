import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import type { ProfileHeader } from '../../types/bento';
import { sanitizeImageSource } from '../../utils/bentoLogic';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileHeader;
  onSave: (patch: Partial<ProfileHeader>) => void;
}

export function ProfileEditModal({
  isOpen,
  onClose,
  profile,
  onSave,
}: ProfileEditModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setError(null);
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Display name is required.');
      return;
    }
    const cleanAvatar = sanitizeImageSource(avatarUrl);
    if (avatarUrl.trim() && !cleanAvatar) {
      setError('Avatar URL must use http(s), a studio asset path, or an uploaded image.');
      return;
    }
    onSave({
      displayName: displayName.trim(),
      bio: bio.trim(),
      avatarUrl: cleanAvatar ?? profile.avatarUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-edit-title"
    >
      <div className="w-full max-w-md rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#141414] p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 id="profile-edit-title" className="text-xl font-extrabold tracking-tight">
            Edit Creator Header
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="p-2 rounded-xl border-2 border-[#141414] bg-white hover:bg-[#D4FF33]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-extrabold uppercase mb-1">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-bold"
            />
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-xs font-extrabold uppercase mb-1">
              Short Bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={180}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
            />
          </div>

          <div>
            <label htmlFor="profile-avatar" className="block text-xs font-extrabold uppercase mb-1">
              Avatar Image URL
            </label>
            <input
              id="profile-avatar"
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Link
              to="/profile"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-[#141414] bg-[#B469FF] text-[#141414] text-xs font-extrabold hover:bg-[#c387ff]"
            >
              <span>Discord Profile Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border-2 border-[#141414] bg-white text-sm font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl border-2 border-[#141414] bg-[#D4FF33] text-[#141414] text-sm font-extrabold shadow-[3px_3px_0px_#141414]"
              >
                Save Header
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
