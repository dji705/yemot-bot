const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// מפת הקשות הטלפון (T9)
const t9_map = {
    '3': 'א', '33': 'ב', '333': 'ג',
    '2': 'ד', '22': 'ה', '222': 'ו',
    '6': 'ז', '66': 'ח', '666': 'ט',
    '5': 'י', '55': 'כ', '555': 'ך', '5555': 'ל',
    '4': 'מ', '44': 'ם', '444': 'נ', '4444': 'ן',
    '9': 'ס', '99': 'ע', '999': 'פ', '9999': 'ף',
    '8': 'צ', '88': 'ץ', '888': 'ק',
    '7': 'ר', '77': 'ש', '777': 'ת',
    '0': ' ', '1': '.', '11': ',', '111': '!'
};

// פונקציית תרגום T9
function translateT9(input) {
    if (!input) return "";
    let translated = "";
    const parts = input.split('*');
    for (const part of parts) {
        const sequences = part.match(/(1+|2+|3+|4+|5+|6+|7+|8+|9+|0+)/g) || [];
        for (const seq of sequences) {
            translated += t9_map[seq] || "?";
        }
    }
    return translated;
}

app.post('/api/yemot-bot', async (req, res) => {
    // קבלת הקלט מימות המשיח (הקשות טלפון)
    const rawInput = req.body.ApiPhoneInput || req.body.val || '';
    const userText = translateT9(rawInput);

    try {
        // קריאה ל-Gemini
        const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY}`, {
            contents: [{ parts: [{ text: `הקלט מהטלפון (T9): ${userText}. ענה בקצרה לעניין.` }] }],
            systemInstruction: { parts: [{ text: "אתה עוזר וירטואלי חכם למערכת טלפונית. הטקסט מגיע מהקשות טלפון כשר, ענה תשובות קצרות וברורות בעברית." }] }
        });

        const reply = response.data.candidates[0].content.parts[0].text;

        // החזרת תשובה לימות המשיח (משתנה להקראה)
        res.send(`api_add_variable=TranslatedText,${userText}\napi_add_variable=AiReply,${reply}`);
    } catch (error) {
        console.error("Error:", error);
        res.send("api_add_variable=AiReply,שגיאה בחיבור לבוט");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));