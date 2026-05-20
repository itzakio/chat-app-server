const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const { addUser, removeUser, getUserById, getRoomUsers } = require("./users");
const port = process.env.PORT || 5000;
const app = express();
app.use(cors());

const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "https://chat-app-byakio.vercel.app"],
    methods: ["GET", "POST"],
    credentials: true,
    allowedHeaders: ["my-custom-header"],
  },
});

app.get("/", (req, res) => {
  res.send("Chat app server is running!");
});

io.on("connection", (socket) => {
  console.log(`a user connected with id: ${socket.id}✅`);

  socket.on("join", ({ name, room }, callback) => {
    console.log("join request", name, room);
    const { error, user } = addUser({ id: socket.id, name, room });
    if (error) {
      return callback(error);
    }

    socket.join(room);
    socket.emit("message", { user: "🤖", text: `Welcome ${name} to ${room}` });
    socket.broadcast
      .to(room)
      .emit("message", { user: "🤖", text: `${name} just joined ${room}` });

    const roomUsers = getRoomUsers(room);
    io.to(room).emit("userList", { roomUsers });

    callback();
  });

  socket.on("message", (message) => {
    const user = getUserById(socket.id);
    io.to(user.room).emit("message", {
      user: user.name,
      text: message,
    });
  });

  socket.on("disconnect", () => {
    console.log(`a user disconnected with id: ${socket.id}❌`);
    const user = removeUser(socket.id);
    if (user) {
      io.to(user.room).emit("message", {
        user: "🤖",
        text: `${user.name} just left ${user.room}`,
      });

      const roomUsers = getRoomUsers(user.room);
      io.to(user.room).emit("userList", { roomUsers });
    }
  });
});

server.listen(port, () => {
  console.log(`Chat app listening on port ${port}`);
});
