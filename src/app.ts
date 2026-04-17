import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes";

// Load environment variables from .env file
dotenv.config();

const app = express();

// ─────────────────────────────────────────────
// MIDDLEWARE
// These run on EVERY request before it reaches your routes
// ─────────────────────────────────────────────

// cors() allows the frontend (running on localhost:5173)
// to make requests to this backend (running on localhost:5000)
// Without this, the browser blocks cross-origin requests
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// express.json() parses the request body as JSON
// Without this, req.body would be undefined
app.use(express.json());

// ─────────────────────────────────────────────
// ROUTES
// Mount each router at its base path
// ─────────────────────────────────────────────

// All auth routes live under /api/auth
app.use("/api/auth", authRoutes);

// Health check — a simple route to confirm the server is running
app.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "Korvex API is running" });
});

export default app;
