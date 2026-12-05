const express = require("express");

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const GRAPH_VERSION = "v27.0";

app.get("/", (req, res) => {
  res.send("PAGE BOT AI is running!");
});

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

function makeReply(message) {
  const text = message.toLowerCase();

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! Welcome to our Facebook Page. How can I help you?";
  }

  if (text.includes("price") || text.includes("presyo")) {
    return "Thank you for asking! Please tell us which product you want to know about.";
  }

  if (text.includes("location") || text.includes("address")) {
    return "Please contact our admin for our exact location.";
  }

  if (text.includes("thank")) {
    return "You're welcome! Thank you for messaging us.";
  }

  if (text.includes("admin") || text.includes("human")) {
    return "Please wait. Our admin will assist you soon.";
  }

  return "Thank you for your message! Our team will get back to you soon.";
}

async function sendMessage(senderId, message) {
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/me/messages?access_token=${PAGE_ACCESS_TOKEN}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      recipient: { id: senderId },
      message: { text: message }
    })
  });

  const result = await response.json();

  if (!response.ok) {
    console.error("Messenger API error:", result);
  }
}

app.post("/webhook", (req, res) => {
  res.sendStatus(200);

  const body = req.body;

  if (body.object !== "page") return;

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      if (event.message && !event.message.is_echo) {
        const senderId = event.sender.id;
        const text = event.message.text;

        if (senderId && text && PAGE_ACCESS_TOKEN) {
          sendMessage(senderId, makeReply(text))
            .catch(error => console.error(error));
        }
      }
    }
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`PAGE BOT AI running on port ${PORT}`);
});
