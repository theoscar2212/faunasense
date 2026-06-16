/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { TranslationResult, PetProfile } from "../types";
import { 
  Heart, 
  AlertOctagon, 
  Activity, 
  Bookmark, 
  HelpCircle, 
  Sparkles, 
  Plus, 
  Clock, 
  FileText, 
  Copy, 
  Check, 
  MapPin, 
  PhoneCall, 
  ShieldAlert,
  Send,
  MessageSquare,
  Bot
} from "lucide-react";

interface TranslationResultCardProps {
  result: TranslationResult;
  pet: PetProfile;
  onSave?: () => void;
  isSaved?: boolean;
}

export default function TranslationResultCard({
  result,
  pet,
  onSave,
  isSaved = false,
}: TranslationResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "assistant"; text: string }[]>([]);
  const [isAsking, setIsAsking] = useState(false);

  const getPredefinedQuestions = (severity: string) => {
    switch (severity) {
      case "healthy":
        return [
          "How can I enrich their daily environment?",
          "What is an ideal nutrition routine for this species?",
          "What routine veterinary screens do you recommend?"
        ];
      case "alert":
        return [
          "What physical indices should I track over the next 12hr?",
          "How can I set up a calm recovery space?",
          "At what point does an Alert severity become an Emergency?"
        ];
      case "emergency":
      default:
        return [
          "How can I safely prepare my animal for transport?",
          "Should I administer oral fluids or induce vomiting?",
          "What critical symptoms should I flag for ER triage staff?"
        ];
    }
  };

  const handleAskCoach = async (textToSubmit?: string) => {
    const activeQuestion = textToSubmit || question;
    if (!activeQuestion.trim() || isAsking) return;

    const userMessage = { sender: "user" as const, text: activeQuestion };
    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    
    if (!textToSubmit) {
      setQuestion("");
    }
    setIsAsking(true);

    try {
      const response = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pet: pet,
          result: result,
          question: activeQuestion,
          chatHistory: chatHistory.map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      const data = await response.json();
      if (data.answer) {
        setChatHistory((prev) => [...prev, { sender: "assistant", text: data.answer }]);
      } else {
        throw new Error(data.error || "Failed to fetch response");
      }
    } catch (e: any) {
      setChatHistory((prev) => [
        ...prev, 
        { 
          sender: "assistant", 
          text: `⚠️ [System Offline Mode Link] Connection reset. Please make sure your GEMINI_API_KEY is configured in Settings > Secrets. In the meantime, ensure ${pet.name} remains in a low-light quiet zone and observe behavioral shifts.` 
        }
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const copyVetReport = () => {
    navigator.clipboard.writeText(result.vetReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSeverityStyles = (level: TranslationResult["severity"]) => {
    switch (level) {
      case "healthy":
        return {
          bannerBg: "from-emerald-500 to-teal-600",
          iconColor: "text-emerald-500",
          badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-100",
          textColor: "text-emerald-900",
          accentColor: "indigo",
          highlightBorder: "border-emerald-100",
          label: "HEALTHY & SECURE",
          desc: "Observations indicate stable biological and psychological baselines."
        };
      case "alert":
        return {
          bannerBg: "from-amber-400 to-orange-500",
          iconColor: "text-amber-500",
          badgeBg: "bg-amber-50 text-amber-700 border-amber-100",
          textColor: "text-amber-900",
          accentColor: "amber",
          highlightBorder: "border-amber-100",
          label: "ALERT: MONITORING RECOMMENDED",
          desc: "Signs deviate from baseline standards. Watchful observation or proactive consult advised."
        };
      case "emergency":
        return {
          bannerBg: "from-rose-500 via-red-500 to-orange-600 animate-pulse-duration",
          iconColor: "text-rose-600",
          badgeBg: "bg-rose-50 text-rose-700 border-rose-100",
          textColor: "text-rose-900",
          accentColor: "rose",
          highlightBorder: "border-rose-100",
          label: "CRITICAL: EMERGENCY ACTION REQ.",
          desc: "Dangerous signs suggest acute bodily stress. Delay poses significant immediate risks."
        };
    }
  };

  const styles = getSeverityStyles(result.severity);

  return (
    <div id="translation-result-root" className="bg-white rounded-2xl border border-slate-100 shadow-md overflow-hidden transition-all duration-300">
      
      {/* 1. Primary Severity Header Banner */}
      <div className={`p-6 bg-gradient-to-r ${styles.bannerBg} text-white relative`}>
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 bg-radial flex items-center justify-center select-none font-sans font-bold text-9xl pointer-events-none">
          {pet.species === "cat" ? "🐈" : pet.species === "dog" ? "🐕" : "🐾"}
        </div>
        
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono tracking-widest px-2.5 py-1 rounded-full bg-white/20 uppercase">
              {styles.label}
            </span>
            <h3 className="text-xl font-bold tracking-tight mt-1.5">{result.severityLabel}</h3>
            <p className="text-xs text-white/80 max-w-lg mt-0.5 font-sans leading-relaxed">
              {styles.desc}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onSave && (
              <button
                id="save-analysis-history-btn"
                onClick={onSave}
                disabled={isSaved}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all duration-200 ${
                  isSaved
                    ? "bg-white/20 text-white cursor-not-allowed"
                    : "bg-white text-slate-800 hover:bg-slate-50 cursor-pointer"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-white" : ""}`} />
                {isSaved ? "Saved to Logs" : "Save Report"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* 2. Key Dynamic Emotional Translation Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <div className="p-4 rounded-xl border border-slate-50 bg-slate-50/30 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 border border-teal-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400 font-mono">
                Decoded Mind State
              </div>
              <div className="text-base font-extrabold text-slate-800 tracking-tight mt-0.5">
                {result.mindState || "Observant"}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-50 bg-slate-50/30 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${styles.badgeBg} flex items-center justify-center shrink-0`}>
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400 font-mono">
                Clinical Priority
              </div>
              <div className="text-base font-extrabold text-slate-800 tracking-tight mt-0.5 uppercase">
                {result.severity} priority
              </div>
            </div>
          </div>

        </div>

        {/* 3. Detailed Translation Breakdown */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
            Ethologist Interpretation
          </h4>
          <p className="text-slate-600 text-sm leading-relaxed font-sans font-normal antialiased">
            {result.interpretation}
          </p>
        </div>

        {/* 4. Active Environmental Needs */}
        <div className="p-4 rounded-xl bg-orange-50/20 border border-orange-100/50 space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-orange-700 font-mono flex items-center gap-1.5">
            Immediate Supportive Care Need
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed font-sans font-medium">
            {result.needs}
          </p>
        </div>

        {/* 5. 3 Custom Actionable Tips */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
            Actionable Next Steps
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {result.tips.map((tip, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-100 bg-white shadow-xs flex gap-3 relative overflow-hidden group transition-all hover:shadow-sm"
              >
                <div className="absolute right-0 bottom-0 text-slate-50 font-black text-6xl font-sans translate-y-4 select-none pointer-events-none group-hover:text-slate-100/70 transition-colors">
                  {idx + 1}
                </div>
                <div className="text-teal-600 font-black font-mono text-sm leading-none pt-0.5 shrink-0 z-10">
                  {idx + 1}.
                </div>
                <div className="text-xs text-slate-600 font-sans leading-relaxed pr-3 z-10">
                  {tip}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Medical Care Warning Overlay if state is Emergency */}
        {result.severity === "emergency" && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200/60 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <p className="text-xs font-bold text-red-950 font-sans uppercase tracking-wide">
                  Emergency Medical Notice
                </p>
                <p className="text-[11px] text-red-800 leading-relaxed mt-0.5">
                  Do not wait for standard appointment spots. If you suspect an acute blockage, difficulty breathing, or continuous whimpering, locate your closest 24/7 specialist trauma center immediately.
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0 w-full sm:w-auto">
              <a 
                href="https://www.google.com/maps/search/emergency+veterinarian+near+me" 
                target="_blank" 
                rel="noreferrer"
                className="flex-1 sm:flex-none py-1.5 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-[11px] flex items-center justify-center gap-1 transition shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5" /> Close ER clinics
              </a>
            </div>
          </div>
        )}

        {/* 5.5. AI Behavior & Care Coach Q&A */}
        <div className="border border-teal-100 bg-teal-50/10 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-teal-100/50">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-teal-650" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-800 font-mono">
                FaunaSense AI Care Coach
              </h4>
            </div>
            <span className="text-[9px] font-mono bg-teal-50 text-teal-700 border border-teal-150 px-2 py-0.5 rounded uppercase">
              Support Companion
            </span>
          </div>

          {/* Chat Messages */}
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {/* Default Welcome Message */}
            <div className="flex items-start gap-2 text-xs">
              <div className="w-6 h-6 rounded-md bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 font-bold">
                🐾
              </div>
              <div className="bg-slate-50 border border-slate-150 text-slate-700 p-2.5 rounded-lg flex-1 leading-relaxed">
                Hi! I am {pet.name || "your companion"}&apos;s FaunaSense Care Coach. Ask me any follow-up questions about this triage report or day-to-day enrichment and caring patterns!
              </div>
            </div>

            {chatHistory.map((msg, idx) => (
              <div key={idx} className={`flex items-start gap-2 text-xs ${msg.sender === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 font-bold ${
                  msg.sender === "user" 
                    ? "bg-indigo-100 text-indigo-700" 
                    : "bg-teal-100 text-teal-700"
                }`}>
                  {msg.sender === "user" ? "👤" : "🐾"}
                </div>
                <div className={`p-2.5 rounded-lg flex-1 leading-relaxed whitespace-pre-wrap ${
                  msg.sender === "user"
                    ? "bg-indigo-50 border border-indigo-100/80 text-indigo-950 text-left"
                    : "bg-slate-50 border border-slate-150 text-slate-700"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isAsking && (
              <div className="flex items-start gap-2 text-xs animate-pulse">
                <div className="w-6 h-6 rounded-md bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 font-bold">
                  🐾
                </div>
                <div className="bg-teal-50/50 border border-teal-100/50 text-teal-800 p-2.5 rounded-lg flex-1 font-mono text-[10px]">
                  Coach is analyzing veterinary care guidelines...
                </div>
              </div>
            )}
          </div>

          {/* Quick Predefined Questions */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">
              Care Guidance Prompts
            </div>
            <div className="flex flex-wrap gap-1.5">
              {getPredefinedQuestions(result.severity).map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isAsking}
                  onClick={() => handleAskCoach(q)}
                  className="text-[10px] text-teal-700 hover:text-white bg-teal-50 border border-teal-150 hover:bg-teal-650 hover:border-teal-650 px-2.5 py-1 rounded-lg transition font-medium cursor-pointer text-left leading-normal"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input Box */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleAskCoach();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask coach about ${pet.name || "your pet"}&apos;s wellness...`}
              disabled={isAsking}
              className="flex-1 bg-white border border-slate-200 focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none placeholder-slate-400 disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={!question.trim() || isAsking}
              className="bg-teal-650 hover:bg-teal-700 text-white p-2 rounded-xl transition cursor-pointer flex items-center justify-center shrink-0 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* 6. Professional Clinic Veterinary SBAR Report */}
        <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
              Veterinary Triage Handout (SBAR)
            </h4>
            <button
              type="button"
              id="copy-vet-report-btn"
              onClick={copyVetReport}
              className="flex items-center gap-1 text-[10px] text-teal-600 hover:text-teal-700 font-bold transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied SBAR
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Report
                </>
              )}
            </button>
          </div>
          <div className="bg-slate-950 text-slate-300 rounded-xl p-4 font-mono text-xs overflow-x-auto border border-slate-800 leading-relaxed shadow-inner">
            <div className="text-teal-400 mb-2">// CLINICAL NOTES FOR VETERINARY CLINIC</div>
            <div>{result.vetReport}</div>
          </div>
          <p className="text-[10px] text-slate-400 italic mt-1 leading-normal font-sans">
            *This SBAR summary is packed with clinical identifiers for expedited intake. Copy and present this to the nurse or admissions tech at the reception counter.
          </p>
        </div>

      </div>
    </div>
  );
}
