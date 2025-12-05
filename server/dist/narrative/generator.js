import { getFallbackLine } from "./eventTemplates.js";
const speakers = {
    lab: ["Lead Lab Worker", "Lab Tech", "Cryo Engineer"],
    command: ["Command", "Military Escort", "Ops Lead"],
    alien: ["Alien Warlord", "Mothership Vox", "PCS-3021 Raider"],
    narrator: ["Narrator"],
};
function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
export function generateNarrativeLine(payload) {
    const wave = payload.wave ?? 0;
    const time = new Date(payload.timestamp ?? Date.now()).toLocaleTimeString("en-US", { hour12: false });
    switch (payload.type) {
        case "MISSION_INTRO":
            return {
                speaker: pick(speakers.lab),
                text: `Mission clock ${time}. Crystal stable—escort route to extraction is live. Keep it moving.`,
            };
        case "WAVE_STARTED":
            return {
                speaker: pick([...speakers.command, ...speakers.lab]),
                text: `Wave ${wave} dropping from the mothership. Brace positions and screen the crystal.`,
            };
        case "WAVE_COMPLETED":
            return {
                speaker: pick(speakers.command),
                text: `Wave ${wave} neutralized. Reload, patch up, and push toward the green evac zone.`,
            };
        case "PLAYER_LOW_HEALTH":
            return {
                speaker: pick([...speakers.lab, ...speakers.command]),
                text: `Vitals critical. Get behind cover or you’ll feed the swarm.`,
            };
        case "CRYSTAL_LOW_HEALTH":
            return {
                speaker: pick(speakers.lab),
                text: "Crystal shell fracturing—stack on it and clear anything that moves.",
            };
        case "CRYSTAL_DELIVERED":
            return {
                speaker: pick(speakers.command),
                text: "Extraction pad reached. Trucks en route—hold perimeter for handoff.",
            };
        case "GAME_OVER":
            return payload.result === "VICTORY"
                ? {
                    speaker: pick([...speakers.command, ...speakers.narrator]),
                    text: "WestGramps holds. The crystal is ours—for now.",
                }
                : {
                    speaker: pick([...speakers.alien, ...speakers.narrator]),
                    text: "The streets go silent. The crystal returns to PCS-3021 hands.",
                };
        default:
            return getFallbackLine(payload);
    }
}
//# sourceMappingURL=generator.js.map