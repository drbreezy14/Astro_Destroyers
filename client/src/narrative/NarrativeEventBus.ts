import { DIALOGUE_ENDPOINT } from "./NarrativeConfig";
import type { NarrativeEventPayload, NarrativeEventType, NarrativeMessage } from "./NarrativeTypes";

const lastSent: Partial<Record<NarrativeEventType, number>> = {};

const cooldowns: Partial<Record<NarrativeEventType, number>> = {
  PLAYER_LOW_HEALTH: 8000,
  CRYSTAL_LOW_HEALTH: 8000,
};

const fallbacks: Record<NarrativeEventType, { speaker: string; text: string }> = {
  MISSION_INTRO: {
    speaker: "Lead Lab Worker",
    text: "Crystal stabilized. WestGramps evac corridor is open—move now and hold the line.",
  },
  WAVE_STARTED: {
    speaker: "Command",
    text: "Fresh drop from the mothership. Aim tight and don’t let them touch that crystal.",
  },
  WAVE_COMPLETED: {
    speaker: "Military Escort",
    text: "Sector clear. Push the crystal toward extraction before the next volley.",
  },
  PLAYER_LOW_HEALTH: {
    speaker: "Medic Drone",
    text: "You’re bleeding tech and plasma—patch up or you’re toast.",
  },
  CRYSTAL_LOW_HEALTH: {
    speaker: "Lab Tech",
    text: "Crystal shell is fracturing! Layer up shields and fire back!",
  },
  CRYSTAL_DELIVERED: {
    speaker: "Command",
    text: "Crystal delivered. Trucks inbound—beautiful work.",
  },
  GAME_OVER: {
    speaker: "Narrator",
    text: "Static floods the radio as WestGramps goes dark.",
  },
};

export async function emitNarrativeEvent(payload: NarrativeEventPayload): Promise<NarrativeMessage | null> {
  const now = Date.now();
  const last = lastSent[payload.type];
  const cooldown = cooldowns[payload.type] ?? 1800;

  if (last && now - last < cooldown) {
    return null;
  }

  lastSent[payload.type] = now;
  const enriched = { ...payload, timestamp: payload.timestamp ?? now };

  try {
    const response = await fetch(DIALOGUE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enriched),
    });

    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }

    const data = await response.json();
    const text = (data.text as string | undefined)?.trim() || fallbacks[payload.type].text;
    const speaker = (data.speaker as string | undefined)?.trim() || fallbacks[payload.type].speaker;
    return {
      speaker,
      text,
      id: `${payload.type}-${now}-${Math.random().toString(16).slice(2)}`,
    };
  } catch {
    const fb = fallbacks[payload.type];
    return {
      speaker: fb.speaker,
      text: fb.text,
      id: `${payload.type}-${now}-${Math.random().toString(16).slice(2)}`,
    };
  }
}
