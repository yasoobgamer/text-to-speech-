import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { Header, ActiveTab, MobileBottomNav } from "./components/Header";
import { StoryStudio } from "./components/StoryStudio";
import { VoiceLibrary } from "./components/VoiceLibrary";
import { VoiceDesignLab } from "./components/VoiceDesignLab";
import { SavedAudioPanel } from "./components/SavedAudioPanel";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { ShareModal } from "./components/ShareModal";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { STORY_TEMPLATES, VOICE_CATALOG } from "./data/voices";
import { StoryProject, StoryTemplate, VoiceProfile } from "./types/studio";
import { parseInitialSharedData } from "./utils/shareUtils";

const STORAGE_PROJECTS_KEY = "kathavoice_saved_projects_v1";
const STORAGE_CUSTOM_VOICES_KEY = "kathavoice_custom_voices_v1";

export default function App() {
  const initialShared = parseInitialSharedData();
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialShared.tab || "studio");
  const [showFooterShare, setShowFooterShare] = useState(false);
  const isOnline = useOnlineStatus();

  const [customVoices, setCustomVoices] = useState<VoiceProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_VOICES_KEY);
      return raw ? (JSON.parse(raw) as VoiceProfile[]) : [];
    } catch {
      return [];
    }
  });

  const allVoices = [...customVoices, ...VOICE_CATALOG];

  const [savedProjects, setSavedProjects] = useState<StoryProject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      return raw ? (JSON.parse(raw) as StoryProject[]) : [];
    } catch {
      return [];
    }
  });

  const initialTemplate = STORY_TEMPLATES[0];
  const [mode, setMode] = useState<"single" | "dual">(
    initialShared.story?.mode || initialTemplate.mode
  );
  const [title, setTitle] = useState(
    initialShared.story ? initialShared.story.title : initialTemplate.title
  );
  const [script, setScript] = useState(
    initialShared.story ? initialShared.story.script : initialTemplate.sampleScript
  );
  const [language, setLanguage] = useState(
    initialShared.story?.language || initialTemplate.language
  );
  const [deliveryNote, setDeliveryNote] = useState(
    initialShared.story?.deliveryNote || "Warm nostalgic storytelling cadence with gentle pauses"
  );
  const [speakerAName, setSpeakerAName] = useState("Aarav");
  const [speakerBName, setSpeakerBName] = useState("Ananya");

  const [selectedVoiceAId, setSelectedVoiceAId] = useState<string>(
    initialShared.story?.voiceId || initialTemplate.recommendedVoiceId
  );
  const [selectedVoiceBId, setSelectedVoiceBId] = useState<string>(
    initialShared.story?.speakerBId || "in-ananya-delhi"
  );

  const selectedVoiceA = allVoices.find((v) => v.id === selectedVoiceAId) || allVoices[0];
  const selectedVoiceB = allVoices.find((v) => v.id === selectedVoiceBId) || allVoices[3] || allVoices[1];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_VOICES_KEY, JSON.stringify(customVoices));
    } catch {
      // Ignore storage quota issues
    }
  }, [customVoices]);

  const persistProjects = (next: StoryProject[]) => {
    setSavedProjects(next);
    try {
      const compact = next.slice(0, 12).map((item, idx) =>
        idx < 3 ? item : { ...item, audioBase64: undefined }
      );
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(compact));
    } catch {
      try {
        const textOnly = next.slice(0, 12).map((item) => ({ ...item, audioBase64: undefined }));
        localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(textOnly));
      } catch {
        // Ignore
      }
    }
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNewStory = () => {
    setTitle("");
    setScript("");
    setDeliveryNote("");
    handleSelectTab("studio");
  };

  const handleSelectVoice = (voice: VoiceProfile, target: "A" | "B") => {
    if (target === "A") {
      setSelectedVoiceAId(voice.id);
    } else {
      setSelectedVoiceBId(voice.id);
    }
    handleSelectTab("studio");
  };

  const handleLoadTemplate = (tpl: StoryTemplate) => {
    setMode(tpl.mode);
    setTitle(tpl.title);
    setScript(tpl.sampleScript);
    setLanguage(tpl.language);
    setSelectedVoiceAId(tpl.recommendedVoiceId);
    if (tpl.recommendedVoiceBId) {
      setSelectedVoiceBId(tpl.recommendedVoiceBId);
    }
    setDeliveryNote(`${tpl.tone} storytelling delivery`);
  };

  const handleAudioGenerated = (project: StoryProject) => {
    persistProjects([project, ...savedProjects]);
  };

  const handleSaveCustomVoice = (voice: VoiceProfile) => {
    setCustomVoices((prev) => [voice, ...prev]);
  };

  const handleUseCustomVoice = (voice: VoiceProfile) => {
    setCustomVoices((prev) => [voice, ...prev]);
    setSelectedVoiceAId(voice.id);
    handleSelectTab("studio");
  };

  const handleLoadSavedProject = (project: StoryProject) => {
    setMode(project.mode);
    setTitle(project.title);
    setScript(project.script);
    setLanguage(project.language);
    setDeliveryNote(project.deliveryNote);
    setSelectedVoiceAId(project.voiceId);
    if (project.speakerBVoiceId) {
      setSelectedVoiceBId(project.speakerBVoiceId);
    }
    handleSelectTab("studio");
  };

  const handleDeleteSavedProject = (id: string) => {
    persistProjects(savedProjects.filter((p) => p.id !== id));
  };

  return (
    <div id="top" className="min-h-dvh flex flex-col bg-white text-slate-900">
      <Header activeTab={activeTab} onSelectTab={handleSelectTab} onNewStory={handleNewStory} />

      {!isOnline && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-medium text-amber-900"
        >
          You are offline — saved audio and cached stories remain playable, while new AI synthesis requires an internet connection.
        </div>
      )}

      <main className="flex-1 pb-20 md:pb-0">
        {activeTab === "studio" && (
          <StoryStudio
            voices={allVoices}
            selectedVoiceA={selectedVoiceA}
            selectedVoiceB={selectedVoiceB}
            mode={mode}
            onModeChange={setMode}
            title={title}
            onTitleChange={setTitle}
            script={script}
            onScriptChange={setScript}
            deliveryNote={deliveryNote}
            onDeliveryNoteChange={setDeliveryNote}
            language={language}
            onLanguageChange={setLanguage}
            speakerAName={speakerAName}
            onSpeakerANameChange={setSpeakerAName}
            speakerBName={speakerBName}
            onSpeakerBNameChange={setSpeakerBName}
            onOpenVoiceLibrary={() => handleSelectTab("voices")}
            onLoadTemplate={handleLoadTemplate}
            onAudioGenerated={handleAudioGenerated}
          />
        )}

        {activeTab === "voices" && (
          <VoiceLibrary
            voices={allVoices}
            selectedVoiceId={selectedVoiceA.id}
            selectedSpeakerBId={selectedVoiceB.id}
            isDualMode={mode === "dual"}
            onSelectVoice={handleSelectVoice}
          />
        )}

        {activeTab === "design" && (
          <VoiceDesignLab
            onSaveCustomVoice={handleSaveCustomVoice}
            onUseVoiceInStudio={handleUseCustomVoice}
          />
        )}

        {activeTab === "saved" && (
          <SavedAudioPanel
            projects={savedProjects}
            onLoadProject={handleLoadSavedProject}
            onDeleteProject={handleDeleteSavedProject}
            onGoToStudio={() => handleSelectTab("studio")}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white pb-20 md:pb-0">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span className="font-serif font-medium text-slate-700">KathaVoice</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectTab("studio")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Story Studio
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("voices")}
              className="hover:text-slate-900 cursor-pointer"
            >
              428 Voices
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("design")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Voice Design
            </button>
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() => setShowFooterShare(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              Share App
            </button>
          </div>
          <span>Mobile, iOS, Laptop &amp; Desktop Ready</span>
        </div>
      </footer>

      <ShareModal
        isOpen={showFooterShare}
        onClose={() => setShowFooterShare(false)}
        mode="app"
      />

      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
