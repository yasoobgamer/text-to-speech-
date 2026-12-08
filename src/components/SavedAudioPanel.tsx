import { useState } from "react";
import { Share2, Trash2 } from "lucide-react";
import { StoryProject } from "../types/studio";
import { AudioPlayer } from "./AudioPlayer";
import { ShareModal } from "./ShareModal";

interface SavedAudioPanelProps {
  projects: StoryProject[];
  onLoadProject: (project: StoryProject) => void;
  onDeleteProject: (id: string) => void;
  onGoToStudio: () => void;
}

export function SavedAudioPanel({
  projects,
  onLoadProject,
  onDeleteProject,
  onGoToStudio,
}: SavedAudioPanelProps) {
  const [sharingProject, setSharingProject] = useState<StoryProject | null>(null);

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900">Saved Audio</h2>
          <p className="text-sm text-slate-600 mt-1">
            Recent stories and synthesized audio takes stored locally in your browser.
          </p>
        </div>
        <span className="text-xs text-slate-500 tabular-nums">{projects.length} saved stories</span>
      </div>

      {projects.length === 0 ? (
        <div className="mt-8 border border-slate-200 rounded-xl p-12 text-center bg-slate-50">
          <p className="text-sm font-medium text-slate-900">No saved audio stories yet.</p>
          <p className="text-xs text-slate-500 mt-1">
            Generate your first story and synthesize speech in the Story Studio to see it here.
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-4 min-h-[44px] sm:min-h-0 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Go to Story Studio
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 mt-8">
          {projects.map((project) => (
            <article key={project.id} className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-semibold text-slate-900">{project.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {project.language} · {project.mode === "dual" ? "Dual Dialogue" : "Single Narrator"} ·{" "}
                    {project.voiceName}
                    {project.speakerBVoiceName ? ` & ${project.speakerBVoiceName}` : ""} ·{" "}
                    {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSharingProject(project)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Share
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadProject(project)}
                    className="min-h-[44px] sm:min-h-0 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Open in Editor
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${project.title}`}
                    onClick={() => onDeleteProject(project.id)}
                    className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 text-slate-500 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">{project.script}</p>

              {project.audioBase64 && (
                <AudioPlayer
                  audioBase64={project.audioBase64}
                  title={project.title}
                  subtitle={project.voiceName}
                  storyPayload={{
                    title: project.title,
                    script: project.script,
                    language: project.language,
                    mode: project.mode,
                    voiceId: project.voiceId,
                    speakerBId: project.speakerBVoiceId,
                    deliveryNote: project.deliveryNote,
                  }}
                />
              )}
            </article>
          ))}
        </div>
      )}

      <ShareModal
        isOpen={sharingProject !== null}
        onClose={() => setSharingProject(null)}
        mode="story"
        story={
          sharingProject
            ? {
                title: sharingProject.title,
                script: sharingProject.script,
                language: sharingProject.language,
                mode: sharingProject.mode,
                voiceId: sharingProject.voiceId,
                speakerBId: sharingProject.speakerBVoiceId,
                deliveryNote: sharingProject.deliveryNote,
              }
            : undefined
        }
        audioBase64={sharingProject?.audioBase64}
        voiceLabel={sharingProject?.voiceName}
      />
    </section>
  );
}
