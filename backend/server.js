
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Gemini API configuration
if (!process.env.GEMINI_API_KEY) {
    console.error("ERROR: GEMINI_API_KEY is missing in .env file");
    process.exit(1);
}

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Resume Analysis API
app.post("/analyze", async (req, res) => {
    try {
        const { prompt } = req.body;

        // Validate input
        if (!prompt || typeof prompt !== "string") {
            return res.status(400).json({
                error: "Please provide a valid prompt."
            });
        }

        if (prompt.length > 100000) {
            return res.status(413).json({
                error: "The submitted content is too large."
            });
        }

        // Send request to Gemini
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                temperature: 0.2
            }
        });

        // Return AI response
        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        res.json({
            result: response.text
        });

    } catch (error) {
        console.error("Gemini API Error:", error.message);

        res.status(500).json({
            error: "AI analysis failed. Please try again later."
        });
    }
});

// Health check
app.get("/", (req, res) => {
    res.send("AI Career Copilot Backend is running!");
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
});
