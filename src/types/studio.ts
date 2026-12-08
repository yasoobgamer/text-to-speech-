export type BaseGeminiVoice = "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";

export type VoiceCategory =
  | "Storytelling"
  | "Audiobook"
  | "Conversational"
  | "News & Documentary"
  | "Podcast"
  | "Meditation"
  | "Trailer & Drama"
  | "Kids & Bedtime";

export type VoiceRegionGroup = "India" | "Global";

export interface VoiceProfile {
  id: string;
  name: string;
  regionGroup: VoiceRegionGroup;
  language: string;
  accent: string;
  city: string;
  gender: "Female" | "Male";
  ageGroup: "Young Adult" | "Adult" | "Mature";
  category: VoiceCategory;
  baseVoice: BaseGeminiVoice;
  stylePrompt: string;
  bio: string;
  sampleText: string;
  featured?: boolean;
  avatarUrl?: string;
}

export interface StoryProject {
  id: string;
  title: string;
  script: string;
  deliveryNote: string;
  language: string;
  mode: "single" | "dual";
  voiceId: string;
  voiceName: string;
  speakerBVoiceId?: string;
  speakerBVoiceName?: string;
  audioBase64?: string;
  durationSeconds?: number;
  createdAt: string;
}

export interface StoryTemplate {
  id: string;
  title: string;
  genre: string;
  language: string;
  tone: string;
  mode: "single" | "dual";
  prompt: string;
  sampleScript: string;
  recommendedVoiceId: string;
  recommendedVoiceBId?: string;
  coverImage?: string;
}
