"use client";

import { useState } from "react";
import type { MenteeProfile } from "@/lib/menteeStorage";

interface BeforeWeBeginScreenProps {
  initialProfile: MenteeProfile;
  onContinue: (profile: MenteeProfile) => void;
  onBack: () => void;
}

export function BeforeWeBeginScreen({
  initialProfile,
  onContinue,
  onBack,
}: BeforeWeBeginScreenProps) {
  const [name, setName] = useState(initialProfile.name);
  const [whatsapp, setWhatsapp] = useState(initialProfile.whatsapp);
  const [instagram, setInstagram] = useState(initialProfile.instagram);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onContinue({
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      instagram: instagram.trim(),
    });
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip bg-[#FAF9FB] text-[#1A1C1D]">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-6 pt-6">
        <div className="bg-white/90 backdrop-blur-md border border-[#C3C7CD]/80 rounded-full shadow-sm px-6 py-2.5 flex items-center justify-center">
          <span className="text-sm font-medium text-[#1A1C1D] tracking-tight">
            Personal Assessment
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-md rounded-[20px] border border-[#C3C7CD]/80 bg-white p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in">
          <div className="space-y-1.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#1A1C1D]">
              Before we begin
            </h1>
            <p className="text-sm text-[#43474D] leading-relaxed">
              Enter your details so we can connect your assessment report to you.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="mentee-full-name"
                className="block text-xs font-medium text-[#1A1C1D]"
              >
                Name
              </label>
              <input
                id="mentee-full-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-[#C3C7CD] bg-[#FAF9FB] px-4 py-2.5 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mentee-whatsapp"
                className="block text-xs font-medium text-[#1A1C1D]"
              >
                WhatsApp number
              </label>
              <input
                id="mentee-whatsapp"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+1 555 019 2834"
                className="w-full rounded-xl border border-[#C3C7CD] bg-[#FAF9FB] px-4 py-2.5 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mentee-instagram"
                className="block text-xs font-medium text-[#1A1C1D]"
              >
                Instagram ID
              </label>
              <input
                id="mentee-instagram"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@username"
                className="w-full rounded-xl border border-[#C3C7CD] bg-[#FAF9FB] px-4 py-2.5 text-sm text-[#1A1C1D] placeholder:text-[#73777D] focus:border-[#05243B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#43474D] hover:text-[#1A1C1D] py-2 cursor-pointer"
              >
                <span aria-hidden="true">←</span>
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={!name.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#05243B] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1F3A52] disabled:opacity-50 cursor-pointer"
              >
                <span>Continue to quiz</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
