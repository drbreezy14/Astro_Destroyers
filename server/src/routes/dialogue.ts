import { Router } from "express";
import { NarrativeEventPayload } from "../types.js";
import { generateNarrativeLine } from "../narrative/generator.js";
import { getFallbackLine } from "../narrative/eventTemplates.js";

const router = Router();

router.post("/dialogue", async (req, res) => {
  const payload = req.body as NarrativeEventPayload;

  if (!payload || !payload.type) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const fallback = getFallbackLine(payload);

  try {
    const line = generateNarrativeLine(payload);
    return res.json(line ?? fallback);
  } catch (err) {
    console.error("Dialogue generation failed:", err);
    return res.json(fallback);
  }
});

export default router;
