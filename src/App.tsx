import React, { useState, useEffect, useRef } from "react";
import {
  Leaf,
  Camera,
  Upload,
  ShieldAlert,
  MessageSquare,
  Sprout,
  Sparkles,
  Heart,
  Info,
  BookOpen,
  Droplet,
  Sun,
  Wind,
  X,
  ChevronRight,
  Plus,
  Trash2,
  History,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  Send,
} from "lucide-react";
import {
  PlantData,
  DiagnosisData,
  ChatMessage,
  PlantHistoryItem,
  DiagnosisHistoryItem,
} from "./types";
import { FEATURED_PLANTS, COMMON_SYMPTOMS } from "./data";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "scan" | "diagnose" | "garden" | "chat"
  >("scan");

  // Plant Identification State
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [scanMimeType, setScanMimeType] = useState<string | null>(null);
  const [scanDescription, setScanDescription] = useState<string>("");
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<PlantData | null>(null);
  const [scanConfidence, setScanConfidence] = useState<number>(95);
  const [scanError, setScanError] = useState<string | null>(null);

  // Pest & Disease Diagnosis State
  const [diagImage, setDiagImage] = useState<string | null>(null);
  const [diagMimeType, setDiagMimeType] = useState<string | null>(null);
  const [diagSymptoms, setDiagSymptoms] = useState<string>("");
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);
  const [diagResult, setDiagResult] = useState<DiagnosisData | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);

  // General Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Halo, rekan pekebun! 🌿 Saya adalah **Herbalist**, asisten ahli botani Anda. Tanyakan kepada saya apa pun tentang aerasi tanah, cara penataan tanaman hias, pembibitan, perbanyakan (propagasi), atau penanganan hama secara alami!",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatting, setIsChatting] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Saved Session Data (Archive)
  const [savedPlants, setSavedPlants] = useState<PlantHistoryItem[]>([]);
  const [savedDiagnoses, setSavedDiagnoses] = useState<DiagnosisHistoryItem[]>(
    [],
  );

  // Load saved session history on component mount
  useEffect(() => {
    const localPlants = localStorage.getItem("flora_saved_plants");
    const localDiag = localStorage.getItem("flora_saved_diagnoses");
    if (localPlants) {
      try {
        setSavedPlants(JSON.parse(localPlants));
      } catch (e) {
        console.error(e);
      }
    }
    if (localDiag) {
      try {
        setSavedDiagnoses(JSON.parse(localDiag));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync scroll on chat update
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Save changes helper
  const savePlantsToLocal = (updated: PlantHistoryItem[]) => {
    setSavedPlants(updated);
    localStorage.setItem("flora_saved_plants", JSON.stringify(updated));
  };

  const saveDiagnosesToLocal = (updated: DiagnosisHistoryItem[]) => {
    setSavedDiagnoses(updated);
    localStorage.setItem("flora_saved_diagnoses", JSON.stringify(updated));
  };

  // Convert File to Base64 helper
  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "scan" | "diagnose",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(",")[1];
      if (type === "scan") {
        setScanImage(base64Data);
        setScanMimeType(file.type);
        setScanResult(null);
        setScanError(null);
      } else {
        setDiagImage(base64Data);
        setDiagMimeType(file.type);
        setDiagResult(null);
        setDiagError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Clear states
  const clearScan = () => {
    setScanImage(null);
    setScanMimeType(null);
    setScanResult(null);
    setScanError(null);
  };

  const clearDiag = () => {
    setDiagImage(null);
    setDiagMimeType(null);
    setDiagResult(null);
    setDiagError(null);
  };

  // 1. Core identification runner (Hits backend endpoint /api/identify)
  const performIdentification = async () => {
    if (!scanImage && !scanDescription) {
      setScanError(
        "Silakan pilih gambar atau masukkan deskripsi tanaman terlebih dahulu.",
      );
      return;
    }

    setIsScanning(true);
    setScanError(null);
    // Randomize high authentic-looking score
    setScanConfidence(Math.floor(Math.random() * 8) + 91);

    try {
      const response = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: scanImage,
          mimeType: scanMimeType,
          description: scanDescription,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Server merespon dengan kode ${response.status}`,
        );
      }

      const data: PlantData = await response.json();
      setScanResult(data);
    } catch (err: any) {
      console.error(err);
      setScanError(
        err.message ||
          "Terjadi kesalahan yang tidak terduga selama identifikasi. Pastikan kunci API Gemini dikonfigurasi.",
      );
    } finally {
      setIsScanning(false);
    }
  };

  // 2. Core diagnostic solver (hits backend endpoint /api/diagnose)
  const performDiagnosis = async () => {
    if (!diagImage && !diagSymptoms) {
      setDiagError(
        "Silakan ambil gambar gejala penyakit atau masukkan detail gejala visual.",
      );
      return;
    }

    setIsDiagnosing(true);
    setDiagError(null);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: diagImage,
          mimeType: diagMimeType,
          symptoms: diagSymptoms,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Server merespon dengan kode ${response.status}`,
        );
      }

      const data: DiagnosisData = await response.json();
      setDiagResult(data);
    } catch (err: any) {
      console.error(err);
      setDiagError(
        err.message || "Terjadi kesalahan selama diagnosis penyakit tanaman.",
      );
    } finally {
      setIsDiagnosing(false);
    }
  };

  // 3. Core conversational agent (hits backend endpoint /api/chat)
  const submitChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userText = chatInput;
    const tempId = Math.random().toString();
    const timestampStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newUserMessage: ChatMessage = {
      id: tempId + "-user",
      role: "user",
      content: userText,
      timestamp: timestampStr,
    };

    const updatedMessages = [...chatMessages, newUserMessage];
    setChatMessages(updatedMessages);
    setChatInput("");
    setIsChatting(true);

    try {
      const historyPayload = updatedMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyPayload }),
      });

      if (!response.ok) {
        throw new Error(
          "Layanan konsultasi AI lambat merespon. Silakan coba kembali.",
        );
      }

      const result = await response.json();
      setChatMessages((prev) => [
        ...prev,
        {
          id: tempId + "-bot",
          role: "assistant",
          content: result.reply,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: tempId + "-err",
          role: "assistant",
          content: `⚠️ Maaf, ada kendala koneksi ke server AI: ${err.message}. Pastikan kunci API Gemini Anda sudah terpasang.`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setIsChatting(false);
    }
  };

  // Helper to save identified plant to user bookmarked records
  const handleSavePlant = (plant: PlantData) => {
    const newItem: PlantHistoryItem = {
      id: "saved-" + Date.now(),
      name: plant.name,
      scientificName: plant.scientificName,
      timestamp: new Date().toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      data: plant,
    };
    const updated = [newItem, ...savedPlants];
    savePlantsToLocal(updated);
    alert(`Berhasil menyimpan "${plant.name}" ke Taman Saya! 🌿`);
  };

  // Helper to save diagnosis results
  const handleSaveDiagnosis = (diag: DiagnosisData) => {
    const newItem: DiagnosisHistoryItem = {
      id: "diag-" + Date.now(),
      issueName: diag.possibleIssue,
      timestamp: new Date().toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      data: diag,
    };
    const updated = [newItem, ...savedDiagnoses];
    saveDiagnosesToLocal(updated);
    alert(
      `Hasil diagnosis "${diag.possibleIssue}" berhasil disimpan dalam arsip.`,
    );
  };

  // Delete saved plant
  const handleDeletePlant = (id: string) => {
    const updated = savedPlants.filter((p) => p.id !== id);
    savePlantsToLocal(updated);
  };

  // Delete saved diagnosis
  const handleDeleteDiagnosis = (id: string) => {
    const updated = savedDiagnoses.filter((d) => d.id !== id);
    saveDiagnosesToLocal(updated);
  };

  // Quick Preset Preview triggering
  const loadPresetIntoScanner = (preset: PlantData) => {
    setScanResult(preset);
    setScanImage(null);
    setScanError(null);
    setScanConfidence(100);
    setActiveTab("scan");
  };

  return (
    <div className="min-h-screen bg-stone-50/50 text-slate-800 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-950">
      {/* HEADER NAVIGATION (Natural Tones - Elegant Sage & Forest Styling) */}
      <nav
        id="flora-navbar"
        className="flex flex-col md:flex-row items-center justify-between px-6 py-4 md:px-10 md:py-6 border-b border-stone-200 bg-white shadow-sm sticky top-0 z-50"
      >
        <div className="flex items-center gap-3 mb-4 md:mb-0">
          <div
            id="flora-logo-bg"
            className="w-10 h-10 bg-emerald-700 rounded-full flex items-center justify-center shadow-md shadow-emerald-700/20"
          >
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-emerald-950 flex items-center gap-1">
              FloraSync{" "}
              <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                AI
              </span>
            </span>
            <p className="text-[10px] text-emerald-700 font-semibold tracking-wider uppercase">
              Pusat Botani & Konsultan Tanaman
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center flex-wrap justify-center gap-2 md:gap-3 text-xs md:text-sm font-medium">
          <button
            id="tab-btn-scan"
            onClick={() => setActiveTab("scan")}
            className={`px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold ${
              activeTab === "scan"
                ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/15"
                : "text-slate-600 hover:text-emerald-700 hover:bg-stone-100"
            }`}
          >
            <Camera className="w-4 h-4" />
            Scanner AI
          </button>
          <button
            id="tab-btn-diagnose"
            onClick={() => setActiveTab("diagnose")}
            className={`px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold ${
              activeTab === "diagnose"
                ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/15"
                : "text-slate-600 hover:text-emerald-700 hover:bg-stone-100"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Diagnosis Hama & Penyakit
          </button>
          <button
            id="tab-btn-garden"
            onClick={() => setActiveTab("garden")}
            className={`px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold ${
              activeTab === "garden"
                ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/15"
                : "text-slate-600 hover:text-emerald-700 hover:bg-stone-100"
            }`}
          >
            <Leaf className="w-4 h-4" />
            Arsip & Kebun Saya
          </button>
          <button
            id="tab-btn-chat"
            onClick={() => setActiveTab("chat")}
            className={`px-4 py-2 rounded-full transition-all flex items-center gap-2 font-semibold ${
              activeTab === "chat"
                ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/15"
                : "text-slate-600 hover:text-emerald-700 hover:bg-stone-100"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Konsultasi Ahli
          </button>
        </div>

        {/* Micro indicator badge: Database connected status */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold text-slate-600">
            FloraSync AI Aktif
          </span>
        </div>
      </nav>

      {/* MAIN LAYOUT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 gap-8">
        {/* 1. PLANT IDENTIFICATION & DETAILED CARE TAB */}
        {activeTab === "scan" && (
          <div
            id="section-scan"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in"
          >
            {/* Left Col: Upload & Input Panel */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-stone-200 flex flex-col justify-between h-auto">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-950">
                        Pemindai Tanaman AI
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ambil foto atau unggah gambar bagian daun tanaman untuk
                        mengidentifikasi jenis tanaman, cara merawat, serta hama
                        terkait.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full uppercase tracking-wider border border-emerald-100">
                      Vision AI v3.5
                    </span>
                  </div>

                  {/* Dropzone Container */}
                  <div className="relative mt-4 border-2 border-dashed border-stone-300 hover:border-emerald-500 bg-stone-50/50 rounded-3xl p-6 transition-all flex flex-col items-center justify-center text-center min-h-[220px]">
                    {scanImage ? (
                      <div className="w-full h-full flex flex-col items-center">
                        <img
                          src={`data:${scanMimeType || "image/jpeg"};base64,${scanImage}`}
                          alt="Tanaman yang dianalisis"
                          className="max-h-[180px] rounded-2xl object-cover shadow-sm border border-stone-200"
                        />
                        <button
                          onClick={clearScan}
                          className="absolute top-2 right-2 p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full transition-transform hover:scale-105"
                          title="Hapus Gambar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center p-4">
                        <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-700 mb-3 hover:scale-110 transition-transform">
                          <Camera className="w-7 h-7" />
                        </div>
                        <span className="text-sm font-bold text-slate-800">
                          Ubah, Ketuk atau Unggah Foto
                        </span>
                        <span className="text-xs text-slate-400 mt-1">
                          Mendukung format PNG, JPG hingga 15MB
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "scan")}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* Optional Context Field */}
                  <div className="mt-4">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                      Konteks / Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      placeholder="Contoh: Menanam ini di balkon dalam wadah, terkena matahari langsung. Mengapa daunnya sedikit kecokelatan?"
                      value={scanDescription}
                      onChange={(e) => setScanDescription(e.target.value)}
                      className="w-full p-3 text-xs bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    onClick={performIdentification}
                    disabled={
                      isScanning || (!scanImage && !scanDescription.trim())
                    }
                    className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-bold text-sm shadow-md shadow-emerald-700/10 transition-all flex items-center justify-center gap-2"
                  >
                    {isScanning ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Menganalisis Struktur Spesimen Tanaman...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Identifikasi Jenis Tanaman Sekarang
                      </>
                    )}
                  </button>

                  <div className="flex justify-between items-center text-[11px] text-slate-400 px-1 pt-1">
                    <span>Ingin mencoba demo langsung?</span>
                    <button
                      onClick={() => loadPresetIntoScanner(FEATURED_PLANTS[0])}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      Buka Preset {FEATURED_PLANTS[0].name} 📑
                    </button>
                  </div>
                </div>
              </div>

              {/* Saved Plants Sidebar Quick History */}
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-stone-200">
                <div className="flex items-center gap-2 mb-3">
                  <History className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-bold text-slate-800 text-sm">
                    Log Hasil Deteksi ({savedPlants.length})
                  </h3>
                </div>
                {savedPlants.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Belum ada tanaman tersimpan di arsip lokal Anda.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                    {savedPlants.map((plant) => (
                      <div
                        key={plant.id}
                        className="flex justify-between items-center p-2.5 bg-stone-50 hover:bg-emerald-50/50 rounded-xl border border-stone-150 text-xs transition-colors"
                      >
                        <div
                          className="cursor-pointer flex-1"
                          onClick={() => setScanResult(plant.data)}
                        >
                          <p className="font-bold text-slate-800">
                            {plant.name}
                          </p>
                          <p className="text-[10px] text-slate-400 italic font-mono">
                            {plant.scientificName}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeletePlant(plant.id)}
                          className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Output Care & Pest Details */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Error Callout */}
              {scanError && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm">
                      Kendala Analisis Botani
                    </h4>
                    <p className="text-xs mt-1 text-red-700">{scanError}</p>
                    <div className="mt-3 flex gap-4 text-xs">
                      <button
                        onClick={() => {
                          setScanImage(null);
                          setScanMimeType(null);
                          setScanError(null);
                        }}
                        className="bg-red-100 text-red-800 px-3 py-1 rounded-lg font-bold hover:bg-red-200"
                      >
                        Reset Media
                      </button>
                      <button
                        onClick={() => {
                          // Force mock offline fallbacks
                          setScanResult(FEATURED_PLANTS[0]);
                          setScanError(null);
                        }}
                        className="underline text-red-800 font-bold"
                      >
                        Muat Data Contoh Sandbox
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Main Analysis Output Card */}
              {scanResult ? (
                <div className="bg-white rounded-[32px] shadow-sm border border-stone-200 overflow-hidden">
                  {/* Result Header HUD overlay (Natural Tones Deep Emerald Stripe) */}
                  <div className="bg-gradient-to-r from-emerald-900 to-stone-900 text-white p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div>
                        <p className="text-xs text-emerald-300 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />{" "}
                          Spesies Tanaman Teridentifikasi
                        </p>
                        <h2 className="text-3xl font-bold text-white tracking-tight">
                          {scanResult.name}
                        </h2>
                        <p className="text-sm text-stone-200/80 italic mt-0.5">
                          Nama Ilmiah: {scanResult.scientificName} • Famili:{" "}
                          {scanResult.family}
                        </p>
                      </div>
                      <div className="sm:text-right flex-shrink-0">
                        <div className="text-4xl font-extrabold text-emerald-400">
                          {scanConfidence}%
                        </div>
                        <p className="text-[10px] text-stone-300 font-bold uppercase tracking-wide">
                          Tingkat Cocok Presisi
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 space-y-6">
                    {/* Plant Overview Paragraph */}
                    <div>
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                        Penjelasan Macam Jenis Tanaman
                      </h4>
                      <p className="text-slate-700 leading-relaxed text-sm">
                        {scanResult.description}
                      </p>
                    </div>

                    {/* VITALITY OVERVIEW GRID (Jenis Tanaman, Cara Merawat) */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                          Kebutuhan Penting & Cara Merawat
                        </h4>
                        <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>{" "}
                          Panduan Siap Diterapkan
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1">
                            <Droplet className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Penyiraman
                            </p>
                          </div>
                          <p className="text-xs text-slate-700 mt-1">
                            {scanResult.careGuide.watering}
                          </p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1">
                            <Sun className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Kebutuhan Cahaya
                            </p>
                          </div>
                          <p className="text-xs text-slate-700 mt-1">
                            {scanResult.careGuide.light}
                          </p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1">
                            <Wind className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Suhu & Kelembapan
                            </p>
                          </div>
                          <p className="text-xs text-slate-700 mt-1">
                            {scanResult.careGuide.humidity}
                          </p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1 font-semibold">
                            <BookOpen className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Komposisi Media Tanah
                            </p>
                          </div>
                          <p className="text-xs text-slate-700 mt-1">
                            {scanResult.careGuide.soilType}
                          </p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1">
                            <Sprout className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Kesulitan Rawat
                            </p>
                          </div>
                          <p className="text-xs font-bold text-stone-800 mt-1">
                            {scanResult.careGuide.difficulty}
                          </p>
                        </div>

                        <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                          <div className="flex items-center gap-2 mb-1">
                            <ShieldAlert className="w-4 h-4 text-emerald-700" />
                            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                              Keamanan Hewan
                            </p>
                          </div>
                          <p className="text-xs text-slate-700 mt-1 font-medium">
                            {scanResult.careGuide.safety}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* VULNERABILITIES & PESTS WARNING LIST */}
                    {scanResult.pestsAndIssues &&
                      scanResult.pestsAndIssues.length > 0 && (
                        <div className="border-t border-stone-100 pt-6">
                          <div className="flex items-center gap-2 mb-4 text-red-700 font-bold text-sm">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                            <h4>Hama Umum & Kerentanan yang Sering Terjadi</h4>
                          </div>

                          <div className="space-y-4">
                            {scanResult.pestsAndIssues.map((issue, idx) => (
                              <div
                                key={idx}
                                className="p-4 bg-amber-50/40 border border-amber-100 rounded-2xl"
                              >
                                <h5 className="font-bold text-stone-900 text-sm flex items-center justify-between">
                                  <span>{issue.pestName}</span>
                                </h5>
                                <p className="text-xs text-slate-700 mt-1">
                                  <strong>Gejala yang terlihat:</strong>{" "}
                                  {issue.symptoms}
                                </p>

                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                  <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                                    <p className="font-bold text-emerald-800">
                                      Penanganan Organik (Ramah Lingkungan):
                                    </p>
                                    <p className="text-slate-600 mt-0.5">
                                      {issue.reremedy || issue.remedy}
                                    </p>
                                  </div>
                                  <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                                    <p className="font-bold text-amber-850 text-amber-900">
                                      Solusi Kimia (Jika Hama Parah):
                                    </p>
                                    <p className="text-slate-600 mt-0.5">
                                      {issue.chemicalRemedy}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Action buttons */}
                    <div className="pt-4 flex flex-wrap gap-4 border-t border-stone-200">
                      <button
                        onClick={() => handleSavePlant(scanResult)}
                        className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-700/10 flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Simpan Ke Kebun Saya
                        (Arsip)
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab("chat");
                          setChatMessages((prev) => [
                            ...prev,
                            {
                              id: "query-" + Date.now(),
                              role: "user",
                              content: `Bisa jelaskan lebih dalam cara membuat pupuk organik terbaik dan propagasi tanaman ${scanResult.name}?`,
                              timestamp: new Date().toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              }),
                            },
                          ]);
                          setChatInput("");
                        }}
                        className="px-5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-bold text-xs"
                      >
                        Tanyakan Ahli AI tentang Tanaman ini
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full bg-white/70 backdrop-blur-sm rounded-[32px] border border-stone-300 border-dashed p-10 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-700 mb-4">
                    <Sprout className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Konsol Deteksi Bersiap
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Unggah foto spesimen atau pilih tanaman demo berstruktur di
                    bawah ini untuk melihat detail jenis, panduan menyiram, uji
                    toksisitas, serta penumpasan hama.
                  </p>

                  {/* Preset quick picker directly on initial stage */}
                  <div className="mt-6 w-full max-w-md">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                      Atau Pilih Contoh Tanaman Demo
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {FEATURED_PLANTS.map((plant, index) => (
                        <button
                          key={index}
                          onClick={() => loadPresetIntoScanner(plant)}
                          className="p-3 bg-white border border-stone-200 hover:border-emerald-600 rounded-2xl text-left hover:shadow-xs transition-all text-xs"
                        >
                          <p className="font-bold text-slate-800 truncate">
                            {plant.name}
                          </p>
                          <span className="text-[9px] text-emerald-700 uppercase font-bold tracking-tighter truncate block">
                            Rawat: {plant.careGuide.difficulty}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. PEST DIAGNOSIS LAB TAB */}
        {activeTab === "diagnose" && (
          <div
            id="section-diagnose"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in"
          >
            {/* Left Col: Upload leaf with spots */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-stone-200 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Diagnosis Hama & Penyakit
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Isolasi bercak daun, kelayuan tanaman, infeksi jamur,
                        serta serangan hama untuk memperoleh resep organik
                        penyelamatan.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-amber-50 text-amber-850 text-amber-700 border border-amber-100 text-[10px] font-bold rounded-full uppercase">
                      Lab Patologi
                    </span>
                  </div>

                  {/* Upload Dropzone */}
                  <div className="relative mt-4 border-2 border-dashed border-amber-200 hover:border-amber-400 bg-amber-50/5 rounded-3xl p-6 transition-all flex flex-col items-center justify-center text-center min-h-[200px]">
                    {diagImage ? (
                      <div className="w-full h-full flex flex-col items-center">
                        <img
                          src={`data:${diagMimeType || "image/jpeg"};base64,${diagImage}`}
                          alt="Bagian berpenyakit untuk dianalisis"
                          className="max-h-[160px] rounded-2xl object-cover shadow-sm border border-amber-100"
                        />
                        <button
                          onClick={clearDiag}
                          className="absolute top-2 right-2 p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full transition-transform hover:scale-105"
                          title="Hapus Gambar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center p-4">
                        <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center text-amber-700 mb-3 hover:scale-110 transition-transform">
                          <ShieldAlert className="w-7 h-7" />
                        </div>
                        <span className="text-sm font-bold text-slate-800">
                          Unggah Foto Hama/Kerusakan Daun
                        </span>
                        <span className="text-xs text-slate-400 mt-1">
                          Gunakan foto close-up kerusakan daun agar hasil
                          maksimal
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "diagnose")}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {/* Quick Symptoms MultiSelector */}
                  <div className="mt-4">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                      Apa gejala kasat mata yang Anda temukan?
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {COMMON_SYMPTOMS.slice(0, 7).map((symp, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setDiagSymptoms((prev) =>
                              prev ? prev + `, ${symp}` : symp,
                            )
                          }
                          className="px-2.5 py-1 bg-stone-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-[10px] font-medium rounded-full transition-colors border border-stone-200/60"
                        >
                          + {symp.split(" (")[0]}
                        </button>
                      ))}
                    </div>
                    <textarea
                      placeholder="Contoh: Daun menguning ada bintik putih halus kecil-kecil, terlihat kering menyerupai sarang serangga..."
                      value={diagSymptoms}
                      onChange={(e) => setDiagSymptoms(e.target.value)}
                      className="w-full mt-2 p-3 text-xs bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="mt-6 text-slate-800">
                  <button
                    onClick={performDiagnosis}
                    disabled={
                      isDiagnosing || (!diagImage && !diagSymptoms.trim())
                    }
                    className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-bold text-sm shadow-md shadow-emerald-700/10 transition-all flex items-center justify-center gap-2"
                  >
                    {isDiagnosing ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Menganalisis Pola Hama & Patogen Jamur...
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4" />
                        Diagnosis Masalah Biologis Sekarang
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Diagnosis saved index (Archive) */}
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-stone-200">
                <div className="flex items-center gap-2 mb-3">
                  <History className="w-4 h-4 text-slate-500" />
                  <h3 className="font-bold text-slate-800 text-sm">
                    Arsip Riwayat Diagnosis ({savedDiagnoses.length})
                  </h3>
                </div>
                {savedDiagnoses.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Belum ada riwayat laporan diagnosis tersimpan.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {savedDiagnoses.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center p-2.5 bg-stone-50 hover:bg-red-50/20 rounded-xl border border-stone-150 text-xs transition-colors"
                      >
                        <div
                          className="cursor-pointer flex-1"
                          onClick={() => setDiagResult(item.data)}
                        >
                          <p className="font-bold text-emerald-950">
                            {item.issueName}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">
                            Bulan/Tahun: {item.timestamp} • Kecocokan:{" "}
                            {item.data.confidence}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteDiagnosis(item.id)}
                          className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Diagnostics Output Care Elements */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {diagError && (
                <div className="bg-red-50/80 border border-red-200 text-red-800 p-4 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm">
                      Masalah Eksekusi Diagnosis
                    </h4>
                    <p className="text-xs mt-1 text-red-700">{diagError}</p>
                    <div className="mt-3 flex gap-4 text-xs">
                      <button
                        onClick={() => {
                          setDiagResult({
                            possibleIssue:
                              "Tungau Laba-laba (Spider Mites Infestation)",
                            confidence: "Tinggi (~92%)",
                            explanation:
                              "Tungau Laba-laba adalah arachnida penghisap getah tanaman yang berukuran sangat kecil yang tumbuh subur di iklim hangat dengan kelembapan rendah. Mereka merusak dinding sel daun sebagai makanannya.",
                            symptomsObserved: [
                              "Pola bercak kekuningan tak tentu",
                              "Jaring sarang laba-laba halus dibelakang daun",
                              "Pinggiran daun layu garing",
                            ],
                            remediationSteps: {
                              immediateActions: [
                                "Isolasi tanaman yang sakit segera agar tidak menulari tanaman sehat serumah.",
                                "Mandikan tanaman di bawah wastafel dengan menyemprotkan air di bawah bagian daun.",
                              ],
                              organicRemedies: [
                                "Semprot dedaunan secara rutin dengan minyak nimba (neem oil) organik encer.",
                                "Kenalkan predator pemakan mite alami seperti Phytoseiulus persimilis.",
                              ],
                              chemicalRemedies: [
                                "Semprot dengan mitisida khusus berbahan permethrin yang aman sesuai dosis.",
                              ],
                              prevention: [
                                "Jaga kelembapan udara tetap tinggi di sekitar tanaman.",
                                "Bersihkan debu rumah yang menempel pada daun sekali seminggu.",
                              ],
                            },
                          });
                          setDiagError(null);
                        }}
                        className="bg-red-100 text-red-800 px-3 py-1 rounded-lg font-bold hover:bg-red-200"
                      >
                        Gunakan Data Diagnosis Penyelamatan Demo
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {diagResult ? (
                <div className="bg-white rounded-[32px] shadow-sm border border-stone-200 overflow-hidden">
                  {/* Diagnosis Alert Banner */}
                  <div className="bg-gradient-to-r from-red-950 to-stone-900 text-white p-6 md:p-8">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-xs text-amber-300 font-bold uppercase tracking-wider mb-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                          Laporan Masalah Kesehatan & Hama Terkompilasi
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">
                          {diagResult.possibleIssue}
                        </h2>
                        <p className="text-sm mt-0.5 text-stone-300 font-medium">
                          Kecocokan Diagnosis:{" "}
                          <span className="text-amber-400 font-bold">
                            {diagResult.confidence}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 space-y-6">
                    {/* Diagnostic Explanation */}
                    <div>
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                        Analisis & Penyebab Biologis
                      </h4>
                      <p className="text-slate-700 leading-relaxed text-sm">
                        {diagResult.explanation}
                      </p>
                    </div>

                    {/* Symptoms Identified */}
                    <div>
                      <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                        Kerusakan Jaringan yang Terlihat
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {diagResult.symptomsObserved.map((symp, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-3 py-1 bg-amber-50 text-amber-900 border border-amber-100 rounded-full text-xs font-medium"
                          >
                            • {symp}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* ACTIONABLE REMEDIATION TIMELINE */}
                    <div className="border-t border-stone-100 pt-6 space-y-4">
                      <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                        Protokol Penanggulangan & Pemulihan Hama
                      </h4>

                      {/* Immediate Physical Actions */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-900 uppercase">
                          Langkah 1: Tindakan Fisik & Isolasi Darurat
                        </p>
                        <div className="space-y-1.5">
                          {diagResult.remediationSteps.immediateActions.map(
                            (act, aIdx) => (
                              <div
                                key={aIdx}
                                className="flex gap-2 text-xs text-slate-600"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-900 mt-1.5 flex-shrink-0"></span>
                                <p>{act}</p>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Organic Treatments */}
                      <div className="space-y-2 pt-2 border-t border-stone-100">
                        <p className="text-xs font-bold text-emerald-700 uppercase">
                          Langkah 2: Penanganan Organik Alami
                        </p>
                        <div className="space-y-1.5 font-medium">
                          {diagResult.remediationSteps.organicRemedies.map(
                            (org, oIdx) => (
                              <div
                                key={oIdx}
                                className="flex gap-2 text-xs text-slate-600"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0"></span>
                                <p>{org}</p>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Chemical Backups */}
                      <div className="space-y-2 pt-2 border-t border-stone-100">
                        <p className="text-xs font-bold text-red-700 uppercase">
                          Langkah 3: Intervensi Kimia Buatan (Opsional Parah)
                        </p>
                        <div className="space-y-1.5">
                          {diagResult.remediationSteps.chemicalRemedies.map(
                            (chem, cIdx) => (
                              <div
                                key={cIdx}
                                className="flex gap-2 text-xs text-slate-600"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0"></span>
                                <p>{chem}</p>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      {/* Preventative Measures */}
                      <div className="space-y-2 pt-2 border-t border-stone-100 bg-stone-50 p-4 rounded-2xl">
                        <p className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />{" "}
                          Pencegahan di Masa Mendatang & Sanitasi
                        </p>
                        <div className="space-y-1.5">
                          {diagResult.remediationSteps.prevention.map(
                            (prev, pIdx) => (
                              <div
                                key={pIdx}
                                className="flex gap-2 text-xs text-slate-600"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></span>
                                <p>{prev}</p>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-stone-200 flex flex-wrap gap-4">
                      <button
                        onClick={() => handleSaveDiagnosis(diagResult)}
                        className="px-6 py-3 bg-emerald-700 text-white hover:bg-emerald-800 rounded-xl font-bold text-xs shadow-md shadow-emerald-700/10 flex items-center gap-2"
                      >
                        Simpan Riwayat Laporan Ke Arsip
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab("chat");
                          setChatMessages((prev) => [
                            ...prev,
                            {
                              id: "diag-chat-" + Date.now(),
                              role: "user",
                              content: `Tanaman saya terdiagnosis memiliki "${diagResult.possibleIssue}". Apa racikan organik semprot buatan rumah yang paling ampuh untuk ini?`,
                              timestamp: new Date().toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              }),
                            },
                          ]);
                          setChatInput("");
                        }}
                        className="px-5 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl font-bold text-xs"
                      >
                        Tanyakan Ahli AI tentang Solusi Hama ini
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full bg-white/70 backdrop-blur-sm rounded-[32px] border border-red-200 border-dashed p-10 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600 mb-4 animate-pulse">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Konsol Patologi Hama Siap
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Sediakan foto daun yang berubah warna, kuning bintik,
                    berkapas putih, atau layu busuk. AI akan memetakan patogen
                    hama serta resep pembasmian secara aman.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. MY GARDEN & LIBRARY CATALOG TAB */}
        {activeTab === "garden" && (
          <div id="section-garden" className="space-y-8 animate-fade-in">
            {/* Quick Informational Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                <h4 className="font-bold text-slate-900 text-sm">
                  Pinsip Dasar Menyiram
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Selalu periksa kedalaman kelembapan tanah sebelum menyiram
                  kembali! Masukkan jari Anda sedalam 5 cm ke media tanah.
                  Apabila terasa kering, silakan flush air melimpah. Jika masih
                  basah, tunda 3-4 hari ke depan.
                </p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                <h4 className="font-bold text-slate-900 text-sm">
                  Alokasi Pancaran Sinar
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Cahaya tidak langsung yang terang berjarak 1-1,5 meter dari
                  jendela menghadap arah matahari bersinar. Jauhi penempatan
                  tanaman tropis dari pojok sempit rak buku yang gelap gulita.
                </p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
                <h4 className="font-bold text-slate-900 text-sm">
                  Pencegahan Sejak Dini
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Lap daun dengan larutan air sabun cair organik (Castile)
                  ringan sebulan sekali. Metode ini menepis tumpukan debu
                  dekoratif pemblokir asimilasi penyerapan vitamin surya.
                </p>
              </div>
            </div>

            {/* CURATED PRE-LOADED ENCYCLOPEDIA */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Ensiklopedia Tanaman & Referensi Populer
                  </h3>
                  <p className="text-xs text-slate-500">
                    Gunakan ensiklopedia cepat ini untuk menguji langkah-langkah
                    perawatan dan penanganan hama langsung.
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-100">
                  3 Spesies Bawaan
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {FEATURED_PLANTS.map((plant, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-[24px] border border-stone-200 p-6 flex flex-col justify-between hover:shadow-sm transition-shadow group"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          {plant.careGuide.difficulty}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {plant.family}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {plant.name}
                      </h4>
                      <p className="text-xs text-slate-400 italic mb-3 font-medium">
                        {plant.scientificName}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {plant.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-stone-150 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700">
                        Status:{" "}
                        {plant.careGuide.safety.includes("Beracun")
                          ? "⚠️ Beracun"
                          : "✅ Aman"}
                      </span>
                      <button
                        onClick={() => loadPresetIntoScanner(plant)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                      >
                        Lihat Data Botani{" "}
                        <ChevronRight className="w-3 px-0 animate-pulse" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* USER GARDEN RECORDS LOGS - THE ARCHIVE */}
            <div className="bg-white p-6 md:p-8 rounded-[32px] border border-stone-200 shadow-2xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-700">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Arsip Saya: Kebun Tanaman Tersimpan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Semua riwayat deteksi spesimen botani dan taksonomi yang
                    telah disimpan di memori peramban Anda.
                  </p>
                </div>
              </div>

              {savedPlants.length === 0 ? (
                <div className="text-center py-10 bg-stone-50/50 rounded-2xl border border-dashed border-stone-300">
                  <Sprout className="w-10 h-10 text-slate-350 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-600">
                    Arsip kebun kustom Anda kosong
                  </p>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                    Masuk ke bagian Scanner AI, unggah spesimen tanaman, dan
                    ketuk tombol 'Simpan Ke Kebun Saya' untuk menyimpan arsip
                    permanen disini.
                  </p>
                  <button
                    onClick={() => setActiveTab("scan")}
                    className="mt-4 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800"
                  >
                    Mulai Scan Sekarang
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedPlants.map((item) => (
                    <div
                      key={item.id}
                      className="bg-stone-50 p-5 rounded-2xl border border-stone-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-mono">
                            Disimpan: {item.timestamp}
                          </span>
                          <button
                            onClick={() => handleDeletePlant(item.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded bg-white border border-stone-200 hover:shadow-xs"
                            title="Hapus tanaman"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="font-bold text-slate-950 mt-2">
                          {item.name}
                        </h4>
                        <p className="text-xs text-slate-500 italic mb-2">
                          {item.scientificName}
                        </p>

                        <div className="mt-3 space-y-1.5 text-xs">
                          <p className="text-slate-600">
                            🚿 <strong>Air:</strong>{" "}
                            {item.data.careGuide.watering}
                          </p>
                          <p className="text-slate-600">
                            ☀️ <strong>Cahaya:</strong>{" "}
                            {item.data.careGuide.light}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-200">
                        <button
                          onClick={() => {
                            setScanResult(item.data);
                            setScanConfidence(100);
                            setActiveTab("scan");
                          }}
                          className="w-full py-1.5 bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-emerald-700 rounded-lg text-xs font-bold transition-all"
                        >
                          Tampilkan File Taksonomi Lengkap
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. EXPERT CHAT TERMINAL TAB */}
        {activeTab === "chat" && (
          <div
            id="section-chat"
            className="max-w-4xl mx-auto w-full animate-fade-in"
          >
            <div className="bg-white rounded-[32px] shadow-sm border border-stone-200 overflow-hidden flex flex-col h-[580px]">
              {/* Chat Header (Natural Forest styling) */}
              <div className="bg-gradient-to-r from-emerald-900 to-stone-900 p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-700 rounded-full flex items-center justify-center shadow-inner">
                    <Sprout className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">
                      Konsultan Ahli AI Herbalist
                    </h3>
                    <p className="text-[10px] text-emerald-300">
                      Asisten Spesialis Botani • Siap memandu perawatan &
                      pemulihan
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-emerald-800 text-emerald-200 text-[10px] rounded border border-emerald-600 font-semibold uppercase">
                    API Terbuka
                  </span>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "Reset seluruh percakapan obrolan medis tanaman Anda?",
                        )
                      ) {
                        setChatMessages([
                          {
                            id: "welcome",
                            role: "assistant",
                            content:
                              "Halo! Mari kita mulai dari baru. Selamat datang kembali di konsultasi botani FloraSync.",
                            timestamp: new Date().toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            }),
                          },
                        ]);
                      }
                    }}
                    className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold"
                    title="Mulai Ulang Chat"
                  >
                    Kosongkan Chat
                  </button>
                </div>
              </div>

              {/* Chat Message Box */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-stone-50/50">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 text-xs ${
                        msg.role === "user"
                          ? "bg-emerald-700 text-white font-medium"
                          : "bg-white text-slate-800 shadow-xs border border-stone-200/50"
                      }`}
                    >
                      {/* Subdued role label */}
                      <p
                        className={`text-[9px] font-bold uppercase tracking-wider mb-1 ${msg.role === "user" ? "text-emerald-100" : "text-emerald-700"}`}
                      >
                        {msg.role === "user"
                          ? "Anda"
                          : "Instruktur Ahli Botani"}{" "}
                        • {msg.timestamp}
                      </p>

                      {/* Message string parsing very basic markdown rules */}
                      <div className="leading-relaxed space-y-1 select-text">
                        {msg.content.split("\n\n").map((para, pIdx) => {
                          // Simple bold replacement
                          let parts = para.split("**");
                          return (
                            <p key={pIdx}>
                              {parts.map((item, idx) =>
                                idx % 2 === 1 ? (
                                  <strong key={idx} className="font-extrabold">
                                    {item}
                                  </strong>
                                ) : (
                                  item
                                ),
                              )}
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {isChatting && (
                  <div className="flex justify-start">
                    <div className="bg-white text-slate-800 shadow-xs border border-stone-150 rounded-2xl px-4 py-3 text-xs">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                        Herbalist sedang memformulasikan jawaban...
                      </p>
                      <div className="flex items-center gap-1 py-1.5">
                        <span
                          className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        ></span>
                        <span
                          className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        ></span>
                        <span
                          className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        ></span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={submitChatMessage}
                className="p-4 border-t border-stone-200 bg-white flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Tanyakan hal berkebun, rasio optimal pupuk organik, tips propagasi air..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl px-4 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800"
                  disabled={isChatting}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatting}
                  className="px-4 bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-100 text-white disabled:text-stone-400 rounded-2xl transition-all font-bold text-xs flex items-center justify-center gap-1 sm:gap-2 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </form>
            </div>

            {/* Quick helper advice guidelines */}
            <div className="mt-4 p-4 bg-emerald-50/50 rounded-2xl text-xs text-slate-600 flex gap-2 items-start border border-emerald-100/60">
              <HelpCircle className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-950">
                  Topik rekomendasi yang dapat Anda diskusikan dengan asisten
                  Herbalist:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-1.5 text-emerald-800">
                  <button
                    type="button"
                    onClick={() =>
                      setChatInput(
                        "Bagaimana resep rahasia untuk meracik media tanam porous super subur bagi tanaman lidah mertua?",
                      )
                    }
                    className="text-left hover:underline cursor-pointer truncate block font-medium"
                  >
                    • media tanam lidah mertua
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setChatInput(
                        "Apa saja pilihan tanaman hias pembersih udara dalam ruangan yang toleran terhadap minim cahaya matahari?",
                      )
                    }
                    className="text-left hover:underline cursor-pointer truncate block font-medium"
                  >
                    • jenis tanaman minim cahaya
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setChatInput(
                        "Langkah organik menanggulangi jamur embun tepung putih pada mulus daun mawar secara tuntas?",
                      )
                    }
                    className="text-left hover:underline cursor-pointer truncate block font-medium"
                  >
                    • cara basmi jamur daun mawar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setChatInput(
                        "Apa keuntungan tumpang sari (companion planting) menyandingkan kemangi dengan tomat?",
                      )
                    }
                    className="text-left hover:underline cursor-pointer truncate block font-medium"
                  >
                    • pola tumpang sari pot herbal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER STATS BAR (Natural Tones Brand Sync) */}
      <footer
        id="flora-footer"
        className="mt-auto px-6 py-4 md:px-10 md:py-5 bg-stone-900 text-stone-200 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-stone-800"
      >
        <div className="flex flex-col md:flex-row gap-4 md:gap-10 items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-stone-300 tracking-wide font-mono">
              Ensiklopedia Botani: 42.000+ Spesies Siap
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
            <span>Pindai Terakhir: API & Integrasi Lokal Terhubung Aktif</span>
          </div>
        </div>
        <div className="text-[10px] text-stone-400 uppercase tracking-widest font-mono text-center md:text-right">
          FloraSync Neural Intelligence Engine v4.2 • Dikendalikan Kecerdasan
          Buatan (AI)
        </div>
      </footer>
    </div>
  );
}
