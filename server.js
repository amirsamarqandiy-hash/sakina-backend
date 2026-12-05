
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        status: "online",
        message: "SAKINA AI SERVER IS RUNNING"
    });
});

app.get("/check", (req, res) => {
    res.json({
        server: "working",
        apiKeyFound: Boolean(process.env.OPENAI_API_KEY),
        elevenLabsKeyFound: Boolean(process.env.ELEVENLABS_API_KEY),
        voiceIdFound: Boolean(process.env.ELEVENLABS_VOICE_ID)
    });
});

// OpenAI chat
app.post("/chat", async (req, res) => {
    try {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(503).json({
                error: "OPENAI_API_KEY topilmadi."
            });
        }

        const { message } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Xabar yuborilmadi."
            });
        }

        const openai = new OpenAI({ apiKey });

        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content: "Sen SAKINA nomli o'zbek tilida gaplashuvchi shaxsiy AI yordamchisan. Aniq va tabiiy javob ber."
                },
                {
                    role: "user",
                    content: message
                }
            ]
        });

        res.json({
            reply: response.choices[0].message.content
        });

    } catch (error) {
        console.error("AI xatosi:", error.message);

        res.status(500).json({
            error: "SAKINA hozir javob bera olmadi."
        });
    }
});

// ElevenLabs text-to-speech
app.post("/tts", async (req, res) => {
    try {
        const apiKey = process.env.ELEVENLABS_API_KEY;
        const voiceId = process.env.ELEVENLABS_VOICE_ID;
        const { text } = req.body;

        if (!apiKey || !voiceId) {
            return res.status(503).json({
                error: "ElevenLabs sozlamalari Render serverida topilmadi."
            });
        }

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                error: "Ovozga aylantirish uchun matn yuborilmadi."
            });
        }

        const response = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
            {
                method: "POST",
                headers: {
                    "xi-api-key": apiKey,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg"
                },
                body: JSON.stringify({
                    text: text,
                    model_id: "eleven_multilingual_v2"
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("ElevenLabs xatosi:", response.status, errorText);

            return res.status(502).json({
                error: "ElevenLabs ovoz yaratolmadi."
            });
        }

        const audioBuffer = Buffer.from(
            await response.arrayBuffer()
        );

        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Content-Length", audioBuffer.length);
        res.setHeader("Cache-Control", "no-store");

        res.send(audioBuffer);

    } catch (error) {
        console.error("TTS xatosi:", error.message);

        res.status(500).json({
            error: "Ovoz yaratishda server xatoligi yuz berdi."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`SAKINA server ${PORT}-portda ishga tushdi.`);
});