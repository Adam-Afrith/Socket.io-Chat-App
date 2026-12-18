const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 3001;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const MAX_NAME_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 500;

const app = express();
app.use(cors({ origin: CLIENT_URL }));

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Socket.IO chat server is running" });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: CLIENT_URL } });

// socket.id -> username
const users = new Map();

const isNameTaken = (name) =>
  [...users.values()].some((n) => n.toLowerCase() === name.toLowerCase());

const broadcastUsers = () => io.emit("users", [...users.values()]);

io.on("connection", (socket) => {
  // A user picks a name before they can chat.
  socket.on("join", (rawName, ack) => {
    const name = String(rawName || "").trim();

    if (!name || name.length > MAX_NAME_LENGTH) {
      return ack?.({ ok: false, error: `Enter a name up to ${MAX_NAME_LENGTH} characters.` });
    }
    if (isNameTaken(name)) {
      return ack?.({ ok: false, error: "That name is taken. Try another one." });
    }

    users.set(socket.id, name);
    ack?.({ ok: true, name });

    socket.broadcast.emit("notice", `${name} joined the chat`);
    broadcastUsers();
  });

  socket.on("chat message", (rawText) => {
    const name = users.get(socket.id);
    const text = String(rawText || "").trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!name || !text) return;

    io.emit("chat message", {
      id: `${socket.id}-${Date.now()}`,
      user: name,
      text,
      time: Date.now(),
    });
  });

  socket.on("typing", (isTyping) => {
    const name = users.get(socket.id);
    if (!name) return;
    socket.broadcast.emit("typing", { user: name, isTyping: Boolean(isTyping) });
  });

  socket.on("disconnect", () => {
    const name = users.get(socket.id);
    if (!name) return;

    users.delete(socket.id);
    io.emit("notice", `${name} left the chat`);
    io.emit("typing", { user: name, isTyping: false });
    broadcastUsers();
  });
});

server.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});
