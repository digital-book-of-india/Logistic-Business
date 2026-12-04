const express = require("express");
const botAdminAuth = require("../middleware/botAdminAuth");
const { getUsers, getConversationMessages } = require("../controllers/botAdminController");

const botAdminRouter = express.Router();

const knowledge = require("../controllers/botKnowledgeController");

botAdminRouter.use(botAdminAuth);

// Feed the bot: list (?status=unanswered|answered), add, answer/edit, delete
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
botAdminRouter.get("/knowledge", wrap(knowledge.list));
botAdminRouter.post("/knowledge", wrap(knowledge.create));
botAdminRouter.put("/knowledge/:id", wrap(knowledge.update));
botAdminRouter.delete("/knowledge/:id", wrap(knowledge.remove));
botAdminRouter.get("/users", getUsers);
botAdminRouter.get("/conversations/:conversationId/messages", getConversationMessages);

module.exports = botAdminRouter;