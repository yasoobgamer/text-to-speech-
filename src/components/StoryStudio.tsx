import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, Play, Share2, Square, Volume2, Wand2 } from "lucide-react";
import { STORY_TEMPLATES } from "../data/voices";
import { StoryProject, StoryTemplate, VoiceProfile } from "../types/studio";
import { base64ToBlobUrl, unlockIOSAudio } from "../utils/audioUtils";
import { AudioPlayer } from "./AudioPlayer";
import { PWAInstallButton } from "./PWAInstallButton";
import { ShareModal } from "./ShareModal";

interface StoryStudioProps {
  voices: VoiceProfile[];
  selectedVoiceA: VoiceProfile;
  selectedVoiceB: VoiceProfile;
  mode: "single" | "dual";
  onModeChange: (mode: "single" | "dual") => void;
  title: string;
  onTitleChange: (val: string) => void;
  script: string;
  onScriptChange: (val: string) => void;
  deliveryNote: string;
  onDeliveryNoteChange: (val: string) => void;
  language: string;
  onLanguageChange: (val: string) => void;
  speakerAName: string;
  onSpeakerANameChange: (val: string) => void;
  speakerBName: string;
  onSpeakerBNameChange: (val: string) => void;
  onOpenVoiceLibrary: () => void;
  onLoadTemplate: (tpl: StoryTemplate) => void;
  onAudioGenerated: (project: StoryProject) => void;
}

const GENRES = [
  "Modern Drama",
  "Mythology & Folklore",
  "Thriller & Mystery",
  "Podcast Dialogue",
  "Literary Fiction",
  "Bedtime & Kids",
  "Historical Epic",
  "Motivation & Poetry",
];

const LANGUAGES = [
  "Hinglish (Hindi + English)",
  "Hindi (Devanagari / Roman)",
  "Indian English",
  "Tamil",
  "Telugu",
  "Bengali",
  "Marathi",
  "Gujarati",
  "Punjabi",
  "Kannada",
  "Malayalam",
  "Urdu",
  "Global English",
];

const TONES = [
  "Warm & Cinematic",
  "Suspenseful & Gripping",
  "Candid & Conversational",
  "Poetic & Calm",
  "Playful & Expressive",
  "Authoritative Documentary",
];

export function StoryStudio({
  voices,
  selectedVoiceA,
  selectedVoiceB,
  mode,
  onModeChange,
  title,
  onTitleChange,
  script,
  onScriptChange,
  deliveryNote,
  onDeliveryNoteChange,
  language,
  onLanguageChange,
  speakerAName,
  onSpeakerANameChange,
  speakerBName,
  onSpeakerBNameChange,
  onOpenVoiceLibrary,
  onLoadTemplate,
  onAudioGenerated,
}: StoryStudioProps) {
  const studioRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [topic, setTopic] = useState(
    "A midnight train conversation between two strangers traveling from Mumbai to Pune during heavy monsoon rain."
  );
  const [genre, setGenre] = useState("Modern Drama");
  const [tone, setTone] = useState("Warm & Cinematic");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");

  const [isWriting, setIsWriting] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);

  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [generatedAudio, setGeneratedAudio] = useState<{
    audioBase64: string;
    modelUsed: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const [heroPreviewingId, setHeroPreviewingId] = useState<string | null>(null);
  const [heroPlayingId, setHeroPlayingId] = useState<string | null>(null);
  const heroAudioRef = useRef<HTMLAudioElement | null>(null);
  const heroBlobUrlRef = useRef<string | null>(null);
  const heroCacheRef = useRef<Map<string, string>>(new Map());

  const [shareModalMode, setShareModalMode] = useState<"app" | "story" | null>(null);
  const spotlightVoices = voices.slice(0, 2);

  useEffect(() => {
    return () => {
      heroAudioRef.current?.pause();
      if (heroBlobUrlRef.current) {
        URL.revokeObjectURL(heroBlobUrlRef.current);
      }
    };
  }, []);

  const playHeroBase64 = (voiceId: string, base64: string) => {
    if (heroBlobUrlRef.current) {
      URL.revokeObjectURL(heroBlobUrlRef.current);
    }
    const url = base64ToBlobUrl(base64);
    heroBlobUrlRef.current = url;
    const audio = new Audio(url);
    audio.setAttribute("playsinline", "true");
    heroAudioRef.current = audio;
    setHeroPlayingId(voiceId);
    audio.onended = () => setHeroPlayingId(null);
    audio.play().catch(() => setHeroPlayingId(null));
  };

  const handleHeroPreview = async (voice: VoiceProfile) => {
    unlockIOSAudio();
    if (heroPlayingId === voice.id) {
      heroAudioRef.current?.pause();
      setHeroPlayingId(null);
      return;
    }
    heroAudioRef.current?.pause();
    setHeroPlayingId(null);

    const cached = heroCacheRef.current.get(voice.id);
    if (cached) {
      playHeroBase64(voice.id, cached);
      return;
    }

    setHeroPreviewingId(voice.id);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: voice.sampleText,
          baseVoice: voice.baseVoice,
          style: voice.stylePrompt,
          mode: "single",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Preview failed");
      heroCacheRef.current.set(voice.id, data.audioBase64);
      playHeroBase64(voice.id, data.audioBase64);
    } catch {
      // Safe no-op if network unavailable
    } finally {
      setHeroPreviewingId(null);
    }
  };

  const handleGenerateStory = async () => {
    if (!topic.trim()) {
      setWriteError("Please enter a story idea first.");
      return;
    }
    setWriteError(null);
    setIsWriting(true);

    try {
      const res = await fetch("/api/story/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          genre,
          language,
          tone,
          length,
          mode,
          speakerAName,
          speakerBName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to write story right now.");
      }
      onTitleChange(data.title || "Untitled Story");
      onScriptChange(data.script || "");
      if (data.deliveryNote) {
        onDeliveryNoteChange(data.deliveryNote);
      }
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "Failed to generate story.");
    } finally {
      setIsWriting(false);
    }
  };

  const handleGenerateSpeech = async () => {
    unlockIOSAudio();
    if (!script.trim()) {
      setTtsError("Write or paste a story script before generating audio.");
      return;
    }
    setTtsError(null);
    setIsSynthesizing(true);

    try {
      const combinedStyle = deliveryNote.trim()
        ? `${selectedVoiceA.stylePrompt}; delivery direction: ${deliveryNote.trim()}`
        : selectedVoiceA.stylePrompt;

      const payload =
        mode === "dual"
          ? {
              text: script,
              mode: "dual",
              speakerA: {
                name: speakerAName.trim() || "Aarav",
                baseVoice: selectedVoiceA.baseVoice,
                style: `${selectedVoiceA.stylePrompt}${deliveryNote.trim() ? `; ${deliveryNote.trim()}` : ""}`,
              },
              speakerB: {
                name: speakerBName.trim() || "Ananya",
                baseVoice: selectedVoiceB.baseVoice,
                style: `${selectedVoiceB.stylePrompt}${deliveryNote.trim() ? `; ${deliveryNote.trim()}` : ""}`,
              },
            }
          : {
              text: script,
              baseVoice: selectedVoiceA.baseVoice,
              style: combinedStyle,
              mode: "single",
            };

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to synthesize speech.");
      }

      const subtitle =
        mode === "dual"
          ? `${speakerAName} (${selectedVoiceA.name}) & ${speakerBName} (${selectedVoiceB.name})`
          : `${selectedVoiceA.name} · ${selectedVoiceA.city} · ${selectedVoiceA.language}`;

      setGeneratedAudio({
        audioBase64: data.audioBase64,
        modelUsed: data.modelUsed,
        title: title.trim() || "Untitled Audio Story",
        subtitle,
      });

      onAudioGenerated({
        id: `story-${Date.now()}`,
        title: title.trim() || "Untitled Audio Story",
        script,
        deliveryNote,
        language,
        mode,
        voiceId: selectedVoiceA.id,
        voiceName: selectedVoiceA.name,
        speakerBVoiceId: mode === "dual" ? selectedVoiceB.id : undefined,
        speakerBVoiceName: mode === "dual" ? selectedVoiceB.name : undefined,
        audioBase64: data.audioBase64,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : "Failed to synthesize speech.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  const insertCue = (cue: string) => {
    const el = textareaRef.current;
    if (!el) {
      onScriptChange(`${script}${script.endsWith(" ") || !script ? "" : " "}${cue} `);
      return;
    }
    const start = el.selectionStart ?? script.length;
    const end = el.selectionEnd ?? script.length;
    const next = `${script.slice(0, start)} ${cue} ${script.slice(end)}`.replace(/\s{2,}/g, " ");
    onScriptChange(next);
    requestAnimationFrame(() => {
      el.focus();
    });
  };

  const wordCount = script.trim() ? script.trim().split(/\s+/).length : 0;
  const charCount = script.length;
  const estSeconds = Math.max(1, Math.round((wordCount / 145) * 60));

  return (
    <div>
      {/* Editorial Hero Split */}
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">
                188 Indian Regional Voices · 240 Global Voices · Mobile, iOS & Desktop Studio
              </p>
              <h1 className="font-serif text-[clamp(2rem,3.6vw,3.25rem)] font-semibold tracking-tight text-slate-900 leading-[1.12] mt-3 text-balance">
                Write video stories. Hear them in real Indian and global voices.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-4 max-w-2xl">
                Draft Hinglish dramas, Tamil literary tales, Marathi fables, or dual-host podcasts in seconds,
                then synthesize studio-grade speech across 428 distinct accents and vocal styles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => studioRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Story Studio
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenVoiceLibrary}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore 428 Voices
              </button>

              <PWAInstallButton variant="hero" />

              <button
                type="button"
                onClick={() => setShareModalMode("app")}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                Share
              </button>
            </div>

            {/* Instant Indian Voice Sample Strip */}
            <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spotlightVoices.map((voice) => {
                const isLoading = heroPreviewingId === voice.id;
                const isPlaying = heroPlayingId === voice.id;
                return (
                  <div
                    key={voice.id}
                    className="flex items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {voice.avatarUrl && (
                        <img
                          src={voice.avatarUrl}
                          alt={voice.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{voice.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {voice.language} · {voice.city}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleHeroPreview(voice)}
                      disabled={isLoading}
                      aria-label={`Listen to ${voice.name}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : isPlaying ? (
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-3 h-3" aria-hidden="true" />
                      )}
                      {isPlaying ? "Stop" : "Listen"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              <img
                src="/src/assets/images/hero_voice_studio_1796738430667.jpg"
                alt="Modern Mumbai audio storytelling studio with condenser microphone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-xs text-slate-200">Mumbai Studio Acoustic Profile</p>
                <p className="text-sm font-medium mt-0.5">
                  Hindi, Tamil, Telugu, Bengali, Marathi, Punjabi, and 20+ languages
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Story + Speech Workspace */}
      <section ref={studioRef} className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-slate-900">
              Story & Voice Studio
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Generate an original script with AI or write your own, then synthesize speech in your chosen voice.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onModeChange("single")}
              className={`min-h-[40px] sm:min-h-0 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === "single" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Single Narrator
            </button>
            <button
              type="button"
              onClick={() => onModeChange("dual")}
              className={`min-h-[40px] sm:min-h-0 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === "dual" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Dual-Speaker Dialogue
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-6 sm:mt-8 items-start">
          {/* Left 7 cols: Story Prompt & Script Editor */}
          <div className="lg:col-span-7 space-y-6">
            {/* AI Story Writer Box */}
            <div className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-slate-50/70">
              <div className="flex items-center justify-between gap-4 mb-3">
                <label htmlFor="story-topic" className="text-sm font-semibold text-slate-900">
                  1. Generate Story with AI
                </label>
                <span className="text-xs text-slate-500">AI Storywriter</span>
              </div>

              <textarea
                id="story-topic"
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Describe your story idea, characters, setting, or podcast topic..."
                className="w-full p-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 resize-y"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div>
                  <label htmlFor="story-language" className="block text-xs text-slate-500 mb-1">
                    Language / Script
                  </label>
                  <select
                    id="story-language"
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value)}
                    className="w-full h-11 sm:h-9 px-2.5 text-base sm:text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 cursor-pointer"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="story-genre" className="block text-xs text-slate-500 mb-1">
                    Genre
                  </label>
                  <select
                    id="story-genre"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full h-11 sm:h-9 px-2.5 text-base sm:text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 cursor-pointer"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="story-tone" className="block text-xs text-slate-500 mb-1">
                    Emotional Tone
                  </label>
                  <select
                    id="story-tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full h-11 sm:h-9 px-2.5 text-base sm:text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 cursor-pointer"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
                <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start">
                  {(
                    [
                      { id: "short", label: "Short (~110w)" },
                      { id: "medium", label: "Medium (~210w)" },
                      { id: "long", label: "Long (~360w)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLength(opt.id)}
                      className={`min-h-[36px] sm:min-h-0 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        length === opt.id
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateStory}
                  disabled={isWriting}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {isWriting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {isWriting ? "Writing Story..." : "Write Story with AI"}
                </button>
              </div>

              {writeError && (
                <p role="alert" className="text-xs text-red-700 mt-3">
                  {writeError}
                </p>
              )}
            </div>

            {/* Story Script Editor */}
            <div className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <label htmlFor="story-title" className="text-sm font-semibold text-slate-900">
                  2. Story Script Editor
                </label>
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  {wordCount} words · {charCount} chars · ~{estSeconds}s audio
                </div>
              </div>

              <input
                id="story-title"
                type="text"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="Story title..."
                className="w-full px-3 py-2.5 text-base font-serif font-semibold text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 mb-3"
              />

              <textarea
                ref={textareaRef}
                aria-label="Story narration script"
                rows={9}
                value={script}
                onChange={(e) => onScriptChange(e.target.value)}
                placeholder={
                  mode === "dual"
                    ? `${speakerAName}: Write alternating dialogue lines prefixed with speaker names...`
                    : "Your generated story will appear here — or paste any Hindi, Hinglish, Tamil, Bengali, or English text to synthesize."
                }
                className="w-full p-3.5 text-base sm:text-[15px] leading-relaxed text-slate-800 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
              />

              {/* Expressive Vocal Cue Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 mr-1">Insert vocal cue:</span>
                  {["<breath>", "<laugh>", "<gasp>", "|mhm|", "|yeah|"].map((cue) => (
                    <button
                      key={cue}
                      type="button"
                      onClick={() => insertCue(cue)}
                      className="min-h-[36px] sm:min-h-0 px-2.5 sm:px-2 py-1 text-[11px] font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                    >
                      {cue}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {script && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShareModalMode("story")}
                        className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 px-2.5 py-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Share Story
                      </button>
                      <button
                        type="button"
                        onClick={() => onScriptChange("")}
                        className="min-h-[36px] sm:min-h-0 px-2 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Clear script
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Voice Cast & Audio Synthesis */}
          <div className="lg:col-span-5 space-y-5">
            <div className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-white space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  3. {mode === "dual" ? "Cast Two Speakers" : "Select Narrator Voice"}
                </h3>
                <button
                  type="button"
                  onClick={onOpenVoiceLibrary}
                  className="min-h-[36px] sm:min-h-0 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
                >
                  Browse all {voices.length} voices
                </button>
              </div>

              {/* Speaker A Card */}
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {selectedVoiceA.avatarUrl ? (
                      <img
                        src={selectedVoiceA.avatarUrl}
                        alt={selectedVoiceA.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
                        {selectedVoiceA.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{selectedVoiceA.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {selectedVoiceA.language} · {selectedVoiceA.city} · {selectedVoiceA.category}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenVoiceLibrary}
                    className="min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                {mode === "dual" && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <label htmlFor="speaker-a-name" className="text-xs text-slate-600 shrink-0">
                      Script label A:
                    </label>
                    <input
                      id="speaker-a-name"
                      type="text"
                      value={speakerAName}
                      onChange={(e) => onSpeakerANameChange(e.target.value)}
                      className="flex-1 h-10 sm:h-8 px-2.5 text-base sm:text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700"
                    />
                  </div>
                )}
              </div>

              {/* Speaker B Card (Dual mode only) */}
              {mode === "dual" && (
                <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/60">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {selectedVoiceB.avatarUrl ? (
                        <img
                          src={selectedVoiceB.avatarUrl}
                          alt={selectedVoiceB.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
                          {selectedVoiceB.name
                            .split(" ")
                            .map((p) => p[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{selectedVoiceB.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {selectedVoiceB.language} · {selectedVoiceB.city} · {selectedVoiceB.category}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenVoiceLibrary}
                      className="min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <label htmlFor="speaker-b-name" className="text-xs text-slate-600 shrink-0">
                      Script label B:
                    </label>
                    <input
                      id="speaker-b-name"
                      type="text"
                      value={speakerBName}
                      onChange={(e) => onSpeakerBNameChange(e.target.value)}
                      className="flex-1 h-10 sm:h-8 px-2.5 text-base sm:text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}

              {/* Vocal Delivery Direction */}
              <div>
                <label htmlFor="delivery-direction" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Vocal Direction & Emotional Cadence
                </label>
                <input
                  id="delivery-direction"
                  type="text"
                  value={deliveryNote}
                  onChange={(e) => onDeliveryNoteChange(e.target.value)}
                  placeholder="e.g., Slow whispered suspense, or warm festive storytelling"
                  className="w-full h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Steers accent warmth, breath pacing, and emotional emphasis during synthesis.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateSpeech}
                disabled={isSynthesizing}
                className="w-full min-h-[48px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSynthesizing ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
                {isSynthesizing ? "Synthesizing Audio..." : "Generate Speech"}
              </button>

              {ttsError && (
                <div
                  role="alert"
                  className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
                >
                  {ttsError}
                </div>
              )}
            </div>

            {generatedAudio && (
              <AudioPlayer
                audioBase64={generatedAudio.audioBase64}
                title={generatedAudio.title}
                subtitle={generatedAudio.subtitle}
                modelUsed={generatedAudio.modelUsed}
                autoPlay
                storyPayload={{
                  title,
                  script,
                  language,
                  mode,
                  voiceId: selectedVoiceA.id,
                  speakerBId: mode === "dual" ? selectedVoiceB.id : undefined,
                  deliveryNote,
                }}
              />
            )}
          </div>
        </div>
      </section>

      {/* Curated Starter Stories */}
      <section className="border-t border-slate-200 bg-slate-50/50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="font-serif text-xl font-semibold text-slate-900">Ready-to-Narrate Indian Stories</h2>
              <p className="text-xs text-slate-500 mt-1">
                Load any story into the editor to test Indian regional voices and dual-speaker scripts immediately.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STORY_TEMPLATES.map((tpl) => (
              <article
                key={tpl.id}
                className="flex flex-col justify-between border border-slate-200 rounded-xl bg-white overflow-hidden hover:border-slate-300 transition-colors"
              >
                <div>
                  {tpl.coverImage ? (
                    <div className="aspect-4/3 bg-slate-900 overflow-hidden">
                      <img
                        src={tpl.coverImage}
                        alt={tpl.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-4/3 bg-slate-100 border-b border-slate-200 p-4 flex flex-col justify-end">
                      <p className="font-serif text-lg font-medium text-slate-800 leading-snug">
                        “{tpl.sampleScript.slice(0, 72)}...”
                      </p>
                    </div>
                  )}

                  <div className="p-4">
                    <p className="text-xs text-slate-500">
                      {tpl.language} · {tpl.genre}
                    </p>
                    <h3 className="font-serif text-base font-semibold text-slate-900 mt-1">{tpl.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{tpl.prompt}</p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadTemplate(tpl);
                      studioRef.current?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full min-h-[44px] sm:min-h-0 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Load into Studio
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ShareModal
        isOpen={shareModalMode !== null}
        onClose={() => setShareModalMode(null)}
        mode={shareModalMode || "app"}
        story={{
          title: title || "Untitled Audio Story",
          script,
          language,
          mode,
          voiceId: selectedVoiceA.id,
          speakerBId: mode === "dual" ? selectedVoiceB.id : undefined,
          deliveryNote,
        }}
        audioBase64={shareModalMode === "story" ? generatedAudio?.audioBase64 : undefined}
        voiceLabel={
          mode === "dual"
            ? `${selectedVoiceA.name} & ${selectedVoiceB.name}`
            : `${selectedVoiceA.name} (${selectedVoiceA.language})`
        }
      />
    </div>
  );
}
