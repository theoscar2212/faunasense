/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { PetProfile } from "../types";
import { Info, Activity, Thermometer, ShieldAlert, Heart } from "lucide-react";

interface SpeciesBaselineCardProps {
  species: PetProfile["species"];
}

interface BaselineData {
  temp: string;
  heartRate: string;
  respRate: string;
  crucialEthology: string;
  warningSigns: string[];
}

const BASELINE_DB: Record<PetProfile["species"], BaselineData> = {
  dog: {
    temp: "101.0°F - 102.5°F (38.3°C - 39.2°C)",
    heartRate: "70 - 120 bpm (puppies up to 180)",
    respRate: "10 - 30 bpm at rest",
    crucialEthology: "Dogs excel at cooperative communication but mask chronic osteopathic or visceral pain. Visible limping or sudden pacing usually signals acute onset stress.",
    warningSigns: [
      "Heavy panting with dry, sticky, bright red, or muddy purple-blue gums.",
      "Inability to settle, constant pacing paired with dry-heaving stretching.",
      "Licking paws obsessively is usually allergic, not just self-cleaning."
    ]
  },
  cat: {
    temp: "100.5°F - 102.5°F (38.1°C - 39.2°C)",
    heartRate: "140 - 220 bpm",
    respRate: "16 - 30 bpm at rest",
    crucialEthology: "Cats are solitary predators and survival imperatives drive them to mask all physical vulnerability. Hiding in narrow dark spaces is an primary animal reflex for coping with severe physiological pain.",
    warningSigns: [
      "Straining back and forth in the litter box or frequent licking of genitals.",
      "Huddled or hunched body posture with tightly squinted eyes and ears back.",
      "Open-mouth breathing or visible panting (this is always an urgent emergency in felines)."
    ]
  },
  rabbit: {
    temp: "101.3°F - 103.0°F (38.5°C - 39.4°C)",
    heartRate: "180 - 250 bpm",
    respRate: "30 - 60 bpm at rest",
    crucialEthology: "Rabbits possess hindgut-fermenting digestive tracts. An empty digestive tract halts gut motility, yielding extremely toxic gas accumulation and rapid hypothermic shock.",
    warningSigns: [
      "Anorexia (refusing leafy greens or hay) or zero fecal pellets for 12+ hours.",
      "Loud rhythmic grinding of teeth (signifying severe colic pain, distinct from happy purring).",
      "Noticeable head tilt or rapid, horizontal back-and-forth eye twitching (nystagmus)."
    ]
  },
  bird: {
    temp: "105.0°F - 107.0°F (40.5°C - 41.6°C)",
    heartRate: "150 - 400 bpm (resting)",
    respRate: "15 - 40 bpm",
    crucialEthology: "Birds have highly efficient respiratory systems with complex air sacs. Because they are prey species, they mask physical weakness until their physiological compensatory mechanisms completely fail.",
    warningSigns: [
      "Sitting puffed-up on the lower cage floor with closed or squinted eyes.",
      "Rhythmic bobbing of the tail feathers with each breath (critical respiratory stress).",
      "Persistent discharge around the cere (nostrils) or sneezing sounds."
    ]
  },
  other: {
    temp: "Highly species-dependent (check with exotics vet)",
    heartRate: "Species-dependent",
    respRate: "Species-dependent",
    crucialEthology: "Exotic companions, reptiles, and rodents have highly customized environmental temperature and nutritional needs. Always maintain a relationship with a specialized exotics veterinary clinician.",
    warningSigns: [
      "Sudden, atypical hiding, severe withdrawal from usual interactions, or refusal of favorites.",
      "Noticeable changes in stool consistency, count, or urinary habits.",
      "Unusual changes in posture, side-lying, or uncoordinated motor movements."
    ]
  }
};

export default function SpeciesBaselineCard({ species }: SpeciesBaselineCardProps) {
  const data = BASELINE_DB[species] || BASELINE_DB.other;

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-250 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-teal-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
            {capitalize(species)} Vital Standards
          </h3>
        </div>
        <span className="text-[9px] font-mono font-bold bg-teal-50 border border-teal-150 text-teal-700 px-2 py-0.5 rounded-md uppercase">
          Reference Data
        </span>
      </div>

      {/* Grid of physiological metrics */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-150 flex flex-col justify-between h-18">
          <div className="flex items-center justify-center gap-1 text-[9px] font-mono font-bold uppercase text-slate-400">
            <Thermometer className="w-3 h-3 text-red-500" /> Temp
          </div>
          <span className="text-[10px] font-bold text-slate-700 leading-tight block mt-1 break-words">
            {data.temp.split(" (")[0]}
          </span>
          <span className="text-[8px] text-slate-400 font-mono">
            {data.temp.includes("(") ? `(${data.temp.split(" (")[1]}` : ""}
          </span>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 border border-slate-150 flex flex-col justify-between h-18">
          <div className="flex items-center justify-center gap-1 text-[9px] font-mono font-bold uppercase text-slate-400">
            <Heart className="w-3 h-3 text-rose-500" /> Heart
          </div>
          <span className="text-[10px] font-bold text-slate-700 leading-tight block mt-1 break-words">
            {data.heartRate.split(" (")[0]}
          </span>
          <span className="text-[8px] text-slate-400 font-mono truncate">
            {data.heartRate.includes("(") ? `(${data.heartRate.split(" (")[1]}` : "Resting"}
          </span>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 border border-slate-150 flex flex-col justify-between h-18">
          <div className="flex items-center justify-center gap-1 text-[9px] font-mono font-bold uppercase text-slate-400">
            <Activity className="w-3 h-3 text-teal-500" /> Resp
          </div>
          <span className="text-[10px] font-bold text-slate-700 leading-tight block mt-1 break-words">
            {data.respRate.split(" at ")[0]}
          </span>
          <span className="text-[8px] text-slate-400 font-mono">
            Resting
          </span>
        </div>
      </div>

      {/* Crucial Species ethology factor */}
      <div className="p-3 bg-teal-50/30 border border-teal-100 rounded-xl space-y-1">
        <h4 className="text-[9px] font-bold uppercase text-teal-800 tracking-wider font-mono">
          Ethological Risk Profile
        </h4>
        <p className="text-[11px] text-slate-600 leading-normal font-sans">
          {data.crucialEthology}
        </p>
      </div>

      {/* Red Flag Checklist */}
      <div className="space-y-2">
        <h4 className="text-[9px] font-bold uppercase text-rose-700 tracking-wider font-mono flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-rose-550" /> High-Risk Triage Flags
        </h4>
        <ul className="space-y-1 text-[11px] text-slate-550 list-none pl-0">
          {data.warningSigns.map((sign, idx) => (
            <li key={idx} className="flex gap-2 items-start leading-snug">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1 shrink-0" />
              <span>{sign}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
