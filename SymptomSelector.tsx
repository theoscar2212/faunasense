/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Symptom } from "../types";
import { BEHAVIOR_DATABASE } from "../data/symptoms";
import { Stethoscope, AlertTriangle, CheckCircle2, Flame, ShieldAlert } from "lucide-react";

interface SymptomSelectorProps {
  selectedSymptomIds: string[];
  species: string;
  onToggleSymptom: (symptomId: string) => void;
}

export default function SymptomSelector({
  selectedSymptomIds,
  species,
  onToggleSymptom,
}: SymptomSelectorProps) {
  // Filter symptoms based on the selected pet's species (including general 'all' category)
  const filteredSymptoms = BEHAVIOR_DATABASE.filter(
    (s) => s.species.includes(species as any) || s.species.includes("all" as any)
  );

  // Group filtered symptoms by category
  const categories: { [key: string]: Symptom[] } = {
    body_language: [],
    vocalization: [],
    eating_drinking: [],
    elimination: [],
    lethargy: [],
    other: [],
  };

  filteredSymptoms.forEach((s) => {
    if (categories[s.category]) {
      categories[s.category].push(s);
    } else {
      categories.other.push(s);
    }
  });

  const categoryLabels: { [key: string]: string } = {
    body_language: "Postures & Body Language",
    vocalization: "Vocalizations",
    eating_drinking: "Dietary Habits",
    elimination: "Elimination & Litter",
    lethargy: "Energy & Responsiveness",
    other: "Other External Signs",
  };

  const getLevelBadgeStyles = (level: Symptom["level"]) => {
    switch (level) {
      case "healthy":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "alert":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "emergency":
        return "bg-rose-50 text-rose-700 border-rose-100 animate-pulse";
    }
  };

  const getCheckedBorder = (level: Symptom["level"]) => {
    switch (level) {
      case "healthy":
        return "border-emerald-500 bg-emerald-50/20";
      case "alert":
        return "border-amber-400 bg-amber-50/10";
      case "emergency":
        return "border-rose-500 bg-rose-50/10 ring-2 ring-rose-500/20";
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-250 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 border border-teal-100">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 font-mono">Behavioral Indicators</h2>
            <p className="text-xs text-slate-400 mt-0.5">Select all observations affecting your pet</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> SAFE
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> ALERT
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" /> URGENT
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(categories).map(([catKey, items]) => {
          if (items.length === 0) return null;

          return (
            <div key={catKey} className="space-y-3">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono">
                {categoryLabels[catKey]}
              </h3>

              <div id={`category-grid-${catKey}`} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((item) => {
                  const isChecked = selectedSymptomIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      id={`symptom-card-${item.id}`}
                      onClick={() => onToggleSymptom(item.id)}
                      className={`relative p-3.5 rounded-xl border cursor-pointer select-none transition-all duration-200 flex flex-col justify-between gap-1.5 ${
                        isChecked
                          ? `${getCheckedBorder(item.level)}`
                          : "border-slate-200 bg-slate-50/40 hover:border-slate-300 hover:bg-slate-50/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className={`font-semibold text-sm ${isChecked ? "text-slate-900" : "text-slate-700"}`}>{item.label}</div>
                          <div className="text-xs text-slate-400 mt-0.5 font-sans leading-relaxed">
                            {item.description}
                          </div>
                        </div>

                        {/* Visual checklist status indicator */}
                        <div className="flex flex-col items-end gap-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-md border font-bold uppercase tracking-wider font-mono ${getLevelBadgeStyles(item.level)}`}>
                            {item.level}
                          </span>
                        </div>
                      </div>

                      {/* Custom styled checkbox inside card */}
                      <div className="flex items-center justify-end mt-1">
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                            isChecked
                              ? item.level === "healthy"
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : item.level === "alert"
                                ? "bg-amber-400 border-amber-400 text-white"
                                : "bg-rose-500 border-rose-500 text-white animate-pulse"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isChecked && <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
