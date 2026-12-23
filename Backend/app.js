require("./src/config/env");

const express = require("express");
const path = require("node:path");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// require all routes here
const authRouter = require("./src/routes/auth.routes");
const interviewRouter = require("./src/routes/interview.routes");


app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

if (process.env.NODE_ENV === "production") {
    const dist = path.resolve(__dirname, "../Frontend/dist");
    app.use(express.static(dist));
    app.get(["/", "/login", "/register", "/interview/:interviewId"], (req, res) => {
        res.sendFile(path.join(dist, "index.html"));
    });
}

module.exports = app;
