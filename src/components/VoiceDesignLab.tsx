import { useState } from "react";
import { Loader2, Plus, Volume2 } from "lucide-react";
import { BaseGeminiVoice, VoiceCategory, VoiceProfile } from "../types/studio";
import { unlockIOSAudio } from "../utils/audioUtils";
import { AudioPlayer } from "./AudioPlayer";

interface VoiceDesignLabProps {
  onSaveCustomVoice: (voice: VoiceProfile) => void;
  onUseVoiceInStudio: (voice: VoiceProfile) => void;
}

const TIMBRES: Array<{ id: BaseGeminiVoice; label: string; note: string }> = [
  { id: "Kore", label: "Kore", note: "Clear, melodic, warm alto" },
  { id: "Zephyr", label: "Zephyr", note: "Bright, expressive, energetic" },
  { id: "Charon", label: "Charon", note: "Deep, grounded, cinematic baritone" },
  { id: "Puck", label: "Puck", note: "Crisp, articulate, conversational" },
  { id: "Fenrir", label: "Fenrir", note: "Rich, resonant, dramatic gravitas" },
];

export function VoiceDesignLab({ onSaveCustomVoice, onUseVoiceInStudio }: VoiceDesignLabProps) {
  const [voiceName, setVoiceName] = useState("Dadi Maa (Varanasi)");
  const [language, setLanguage] = useState("Hinglish / Hindi");
  const [city, setCity] = useState("Varanasi");
  const [gender, setGender] = useState<"Female" | "Male">("Female");
  const [category, setCategory] = useState<VoiceCategory>("Kids & Bedtime");
  const [baseVoice, setBaseVoice] = useState<BaseGeminiVoice>("Kore");
  const [personaPrompt, setPersonaPrompt] = useState(
    "Gentle 65-year-old grandmother from Varanasi speaking warm, affectionate Hindi-English, unhurried storytelling rhythm with soft nostalgic pauses."
  );
  const [sampleText, setSampleText] = useState(
    "Beta, jab chaand Ganga ke paar chamakta tha, tab har baccha chhat par baith kar ek nayi katha sunta tha."
  );

  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSynthesize = async () => {
    unlockIOSAudio();
    if (!personaPrompt.trim() || !sampleText.trim()) {
      setError("Please describe the voice persona and enter sample text.");
      return;
    }
    setError(null);
    setSavedNotice(null);
    setIsSynthesizing(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sampleText,
          baseVoice,
          style: personaPrompt,
          mode: "voice-design",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Voice design synthesis failed.");
      setAudioBase64(data.audioBase64);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to synthesize custom voice.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  const buildCustomProfile = (): VoiceProfile => ({
    id: `custom-${Date.now()}`,
    name: voiceName.trim() || "Custom Voice",
    regionGroup: "India",
    language: language.trim() || "Hinglish / Hindi",
    accent: `${city.trim() || "Custom"} Designed`,
    city: city.trim() || "Custom",
    gender,
    ageGroup: "Adult",
    category,
    baseVoice,
    stylePrompt: personaPrompt.trim(),
    bio: `Custom designed voice persona: ${personaPrompt.trim()}`,
    sampleText: sampleText.trim(),
  });

  const handleSave = () => {
    const profile = buildCustomProfile();
    onSaveCustomVoice(profile);
    setSavedNotice(`Saved "${profile.name}" to your Voice Library.`);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="pb-6 border-b border-slate-200">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Custom Voice Design
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Create an original Indian or global voice persona from a text description — tune age, regional city accent,
          emotional tone, and pacing, then save it straight to your studio roster.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-6 sm:mt-8 items-start">
        <div className="lg:col-span-7 border border-slate-200 rounded-xl p-4 sm:p-6 bg-white space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="vd-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Voice Name
              </label>
              <input
                id="vd-name"
                type="text"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="vd-city" className="block text-xs font-medium text-slate-700 mb-1.5">
                Region / City Accent
              </label>
              <input
                id="vd-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label htmlFor="vd-lang" className="block text-xs font-medium text-slate-700 mb-1.5">
                Primary Language
              </label>
              <input
                id="vd-lang"
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vd-gender" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Gender
                </label>
                <select
                  id="vd-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "Female" | "Male")}
                  className="w-full h-11 sm:h-10 px-2.5 text-base sm:text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label htmlFor="vd-category" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Style
                </label>
                <select
                  id="vd-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VoiceCategory)}
                  className="w-full h-11 sm:h-10 px-2.5 text-base sm:text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
                >
                  <option value="Storytelling">Storytelling</option>
                  <option value="Audiobook">Audiobook</option>
                  <option value="Conversational">Conversational</option>
                  <option value="Podcast">Podcast</option>
                  <option value="Trailer & Drama">Trailer & Drama</option>
                  <option value="Kids & Bedtime">Kids & Bedtime</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">Base Acoustic Timbre</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {TIMBRES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBaseVoice(t.id)}
                  className={`min-h-[44px] p-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                    baseVoice === t.id
                      ? "border-blue-700 bg-blue-50/40"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900">{t.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{t.note}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="vd-persona" className="block text-xs font-medium text-slate-700 mb-1.5">
              Voice Persona Prompt
            </label>
            <textarea
              id="vd-persona"
              rows={3}
              value={personaPrompt}
              onChange={(e) => setPersonaPrompt(e.target.value)}
              className="w-full p-3 text-base sm:text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="vd-sample" className="block text-xs font-medium text-slate-700 mb-1.5">
              Audition Line
            </label>
            <textarea
              id="vd-sample"
              rows={3}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="w-full p-3 text-base sm:text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSynthesize}
              disabled={isSynthesizing}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSynthesizing ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              {isSynthesizing ? "Generating Voice..." : "Synthesize Custom Voice"}
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Save to Library
            </button>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}
          {savedNotice && <p className="text-xs text-blue-800 font-medium">{savedNotice}</p>}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50">
            <h3 className="text-sm font-semibold text-slate-900">Voice Design Preview</h3>
            <p className="text-xs text-slate-500 mt-1">
              Test your custom vocal prompt before saving or opening it in the Story Studio.
            </p>

            {audioBase64 ? (
              <div className="mt-4 space-y-3">
                <AudioPlayer
                  audioBase64={audioBase64}
                  title={voiceName || "Custom Voice"}
                  subtitle={`${language} · ${city} · ${baseVoice}`}
                  modelUsed="gemini-3.8-flash-tts"
                  autoPlay
                />
                <button
                  type="button"
                  onClick={() => onUseVoiceInStudio(buildCustomProfile())}
                  className="w-full min-h-[44px] py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Save & Use in Story Studio
                </button>
              </div>
            ) : (
              <div className="mt-4 p-8 border border-dashed border-slate-300 rounded-lg text-center bg-white">
                <p className="text-xs text-slate-500">
                  Click “Synthesize Custom Voice” to audition your voice design live.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
