import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Play, Search, Square } from "lucide-react";
import { VoiceCategory, VoiceProfile } from "../types/studio";
import { base64ToBlobUrl, unlockIOSAudio } from "../utils/audioUtils";

interface VoiceLibraryProps {
  voices: VoiceProfile[];
  selectedVoiceId: string;
  selectedSpeakerBId?: string;
  isDualMode: boolean;
  onSelectVoice: (voice: VoiceProfile, target: "A" | "B") => void;
}

const CATEGORIES: Array<"All" | VoiceCategory> = [
  "All",
  "Storytelling",
  "Audiobook",
  "Conversational",
  "Podcast",
  "News & Documentary",
  "Meditation",
  "Trailer & Drama",
  "Kids & Bedtime",
];

const PAGE_SIZE = 24;

export function VoiceLibrary({
  voices,
  selectedVoiceId,
  selectedSpeakerBId,
  isDualMode,
  onSelectVoice,
}: VoiceLibraryProps) {
  const [regionFilter, setRegionFilter] = useState<"All" | "India" | "Global">("India");
  const [languageFilter, setLanguageFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | VoiceCategory>("All");
  const [genderFilter, setGenderFilter] = useState<"All" | "Female" | "Male">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      audioElRef.current?.pause();
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      }
    };
  }, []);

  const regionCounts = useMemo(() => {
    const india = voices.filter((v) => v.regionGroup === "India").length;
    const global = voices.filter((v) => v.regionGroup === "Global").length;
    return { all: voices.length, india, global };
  }, [voices]);

  const availableLanguages = useMemo(() => {
    const pool =
      regionFilter === "All"
        ? voices
        : voices.filter((v) => v.regionGroup === regionFilter);
    const langs = Array.from(new Set(pool.map((v) => v.language)));
    return ["All", ...langs];
  }, [voices, regionFilter]);

  const filteredVoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return voices.filter((v) => {
      if (regionFilter !== "All" && v.regionGroup !== regionFilter) return false;
      if (languageFilter !== "All" && v.language !== languageFilter) return false;
      if (categoryFilter !== "All" && v.category !== categoryFilter) return false;
      if (genderFilter !== "All" && v.gender !== genderFilter) return false;
      if (q) {
        const haystack = `${v.name} ${v.language} ${v.accent} ${v.city} ${v.category} ${v.bio}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [voices, regionFilter, languageFilter, categoryFilter, genderFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredVoices.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedVoices = filteredVoices.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const stopActiveAudio = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
    setPlayingId(null);
  };

  const playBase64Audio = (voiceId: string, base64: string) => {
    stopActiveAudio();
    const url = base64ToBlobUrl(base64);
    activeBlobUrlRef.current = url;
    const audio = new Audio(url);
    audio.setAttribute("playsinline", "true");
    audioElRef.current = audio;
    setPlayingId(voiceId);
    audio.onended = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  const handlePreviewVoice = async (voice: VoiceProfile) => {
    unlockIOSAudio();
    if (playingId === voice.id) {
      stopActiveAudio();
      return;
    }

    stopActiveAudio();
    setPreviewError(null);

    const cachedBase64 = audioCacheRef.current.get(voice.id);
    if (cachedBase64) {
      playBase64Audio(voice.id, cachedBase64);
      return;
    }

    setPreviewingId(voice.id);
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
      if (!res.ok) {
        throw new Error(data.error || "Unable to preview this voice.");
      }

      audioCacheRef.current.set(voice.id, data.audioBase64);
      playBase64Audio(voice.id, data.audioBase64);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : "Failed to synthesize voice preview.");
    } finally {
      setPreviewingId(null);
    }
  };

  const handleRegionChange = (next: "All" | "India" | "Global") => {
    setRegionFilter(next);
    setLanguageFilter("All");
    setPage(1);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Voice Library
          </h2>
          <p className="text-slate-600 text-sm mt-2 max-w-2xl">
            Browse {regionCounts.all} studio-tuned voices across {regionCounts.india} Indian regional accents and{" "}
            {regionCounts.global} global languages. Preview any voice live or assign it directly to your story.
          </p>
        </div>

        {/* Region Segmented Bar */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto shrink-0 max-w-full overflow-x-auto">
          {(
            [
              { id: "India", label: `Indian (${regionCounts.india})` },
              { id: "Global", label: `Global (${regionCounts.global})` },
              { id: "All", label: `All (${regionCounts.all})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleRegionChange(tab.id)}
              className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                regionFilter === tab.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-6">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, city, accent..."
            className="w-full h-11 sm:h-10 pl-10 pr-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
          />
        </div>

        <select
          aria-label="Filter by language"
          value={languageFilter}
          onChange={(e) => {
            setLanguageFilter(e.target.value);
            setPage(1);
          }}
          className="h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 cursor-pointer"
        >
          {availableLanguages.map((lang) => (
            <option key={lang} value={lang}>
              {lang === "All" ? "All Languages" : lang}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as "All" | VoiceCategory);
            setPage(1);
          }}
          className="h-11 sm:h-10 px-3 text-base sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 cursor-pointer"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Narration Styles" : cat}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg h-11 sm:h-10">
          {(["All", "Female", "Male"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGenderFilter(g);
                setPage(1);
              }}
              className={`flex-1 h-full py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                genderFilter === g
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {g === "All" ? "All Genders" : g}
            </button>
          ))}
        </div>
      </div>

      {previewError && (
        <div
          role="alert"
          className="mb-6 px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
        >
          {previewError}
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-slate-500 mb-4 tabular-nums">
        <span>
          Showing {filteredVoices.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredVoices.length)} of {filteredVoices.length} matching voices
        </span>
        {totalPages > 1 && (
          <span>
            Page {safePage} of {totalPages}
          </span>
        )}
      </div>

      {/* Voice Grid */}
      {paginatedVoices.length === 0 ? (
        <div className="border border-slate-200 rounded-xl p-12 text-center bg-slate-50">
          <p className="text-sm font-medium text-slate-900">No voices matched your current filters.</p>
          <p className="text-xs text-slate-500 mt-1">Try switching region or clearing your search query.</p>
          <button
            type="button"
            onClick={() => {
              setRegionFilter("All");
              setLanguageFilter("All");
              setCategoryFilter("All");
              setGenderFilter("All");
              setSearchQuery("");
              setPage(1);
            }}
            className="mt-4 min-h-[44px] sm:min-h-0 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedVoices.map((voice) => {
            const isSelectedA = selectedVoiceId === voice.id;
            const isSelectedB = isDualMode && selectedSpeakerBId === voice.id;
            const isLoadingPreview = previewingId === voice.id;
            const isPlaying = playingId === voice.id;
            const initials = voice.name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("");

            return (
              <article
                key={voice.id}
                className={`flex flex-col justify-between p-5 rounded-xl border transition-colors bg-white ${
                  isSelectedA || isSelectedB
                    ? "border-blue-700 bg-blue-50/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    {voice.avatarUrl ? (
                      <img
                        src={voice.avatarUrl}
                        alt={voice.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
                        {initials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{voice.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {voice.language} · {voice.city} · {voice.gender}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-3">
                    {voice.category} · {voice.accent} · {voice.ageGroup}
                  </p>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed line-clamp-2">{voice.bio}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handlePreviewVoice(voice)}
                    disabled={isLoadingPreview}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {isLoadingPreview ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : isPlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {isLoadingPreview ? "Generating..." : isPlaying ? "Stop" : "Preview"}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectVoice(voice, "A")}
                      className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelectedA
                          ? "bg-blue-700 text-white"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {isSelectedA && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {isDualMode ? (isSelectedA ? "Speaker A" : "Set A") : isSelectedA ? "Selected" : "Use Voice"}
                    </button>

                    {isDualMode && (
                      <button
                        type="button"
                        onClick={() => onSelectVoice(voice, "B")}
                        className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelectedB
                            ? "bg-blue-700 border-blue-700 text-white"
                            : "bg-white border-slate-300 text-slate-800 hover:border-slate-400"
                        }`}
                      >
                        {isSelectedB && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        {isSelectedB ? "Speaker B" : "Set B"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-8 mt-8 border-t border-slate-200 gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="min-h-[44px] sm:min-h-0 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>

          <div className="flex items-center gap-1 sm:gap-1.5 tabular-nums overflow-x-auto">
            {Array.from({ length: Math.min(7, totalPages) }, (_, idx) => {
              let pageNum = idx + 1;
              if (totalPages > 7) {
                if (safePage <= 4) pageNum = idx + 1;
                else if (safePage >= totalPages - 3) pageNum = totalPages - 6 + idx;
                else pageNum = safePage - 3 + idx;
              }
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  className={`min-w-[40px] min-h-[40px] sm:w-9 sm:h-9 sm:min-w-0 sm:min-h-0 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    pageNum === safePage
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="min-h-[44px] sm:min-h-0 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
