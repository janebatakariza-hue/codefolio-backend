import { Router } from "express";
import { register, login, getProfile } from "../controllers/auth.controller";

// Router is Express's way of grouping related routes.
// We create one here and export it.
// In app.ts we will mount it at /api/auth
// so every route below becomes /api/auth/...

const router = Router();

// POST /api/auth/register
// Called when the user clicks "Join Network" on the signup form
router.post("/register", register);

// POST /api/auth/login
// Called when the user clicks "Connect" on the login form
router.post("/login", login);

// GET /api/auth/profile/:username
// Called when visiting someone's profile page
// e.g. GET /api/auth/profile/jane_doe
router.get("/profile/:username", getProfile);

export default router;
