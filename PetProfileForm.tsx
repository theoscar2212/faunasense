/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { PetProfile } from "../types";
import { Dog, Cat, PlaySquare, HelpCircle } from "lucide-react";

interface PetProfileFormProps {
  profile: PetProfile;
  onChange: (updates: Partial<PetProfile>) => void;
}

export default function PetProfileForm({ profile, onChange }: PetProfileFormProps) {
  const speciesOptions: { value: PetProfile["species"]; label: string; icon: React.ReactNode }[] = [
    { value: "dog", label: "Dog", icon: <Dog className="w-4 h-4" /> },
    { value: "cat", label: "Cat", icon: <Cat className="w-4 h-4" /> },
    { value: "rabbit", label: "Rabbit", icon: <span className="text-xs font-bold font-sans">🐇</span> },
    { value: "bird", label: "Bird", icon: <span className="text-xs font-bold font-sans">🦜</span> },
    { value: "other", label: "Other", icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-250 shadow-sm transition-all duration-300">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 border border-teal-100">
          <Dog className="w-4 h-4" />
        </div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 font-mono">Pet Demographics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name Field */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
            Pet's Name
          </label>
          <input
            id="pet-name-input"
            type="text"
            required
            value={profile.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white text-slate-800 placeholder-slate-400 outline-none transition-all duration-200 text-sm font-medium"
            placeholder="e.g. Luna, Max"
          />
        </div>

        {/* Species Selection */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
            Species
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {speciesOptions.map((opt) => (
              <button
                key={opt.value}
                id={`species-btn-${opt.value}`}
                type="button"
                onClick={() => onChange({ species: opt.value })}
                className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 cursor-pointer ${
                  profile.species === opt.value
                    ? "bg-teal-50 border-teal-200 text-teal-700 font-bold scale-[1.02]"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                {opt.icon}
                <span className="text-[10px] select-none">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Breed Field */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
            Breed / Variety
          </label>
          <input
            id="pet-breed-input"
            type="text"
            value={profile.breed}
            onChange={(e) => onChange({ breed: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white text-slate-800 placeholder-slate-400 outline-none transition-all duration-200 text-sm font-medium"
            placeholder="e.g. Golden Retriever, Mixed"
          />
        </div>

        {/* Age Field */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
            Age Estimate
          </label>
          <input
            id="pet-age-input"
            type="text"
            value={profile.age}
            onChange={(e) => onChange({ age: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white text-slate-800 placeholder-slate-400 outline-none transition-all duration-200 text-sm font-medium"
            placeholder="e.g. 3 years, 6 months"
          />
        </div>
      </div>
    </div>
  );
}
