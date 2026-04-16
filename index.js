import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const TOKEN = process.env.BOT_TOKEN;
const API = `https://api.telegram.org/bot${TOKEN}`;

const app = express();
app.use(express.json());

// Webhook endpoint
app.post("/webhook", async (req, res) => {
  const update = req.body;

  try {
    // 1. Якщо користувач написав текст
    if (update.message) {
      const chatId = update.message.chat.id;

      await axios.post(`${API}/sendMessage`, {
        chat_id: chatId,
        text: "Відміть звички за сьогодні:",
        reply_markup: {
          inline_keyboard: [
            [
              { text: "Підйом", callback_data: "wake" },
              { text: "Зарядка", callback_data: "warmup" }
            ],
            [
              { text: "Тренування", callback_data: "training" },
              { text: "Харчування", callback_data: "food" }
            ],
            [
              { text: "Вода", callback_data: "water" },
              { text: "Сон", callback_data: "sleep" }
            ]
          ]
        }
      });
    }

    // 2. Якщо користувач натиснув кнопку
    if (update.callback_query) {
      const chatId = update.callback_query.message.chat.id;
      const data = update.callback_query.data;
      const callbackId = update.callback_query.id;

      // Прибрати "крутилку"
      await axios.post(`${API}/answerCallbackQuery`, {
        callback_query_id: callbackId
      });

      // Відповідь користувачу
      await axios.post(`${API}/sendMessage`, {
        chat_id: chatId,
        text: `Ти відмітив(ла): ${data}`
      });
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("Error:", err.response?.data || err.message);
    res.sendStatus(500);
  }
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Bot running on port ${PORT}`));
