/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { SavedAnalysis } from "../types";
import { History, Trash2, Calendar, FileText, ChevronRight } from "lucide-react";

interface AnalysisHistoryProps {
  history: SavedAnalysis[];
  onSelect: (analysis: SavedAnalysis) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  selectedId?: string;
}

export default function AnalysisHistory({
  history,
  onSelect,
  onDelete,
  onClearAll,
  selectedId,
}: AnalysisHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-slate-250 shadow-sm text-center">
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto mb-3">
          <History className="w-5 h-5 text-slate-400" />
        </div>
        <h3 className="text-sm font-semibold text-slate-700">No Consultation History</h3>
        <p className="text-xs text-slate-400 max-w-[220px] mx-auto mt-1 leading-relaxed">
          Create and save behavioral translations to review progress chronologically.
        </p>
      </div>
    );
  }

  const getSeverityColor = (level: string) => {
    switch (level) {
      case "healthy":
        return "bg-emerald-500";
      case "alert":
        return "bg-amber-400";
      case "emergency":
        return "bg-rose-500";
      default:
        return "bg-slate-400";
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-250 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-50">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider font-mono">
            Analysis History ({history.length})
          </h2>
        </div>
        <button
          type="button"
          id="clear-all-history-btn"
          onClick={onClearAll}
          className="text-[10px] text-slate-400 hover:text-red-500 font-semibold uppercase tracking-wider font-mono transition"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {history.map((item) => {
          const formattedDate = new Date(item.timestamp).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          const isSelected = selectedId === item.id;

          return (
            <div
              key={item.id}
              id={`history-item-${item.id}`}
              onClick={() => onSelect(item)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                isSelected
                  ? "border-teal-500 bg-teal-50/20"
                  : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 bg-white"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                {/* Severity indicator dot */}
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${getSeverityColor(
                    item.result.severity
                  )}`}
                  title={`${item.result.severity} priority`}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-slate-700 text-sm tracking-tight truncate">
                      {item.pet.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({item.pet.species})
                    </span>
                  </div>

                  <div className="text-[10px] text-slate-400 truncate font-sans mt-0.5 max-w-[180px]">
                    {item.symptoms.length > 0
                      ? item.symptoms.map((s) => s.label).join(", ")
                      : "User description only"}
                  </div>

                  <div className="flex items-center gap-1 text-[9px] text-slate-400/80 font-mono mt-1">
                    <Calendar className="w-2.5 h-2.5 shrink-0" />
                    <span>{formattedDate}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 ml-2">
                <button
                  type="button"
                  id={`delete-history-btn-${item.id}`}
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid triggering select
                    onDelete(item.id);
                  }}
                  className="w-6 h-6 rounded-md bg-slate-50/50 hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 transition" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
