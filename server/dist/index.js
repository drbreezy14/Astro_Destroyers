import cors from "cors";
import express from "express";
import dialogueRouter from "./routes/dialogue.js";
const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "astro-destroyers-server" });
});
app.use("/api", dialogueRouter);
app.use((_, res) => {
    res.status(404).json({ error: "Not found" });
});
app.listen(port, () => {
    console.log(`Astro Destroyers server listening on http://localhost:${port}`);
});
//# sourceMappingURL=index.js.map