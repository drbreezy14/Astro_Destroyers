export function buildUserMessage(payload) {
    const lines = [];
    lines.push(`Event: ${payload.type}`);
    switch (payload.type) {
        case "MISSION_INTRO":
            lines.push("Context: Mission is starting in WestGramps. Brief the player to protect the crystal, move it toward the extraction zone, and brace for alien waves.");
            break;
        case "WAVE_STARTED":
            lines.push(`Wave number: ${payload.wave ?? "unknown"}`, "Context: A new alien wave is dropping from the mothership. Hype up the tension and urgency.");
            break;
        case "WAVE_COMPLETED":
            lines.push(`Wave cleared: ${payload.wave ?? "unknown"}`, "Context: Brief respite; encourage regrouping and moving toward extraction.");
            break;
        case "PLAYER_LOW_HEALTH":
            lines.push(`Player health: ${payload.playerHealth}`, "Context: Player is badly hurt. Urge caution or cover.");
            break;
        case "CRYSTAL_LOW_HEALTH":
            lines.push(`Crystal health: ${payload.crystalHealth}`, "Context: The crystal is taking heavy damage. Remind the team to shield it.");
            break;
        case "CRYSTAL_DELIVERED":
            lines.push("Context: Crystal reached extraction. Celebrate briefly and hint at handoff to military truck.");
            break;
        case "GAME_OVER":
            lines.push(`Result: ${payload.result}`, "Context: Mission ended. Provide a short epilogue or lament about WestGramps.");
            break;
        default:
            lines.push("Context: General mission chatter.");
            break;
    }
    return lines.join("\n");
}
export function getFallbackLine(payload) {
    switch (payload.type) {
        case "MISSION_INTRO":
            return {
                speaker: "Lead Lab Worker",
                text: "Crystal is live and humming. WestGramps is counting on us—stay close and head for extraction.",
            };
        case "WAVE_STARTED":
            return {
                speaker: "Command",
                text: `Wave ${payload.wave ?? "?"} inbound from the mothership. Stand firm and watch the crystal.`,
            };
        case "WAVE_COMPLETED":
            return {
                speaker: "Military Escort",
                text: `Wave ${payload.wave ?? "?"} neutralized. Reload and drag that crystal toward the evac trucks.`,
            };
        case "PLAYER_LOW_HEALTH":
            return {
                speaker: "Medic Drone",
                text: "Vitals spiking—patch yourself up before the aliens finish the job!",
            };
        case "CRYSTAL_LOW_HEALTH":
            return {
                speaker: "Lab Engineer",
                text: "The crystal shell is cracking! Form a wall and push them back!",
            };
        case "CRYSTAL_DELIVERED":
            return {
                speaker: "Command",
                text: "Crystal secured at extraction. Trucks rolling in—mission success.",
            };
        case "GAME_OVER":
            return {
                speaker: payload.result === "VICTORY" ? "Command" : "Narrator",
                text: payload.result === "VICTORY"
                    ? "WestGramps stands tonight. We bought Earth time to understand this alien relic."
                    : "The city dims as the mothership feeds—WestGramps falls, and the crystal with it.",
            };
        default:
            return { speaker: "Narrator", text: "Static and smoke swallow the comms..." };
    }
}
//# sourceMappingURL=eventTemplates.js.map