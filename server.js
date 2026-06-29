const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const OPENROUTER_KEY = process.env.OPENROUTER_KEY;
const PORT = process.env.PORT || 3000;

// Прокси для OpenRouter API (скрывает ключ от клиента)
app.post('/api/chat', async (req, res) => {
    try {
        const { messages, model } = req.body;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://sasha-heating.ru',
                'X-Title': 'Sasha Heating Bot'
            },
            body: JSON.stringify({
                model: model || 'openai/gpt-oss-20b:free',
                messages: messages,
                max_tokens: 200,
                temperature: 0.8
            })
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Приём форм
app.post('/api/lead', express.urlencoded({ extended: true }), async (req, res) => {
    const { name, phone, comment, form } = req.body;

    // Здесь можно отправить в Telegram, email, или базу данных
    console.log('New lead:', { name, phone, comment, form });

    // Отправка в Telegram (опционально)
    const TG_TOKEN = process.env.TG_BOT_TOKEN;
    const TG_CHAT = process.env.TG_CHAT_ID;
    if (TG_TOKEN && TG_CHAT) {
        try {
            const text = `📩 Новая заявка!\n\nИмя: ${name}\nТелефон: ${phone}\nКомментарий: ${comment || 'нет'}\nФорма: ${form || ' основная'}`;
            await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: TG_CHAT, text })
            });
        } catch (e) {
            console.error('Telegram send error:', e);
        }
    }

    res.json({ ok: true });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
