import { base64ToWavBlob } from "./audioUtils";

export interface SharedStoryPayload {
  title: string;
  script: string;
  language?: string;
  mode?: "single" | "dual";
  voiceId?: string;
  speakerBId?: string;
  deliveryNote?: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareableStoryUrl(payload: SharedStoryPayload): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const trimmed: SharedStoryPayload = {
    title: payload.title.slice(0, 120),
    script: payload.script.slice(0, 2400),
    language: payload.language,
    mode: payload.mode,
    voiceId: payload.voiceId,
    speakerBId: payload.speakerBId,
    deliveryNote: payload.deliveryNote?.slice(0, 200),
  };
  const encoded = toBase64Url(JSON.stringify(trimmed));
  return `${base}#story=${encoded}`;
}

export function parseInitialSharedData(): {
  story?: SharedStoryPayload;
  tab?: "studio" | "voices" | "design" | "saved";
} {
  try {
    const hash = window.location.hash || "";
    if (hash.startsWith("#story=")) {
      const json = fromBase64Url(hash.slice("#story=".length));
      const parsed = JSON.parse(json) as SharedStoryPayload;
      if (parsed && typeof parsed.script === "string") {
        return { story: parsed, tab: "studio" };
      }
    }

    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const sharedText = params.get("shared_text") || params.get("shared_url");
    const sharedTitle = params.get("shared_title");

    const result: {
      story?: SharedStoryPayload;
      tab?: "studio" | "voices" | "design" | "saved";
    } = {};

    if (tabParam === "studio" || tabParam === "voices" || tabParam === "design" || tabParam === "saved") {
      result.tab = tabParam;
    }

    if (sharedText || sharedTitle) {
      result.story = {
        title: sharedTitle || "Shared Story",
        script: sharedText || "",
      };
      result.tab = "studio";
    }

    return result;
  } catch {
    return {};
  }
}

export async function triggerNativeShare(options: {
  title: string;
  text: string;
  url?: string;
  audioBase64?: string;
  fileName?: string;
}): Promise<"shared" | "cancelled" | "unsupported"> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return "unsupported";
  }

  try {
    if (options.audioBase64 && typeof navigator.canShare === "function") {
      const wavBlob = base64ToWavBlob(options.audioBase64);
      const safeName = (options.fileName || options.title || "kathavoice-story")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const file = new File([wavBlob], `${safeName || "kathavoice-story"}.wav`, {
        type: "audio/wav",
      });

      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: options.title,
          text: options.text,
          files: [file],
        });
        return "shared";
      }
    }

    await navigator.share({
      title: options.title,
      text: options.text,
      url: options.url,
    });
    return "shared";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return "cancelled";
    }
    return "unsupported";
  }
}
