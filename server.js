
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
        apiKeyFound: Boolean(process.env.OPENAI_API_KEY)
    });
});

app.post("/chat", async (req, res) => {
    try {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(503).json({
                error: "OPENAI_API_KEY topilmadi."
            });
        }

        const openai = new OpenAI({ apiKey });
        const { message } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Xabar yuborilmadi."
            });
        }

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

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`SAKINA server ${PORT}-portda ishga tushdi.`);
});
