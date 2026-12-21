const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { clientUrls } = require("./config/env");

const app = express();

app.set("trust proxy", 1); // needed behind Render/Railway proxies for correct client IPs
app.use(helmet());
app.use(
  cors({
    origin(origin, cb) {
      // allow same-origin / curl (no Origin header) and configured frontends
      if (!origin || clientUrls.includes(origin)) return cb(null, true);
      cb(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => res.json({ status: "ok", service: "healthcare-api" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, please try again later" },
});

app.use("/api/auth", authLimiter, require("./routes/auth"));
app.use("/api/prescriptions", require("./routes/prescriptions"));
app.use("/api/dashboard", require("./routes/dashboard"));
app.use("/api/users", require("./routes/users"));
app.use("/api/appointments", require("./routes/appointments"));
app.use("/api/records", require("./routes/records"));
app.use("/api/medicines", require("./routes/medicines"));

app.use((_req, res) => res.status(404).json({ message: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Invalid input" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

module.exports = app;
