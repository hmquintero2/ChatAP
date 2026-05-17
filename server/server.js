const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

let users = [];
let messages = [];

io.on("connection", (socket) => {

    console.log("Usuario conectado:", socket.id);

    socket.on("join-chat", (username) => {

        socket.username = username;

        users.push({
            id: socket.id,
            username
        });

        io.emit("users-list", users);

        io.emit("notification", {
            message: `${username} se unió al chat`
        });

        socket.emit("chat-history", messages);
    });

    socket.on("send-message", (data) => {

        const messageData = {
            username: socket.username,
            message: data,
            time: new Date().toLocaleTimeString()
        };

        messages.push(messageData);

        if (messages.length > 20) {
            messages.shift();
        }

        io.emit("receive-message", messageData);
    });
        socket.on("typing", () => {

        socket.broadcast.emit("show-typing", {
            username: socket.username
        });
    });

    socket.on("stop-typing", () => {

        socket.broadcast.emit("hide-typing");
    });

    socket.on("disconnect", () => {

        const disconnectedUser = users.find(
            user => user.id === socket.id
        );

        users = users.filter(
            user => user.id !== socket.id
        );

        io.emit("users-list", users);

        if (disconnectedUser) {
            io.emit("notification", {
                message: `${disconnectedUser.username} salió del chat`
            });
        }

        console.log("Usuario desconectado:", socket.id);
    });
});

server.listen(3000, () => {
    console.log("Servidor ejecutándose en puerto 3000");
});