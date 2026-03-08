import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { runSupportAgent } from "./agent/agent.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(join(__dirname, "..", "public")));

app.post("/api/ask", async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Missing or invalid 'message' field" });
  }
  try {
    const reply = await runSupportAgent(message.trim());
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Agent failed. Check server logs." });
  }
});

const port = process.env.PORT ?? 3000;
app.listen(port, () => {
  console.log(`Support agent UI: http://localhost:${port}`);
});
