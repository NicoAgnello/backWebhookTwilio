require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => {
  res.json({ message: "Twilio Webhook App corriendo 🚀" });
});

app.post("/api/sms/send", async (req, res) => {
  const { to, body, webhookUrl } = req.body;

  if (!to || !body || !webhookUrl) {
    return res.status(400).json({
      success: false,
      message: "Faltan campos: to, body, webhookUrl",
      data: null,
    });
  }

  const client = require("twilio")(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  const message = await client.messages.create({
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
    body,
    statusCallback: `${webhookUrl}/webhooks/sms-status`,
  });

  return res.status(200).json({
    success: true,
    message: "SMS enviado!",
    data: {
      sid: message.sid,
      status: message.status,
    },
  });
});

app.post("/webhooks/sms-status", (req, res) => {
  const { MessageSid, MessageStatus, ErrorCode } = req.body;

  console.log("📨 Webhook recibido!");
  console.log(`  SID: ${MessageSid}`);
  console.log(`  Estado: ${MessageStatus}`);
  if (ErrorCode) console.log(`  Error: ${ErrorCode}`);

  return res.status(200).send();
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});