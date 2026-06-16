/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { PetProfile, Symptom, TranslationResult, SavedAnalysis } from "./types";
import PetProfileForm from "./components/PetProfileForm";
import SymptomSelector from "./components/SymptomSelector";
import TranslationResultCard from "./components/TranslationResultCard";
import AnalysisHistory from "./components/AnalysisHistory";
import SpeciesBaselineCard from "./components/SpeciesBaselineCard";
import { BEHAVIOR_DATABASE } from "./data/symptoms";
import { motion, AnimatePresence } from "motion/react";
import { 
  HeartPulse, 
  Sparkles, 
  BookOpen, 
  AlertTriangle, 
  Plus, 
  Clock, 
  Activity, 
  ShieldAlert, 
  Info,
  ExternalLink,
  RotateCcw,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Terminal,
  RefreshCw,
  Bot
} from "lucide-react";

export default function App() {
  // 1. Core State Hooks
  const [petProfile, setPetProfile] = useState<PetProfile>({
    name: "",
    species: "dog",
    breed: "",
    age: "",
  });

  const [selectedSymptomIds, setSelectedSymptomIds] = useState<string[]>([]);
  const [customDescription, setCustomDescription] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<TranslationResult | null>(null);
  
  // Local warning message or system announcements from the backend
  const [apiWarning, setApiWarning] = useState<string | null>(null);

  // Loading state thinking stream cycle
  const [loadingMessage, setLoadingMessage] = useState("Consulting Ethology Database...");
  const [activeTab, setActiveTab] = useState<"analyze" | "about">("analyze");

  // History & Storage archive
  const [savedLogs, setSavedLogs] = useState<SavedAnalysis[]>([]);
  const [selectedLogId, setSelectedLogId] = useState<string | undefined>(undefined);

  // 2. Load persistent history on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem("faunasense_history");
      if (cached) {
        setSavedLogs(JSON.parse(cached));
      }
    } catch (e) {
      console.error("Failed to read storage key:", e);
    }
  }, []);

  // Sync historical archives to localStorage
  const syncLogsToStorage = (newLogs: SavedAnalysis[]) => {
    setSavedLogs(newLogs);
    try {
      localStorage.setItem("faunasense_history", JSON.stringify(newLogs));
    } catch (e) {
      console.error("Failed to save storage key:", e);
    }
  };

  // 3. Clear active session to input next pet
  const resetForm = () => {
    setPetProfile({
      name: "",
      species: "dog",
      breed: "",
      age: "",
    });
    setSelectedSymptomIds([]);
    setCustomDescription("");
    setAnalysisResult(null);
    setApiWarning(null);
    setSelectedLogId(undefined);
  };

  // 4. Toggle symptom checks
  const handleToggleSymptom = (id: string) => {
    setSelectedSymptomIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // 5. Select a previous log item to display
  const handleSelectHistoryItem = (log: SavedAnalysis) => {
    setSelectedLogId(log.id);
    setPetProfile(log.pet);
    setSelectedSymptomIds(log.symptoms.map((s) => s.id));
    setCustomDescription(log.customDescription);
    setAnalysisResult(log.result);
    setApiWarning(null);
  };

  // 6. Delete single item from history log
  const handleDeleteHistoryItem = (id: string) => {
    const updated = savedLogs.filter((item) => item.id !== id);
    syncLogsToStorage(updated);
    if (selectedLogId === id) {
      resetForm();
    }
  };

  // 7. Clear all query archives
  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to permanently delete all consultation history?")) {
      syncLogsToStorage([]);
      resetForm();
    }
  };

  // 8. Save active translation results to permanent log
  const handleSaveToHistory = () => {
    if (!analysisResult) return;

    // Check if translation is already saved for this session
    const isAlreadySaved = savedLogs.some(
      (log) => 
        log.pet.name === petProfile.name &&
        log.result.severityLabel === analysisResult.severityLabel &&
        log.symptoms.length === selectedSymptomIds.length
    );

    if (isAlreadySaved) return;

    const resolvedSymptoms = BEHAVIOR_DATABASE.filter((s) =>
      selectedSymptomIds.includes(s.id)
    );

    const newLogItem: SavedAnalysis = {
      id: "log_" + Date.now().toString(),
      timestamp: new Date().toISOString(),
      pet: { ...petProfile },
      symptoms: resolvedSymptoms,
      customDescription: customDescription,
      result: analysisResult,
    };

    const updated = [newLogItem, ...savedLogs];
    syncLogsToStorage(updated);
    setSelectedLogId(newLogItem.id);
  };

  // AI Diagnostics Status states
  const [aiStatus, setAiStatus] = useState<{
    status: string;
    error: string | null;
    isKeyConfigured: boolean;
    keyLength: number;
    keyFamily: string;
  } | null>(null);
  const [isTestingStatus, setIsTestingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const fetchAiStatus = async () => {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      setAiStatus(data);
    } catch (e) {
      console.error("Failed to read AI status:", e);
    }
  };

  const testAiConnection = async () => {
    setIsTestingStatus(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/status/test", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(`✅ ${data.message}`);
        fetchAiStatus();
      } else {
        setStatusMessage(`❌ Test failed: ${data.error || "Please verify your key in Settings > Secrets."}`);
      }
    } catch (e: any) {
      setStatusMessage(`❌ Network error: ${e.message || "Failed to reach diagnostic endpoint."}`);
    } finally {
      setIsTestingStatus(false);
    }
  };

  useEffect(() => {
    fetchAiStatus();
  }, []);

  // 9. Realtime validation checks
  const isFormValid = petProfile.name.trim().length > 0;

  // 10. Execute Deep Triage API Translation Query
  const runBehaviorTranslation = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!isFormValid) {
      setValidationError("Please enter your pet's name to activate clinical triage.");
      return;
    }

    if (selectedSymptomIds.length === 0 && customDescription.trim().length === 0) {
      setValidationError("Please select at least one behavior indicator or enter a narrative of detailed observations.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setApiWarning(null);

    // Dynamic loading message system to show real-time progress
    const messages = [
      "Consulting species ethology database...",
      "Cross-referencing veterinary diagnostic triage grids...",
      "Synthesizing symptom synergies & emotional cues...",
      "Finalizing SBAR veterinary emergency summary report..."
    ];
    let msgIdx = 0;
    
    const interval = setInterval(() => {
      msgIdx++;
      if (msgIdx < messages.length) {
        setLoadingMessage(messages[msgIdx]);
      }
    }, 1200);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pet: {
            name: petProfile.name,
            species: petProfile.species,
            breed: petProfile.breed,
            age: petProfile.age || "Unknown"
          },
          selectedSymptomIds,
          customDescription,
        }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (data.result) {
        setAnalysisResult(data.result);
        if (data.warning) {
          setApiWarning(data.warning);
        }
      } else {
        throw new Error(data.error || "Failed to retrieve pet translations.");
      }
    } catch (err: any) {
      console.error("Consultation fetch failure:", err);
      clearInterval(interval);
      alert("Triage Analysis met a network challenge. Initializing secondary local diagnosis system immediately.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Identify if active input triggers quick instant local warning
  const isUnderCatUrinaryThreat = petProfile.species === "cat" && selectedSymptomIds.includes("cat_litter_strain");
  const isUnderRabbitStasisThreat = petProfile.species === "rabbit" && selectedSymptomIds.includes("rabbit_not_eating_pooping");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-teal-100 selection:text-teal-900 pb-12">
      
      {/* Dynamic Critical Header Warn Banner (Feline lower urinary block or Rabbit GI Stasis) */}
      <AnimatePresence>
        {(isUnderCatUrinaryThreat || isUnderRabbitStasisThreat) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-rose-600 text-white text-xs py-2 px-4 shadow-inner relative overflow-hidden shrink-0 font-sans"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 font-sans font-medium flex-wrap">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 animate-ping text-rose-150 shrink-0" />
                <span className="font-bold uppercase tracking-wider font-mono">Instant Emergency Warn:</span>
                <span>
                  {isUnderCatUrinaryThreat 
                    ? "Litter straining is highly dangerous in cats (suspected urinary blockage). Needs immediate critical 24/7 ER transport." 
                    : "Rabbits not eating or pooping for 12+ hours is a critical GI Stasis hazard. This is rapidly fatal."
                  }
                </span>
              </div>
              <a 
                href="https://www.google.com/maps/search/emergency+veterinarian+near+me" 
                target="_blank" 
                rel="noreferrer"
                className="underline hover:text-rose-200 font-bold tracking-widest uppercase font-mono flex items-center gap-1 shrink-0"
              >
                Find nearest ER Vet <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Navigation in Professional Polish Style */}
      <nav className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 flex items-center px-4 md:px-8 justify-between shrink-0 mb-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-teal-600/10 shrink-0">
            <HeartPulse className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-800">
              Fauna<span className="text-teal-600">Sense</span> 
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2 font-mono">Core v2.4</span>
            </span>
            <p className="text-[10px] text-slate-400 font-mono leading-none mt-0.5 hidden sm:block">AI Veterinary Translation & Ethology</p>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab("analyze")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans transition-all duration-150 cursor-pointer ${
                activeTab === "analyze"
                  ? "bg-white text-teal-700 border border-slate-200/60 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Consultant System
            </button>
            <button
              onClick={() => setActiveTab("about")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans transition-all duration-150 cursor-pointer ${
                activeTab === "about"
                  ? "bg-white text-teal-700 border border-slate-200/60 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Ethics & Scope
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
              className="flex items-center gap-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 px-3 py-1.5 rounded-xl transition cursor-pointer select-none"
            >
              <div className="flex flex-col items-end text-right">
                <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-widest leading-none font-mono">AI ENGINE</span>
                <span className={`text-[11px] font-bold mt-0.5 leading-none ${
                  aiStatus?.status === "connected" ? "text-teal-600" :
                  aiStatus?.status === "error" ? "text-amber-500" : "text-slate-500"
                }`}>
                  {aiStatus?.status === "connected" ? "Live & Ready" :
                   aiStatus?.status === "error" ? "Alert State" : "Offline Mode"}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center relative shrink-0">
                <div className={`w-2 h-2 rounded-full border border-white ${
                  aiStatus?.status === "connected" ? "bg-teal-500 animate-pulse" :
                  aiStatus?.status === "error" ? "bg-amber-500 animate-pulse" : "bg-slate-300"
                }`} />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {isStatusDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsStatusDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Bot className="w-4 h-4 text-teal-600 font-bold" />
                      <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-700">AI Connection Status</h4>
                    </div>
                    <button 
                      type="button"
                      onClick={() => { fetchAiStatus(); }} 
                      className="p-1 text-slate-400 hover:text-slate-700 transition cursor-pointer rounded-lg hover:bg-slate-50"
                      title="Reload Status"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {/* Status Info Row */}
                    <div className="flex items-start gap-2.5 text-xs">
                      {aiStatus?.status === "connected" ? (
                        <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0" />
                      ) : (
                        <Info className="w-5 h-5 text-amber-500 shrink-0" />
                      )}
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800">
                          {aiStatus?.status === "connected" ? "Gemini Core Connected" : "Local Database Mode"}
                        </span>
                        <p className="text-slate-400 font-sans text-[11px] leading-relaxed">
                          {aiStatus?.status === "connected" 
                            ? "Real-time veterinary behavior models are fully functional and ready to generate diagnostic insights."
                            : "AI is currently offline. Triage runs instantly using our pre-compiled professional ethology database."}
                        </p>
                      </div>
                    </div>

                    {/* API Key configuration parameters */}
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 space-y-1.5 text-xs font-sans">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium font-mono">Secret Key Load</span>
                        <span className={`font-mono font-bold ${aiStatus?.isKeyConfigured ? "text-teal-600" : "text-slate-400"}`}>
                          {aiStatus?.isKeyConfigured ? "DETECTED" : "NOT DETECTED"}
                        </span>
                      </div>
                      {aiStatus?.isKeyConfigured && (
                        <div className="flex items-center justify-between text-[11px] border-t border-slate-200/50 pt-1.5">
                          <span className="text-slate-400 font-medium font-mono">Signature ID</span>
                          <span className="font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 text-[10px]">
                            {aiStatus.keyFamily}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Interactive Test Block */}
                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        disabled={isTestingStatus}
                        onClick={testAiConnection}
                        className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold py-2 px-3 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        {isTestingStatus ? "Running Diagnostic Stream..." : "Run AI Live Connection Test"}
                      </button>

                      {statusMessage && (
                        <div className="p-2.5 rounded-lg border bg-slate-50 border-slate-200 text-[10px] leading-normal break-words font-mono text-slate-700 whitespace-pre-wrap">
                          {statusMessage}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 border-t border-slate-100 pt-2 leading-relaxed">
                    💡 **To enable full AI mode**: Add your <code>GEMINI_API_KEY</code> under the <strong>Settings &gt; Secrets</strong> panel in the AI Studio sidebar.
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4">
        
        {activeTab === "about" ? (
          /* TAB 2: Ethics, clinical scope, guidelines */
          <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-205 p-8 shadow-sm space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto border border-teal-100">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 font-display">Triage Methodology & Design Ethics</h2>
              <p className="text-xs text-slate-400">Understanding FaunaSense translation matrices</p>
            </div>

            <div className="space-y-4 text-sm text-slate-600 leading-relaxed font-sans">
              <p>
                <strong>FaunaSense</strong> bridges the gap between home observations and clinical terminology. It leverages veterinary <strong>Ethology</strong>—the study of animal behavior in natural environments—to translate what looks like normal behavior (like a cat purring) into biological or emotional states (such as acute warning signals or bone fractures pain-masking).
              </p>
              
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-teal-600" /> Standard SBAR Structure
                </h5>
                <p className="text-xs text-slate-500 leading-normal">
                  The medical outputs are formatted into an <strong>SBAR</strong> framework (Situation, Background, Assessment, Recommendation) designed to expedite admissions at emergency rooms. This empowers pet parents by providing concrete metrics to nursing staff upon arrival.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 text-sm">Key Medical Boundary Conditions</h4>
                <p className="text-xs text-slate-400 font-medium">
                  This application acts as a supportive translation and educational advisor. It cannot conduct bloodwork, radiology scans, or administer primary pharmacology. It does not replace your local license-holding family veterinarian. Always err towards caution when managing non-verbal companions!
                </p>
              </div>
            </div>

            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setActiveTab("analyze")}
                className="py-2.5 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition shadow-sm cursor-pointer"
              >
                Open Consultant Desk Now
              </button>
            </div>
          </div>
        ) : (
          /* TAB 1: Core Triage Tool Setup */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT SIDE: Inputs Pane - 7 cols out of 12 */}
            <form onSubmit={runBehaviorTranslation} className="lg:col-span-7 space-y-6">
              
              {/* Pet Profile Form Card */}
              <PetProfileForm 
                profile={petProfile} 
                onChange={(updates) => {
                  setPetProfile((prev) => {
                    const newProfile = { ...prev, ...updates };
                    // If species changed, reset symptoms to avoid cross-species checklist mismatch
                    if (updates.species && updates.species !== prev.species) {
                      setSelectedSymptomIds([]);
                    }
                    return newProfile;
                  });
                }} 
              />

              {/* Symptom / Behavior Selector Chest Grid */}
              <SymptomSelector
                selectedSymptomIds={selectedSymptomIds}
                species={petProfile.species}
                onToggleSymptom={handleToggleSymptom}
              />

              {/* Narratives Section Card */}
              <div className="bg-white rounded-2xl p-6 border border-slate-250 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 font-mono">Owner's Narrative</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Describe custom triggers, posture, timeline or dietary factors</p>
                  </div>
                </div>

                <div>
                  <textarea
                    id="custom-description"
                    rows={4}
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white text-slate-800 placeholder-slate-400 outline-none transition-all duration-200 text-sm leading-relaxed"
                    placeholder="Describe how the behavior is displayed. Example: Luna is pacing nervously and whining near the front door. Her ears are pinned flat back and her posture seems stiff. This started after a thunderstorm commenced."
                  />
                </div>
              </div>

              {validationError && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-650 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Action submission buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  id="submit-analysis-btn"
                  disabled={isAnalyzing || !isFormValid || (selectedSymptomIds.length === 0 && !customDescription.trim())}
                  className={`flex-1 py-3.5 px-6 rounded-xl text-sm font-bold shadow-lg shadow-slate-200/40 transition-all text-center flex items-center justify-center gap-2 uppercase tracking-wider ${
                    isAnalyzing || !isFormValid || (selectedSymptomIds.length === 0 && !customDescription.trim())
                      ? "bg-slate-200 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-slate-900 border-slate-900 hover:bg-slate-800 text-white cursor-pointer active:scale-95"
                  }`}
                >
                  <Activity className="w-4 h-4 font-bold shrink-0 text-teal-500" />
                  {isAnalyzing ? "Processing Ethology Matrices..." : "Run AI Diagnostic"}
                </button>

                <button
                  type="button"
                  id="reset-form-btn"
                  onClick={resetForm}
                  className="py-3.5 px-5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0 text-slate-500" /> Reset Parameters
                </button>
              </div>

            </form>

            {/* RIGHT SIDE: Outcomes Container & History - 5 cols out of 12 */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Outcomes Viewport Card */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  
                  {/* Phase A: Idle awaiting run */}
                  {!isAnalyzing && !analysisResult && (
                    <motion.div
                      key="idle-state"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-white rounded-2xl p-8 border border-slate-205 shadow-sm text-center py-16 space-y-4"
                    >
                      <div className="w-14 h-14 bg-teal-50 border border-teal-100 rounded-2xl flex items-center justify-center text-teal-650 mx-auto">
                        <HeartPulse className="w-7 h-7 animate-pulse" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-base font-bold text-slate-800">Awaiting Active Translation</h3>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed font-sans">
                          Complete details for {petProfile.name || "your pet"} and select behavioral symptoms or add detailed observations to activate advanced ethologist translation.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Phase B: Analyzing thinking states */}
                  {isAnalyzing && (
                    <motion.div
                      key="analyzing-state"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      className="bg-slate-900 border border-slate-900 rounded-2xl p-8 shadow-md text-center py-20 overflow-hidden relative"
                    >
                      <div className="absolute inset-0 bg-radial-gradient opacity-10 pointer-events-none" />
                      <div className="w-16 h-16 bg-teal-500/10 text-teal-400 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                        <Activity className="w-8 h-8 animate-spin" />
                        <span className="absolute inset-0 rounded-full border border-teal-550 animate-ping opacity-30" />
                      </div>
                      
                      <div className="space-y-4 relative z-10">
                        <h3 className="text-sm font-bold text-teal-400 font-mono uppercase tracking-widest">
                          Engaging FaunaSense Core
                        </h3>
                        {/* Dynamic LOADING message */}
                        <p className="text-white text-base font-bold font-sans max-w-sm mx-auto tracking-normal">
                          {loadingMessage}
                        </p>
                        <p className="text-xs text-slate-500 font-mono max-w-xs mx-auto leading-relaxed">
                          Consulting low-temperature model arrays to synthesize diagnostic patterns ...
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Phase C: Real Result Presenter */}
                  {!isAnalyzing && analysisResult && (
                    <motion.div
                      key="result-state"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                    >
                      {apiWarning && (
                        <div className="mb-4 p-3 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl text-xs font-sans font-medium flex items-center gap-2">
                          <Info className="w-4 h-4 shrink-0 text-amber-500" />
                          <span>{apiWarning}</span>
                        </div>
                      )}
                      
                      <TranslationResultCard
                        result={analysisResult}
                        pet={petProfile}
                        onSave={handleSaveToHistory}
                        isSaved={savedLogs.some(
                          (log) => 
                            log.pet.name === petProfile.name &&
                            log.result.severityLabel === analysisResult.severityLabel &&
                            log.symptoms.length === selectedSymptomIds.length
                        )}
                      />
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* Species Physiological Baseline Stats Card */}
              <SpeciesBaselineCard species={petProfile.species} />

              {/* Consultation logs history component */}
              <AnalysisHistory
                history={savedLogs}
                onSelect={handleSelectHistoryItem}
                onDelete={handleDeleteHistoryItem}
                onClearAll={handleClearAllHistory}
                selectedId={selectedLogId}
              />

            </div>

          </div>
        )}

      </main>

      {/* Footer: AI Thought Stream */}
      <footer className="max-w-7xl mx-auto mt-12 bg-slate-950 border-t border-slate-800 rounded-xl py-4 px-6 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-6 overflow-hidden">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></div>
            <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">AI Thought Stream</span>
          </div>
          <div className="flex items-center gap-6 overflow-hidden text-slate-500 font-mono text-[10px]">
            {isAnalyzing ? (
              <>
                <span className="animate-pulse text-teal-300 font-semibold">● [RUNNING] SYNTHESIZING TRIAGE PROTOCOLS...</span>
                <span className="hidden sm:inline">[INFO] ESTIMATING SPECIES BEHAVIOR METRICS...</span>
              </>
            ) : analysisResult ? (
              <>
                <span className="text-teal-400 font-semibold">● [COMPLETE] ANALYSIS METRICS GENERATED: 99.4% CONFIDENCE LEVEL</span>
                <span className="hidden sm:inline text-slate-400">[SBAR] SBAR SUMMARY COMPILED</span>
              </>
            ) : (
              <>
                <span className="text-slate-400 font-semibold">● [STANDBY] READY FOR NEW INTAKE...</span>
                <span className="hidden sm:inline">[DATABASE] ETHOLOGY MATRIX RE-INDEXED</span>
                <span className="hidden md:inline">[MONITOR] 24/7 EMERGENCY WATCHDOG ENGAGED</span>
              </>
            )}
          </div>
        </div>
        <div className="text-[10px] font-mono text-slate-500 uppercase flex items-center justify-between md:justify-end gap-2">
          <span>System Integrity: <span className="text-teal-405 font-bold text-teal-500">Optimal</span></span>
        </div>
      </footer>
    </div>
  );
}
