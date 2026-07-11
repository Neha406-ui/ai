import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer(handler);

    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {
        console.log("Client connected", socket.id);

        socket.on("join_room", (roomCode) => {
            socket.join(roomCode);
            console.log(`User ${socket.id} joined room ${roomCode}`);
            io.to(roomCode).emit("user_joined", socket.id);
        });

        socket.on("start_timer", ({ roomCode, duration }) => {
            let timer = duration;
            const interval = setInterval(() => {
                timer--;
                io.to(roomCode).emit("timer_update", timer);
                if (timer <= 0) {
                    clearInterval(interval);
                    io.to(roomCode).emit("timer_end");
                }
            }, 1000);
        });

        socket.on("submit_answer", (data) => {
            io.to(data.roomCode).emit("player_answered", data);
        });

        socket.on("game_event", (data) => {
            io.to(data.roomCode).emit("game_event_update", data);
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected", socket.id);
        });
    });

    httpServer
        .once("error", (err) => {
            console.error(err);
            process.exit(1);
        })
        .listen(port, () => {
            console.log(`> Ready on http://${hostname}:${port}`);
        });
});
