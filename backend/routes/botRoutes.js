const express = require("express");
const multer = require("multer");
const {
  sendMessage,
  listConversations,
  getConversationMessages,
  scanMessage
} = require("../controllers/botController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const botRouter = express.Router();

botRouter.post("/message", sendMessage);
botRouter.post("/scan", upload.single("image"), scanMessage);
botRouter.get("/conversations/:userId", listConversations);
botRouter.get("/conversations/:conversationId/messages", getConversationMessages);

module.exports = botRouter;
