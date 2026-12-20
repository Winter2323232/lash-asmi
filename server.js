
const http = require("http");
const fs = require("fs");
const path = require("path");

// Читаем настройки из .env.local
const envPath = path.join(__dirname, ".env.local");

if (fs.existsSync(envPath)) {
  const env = fs.readFileSync(envPath, "utf8");

  env.split(/\r?\n/).forEach(line => {
    const [key, ...values] = line.split("=");
    if (key && values.length) {
      process.env[key.trim()] = values.join("=").trim();
    }
  });
}

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_IDS = [
  "7940687935",
  "871515466"
];

console.log("Токен загружен:", !!TOKEN);
console.log("Chat IDs:", CHAT_IDS);
console.log("Путь к настройкам:", envPath);

const root = __dirname;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/bookings") {
    console.log("ПОЛУЧЕНА ЗАЯВКА ОТ САЙТА");

    if (!TOKEN || CHAT_IDS.length === 0) {
      res.writeHead(500);
      return res.end("Telegram settings are missing");
    }

    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10000) {
          throw new Error("Request too large");
        }
      }
      const data = JSON.parse(body);

      const message =
        "🌸 НОВАЯ ЗАПИСЬ НА РЕСНИЦЫ\n\n" +
        "👤 Имя: " + data.name + "\n" +
        "📞 Телефон: " + data.phone + "\n" +
        "💅 Услуга: " + data.service + "\n" +
        "📅 Дата: " + data.date + "\n" +
        "🕒 Время: " + (data.time || "Любое удобное") + "\n" +
        "💬 Комментарий: " + (data.comment || "Нет");

const results = await Promise.all(
  CHAT_IDS.map(async (chatId) => {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await telegramResponse.json();
    console.log("Ответ Telegram:", result);

    if (!result.ok) {
      throw new Error(result.description);
    }
  })
);

if (!result.ok) {
  throw new Error(result.description || "Telegram rejected the message");
}

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ success: true }));

    } catch (error) {
      console.error(error);
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ success: false }));
    }
  }

  if (req.method !== "GET") {
    res.writeHead(405);
    return res.end("Method not allowed");
  }

  let requestedPath = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname
  );

  if (requestedPath === "/") {
    requestedPath = "/lash_asmi_salon_design.html";
  }

  const filePath = path.resolve(root, "." + requestedPath);

  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      return res.end("File not found");
    }

    const type = mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(content);
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log("Сайт запущен: http://localhost:3000");
});
