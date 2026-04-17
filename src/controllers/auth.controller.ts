import { Request, Response } from "express";
import {
  registerService,
  loginService,
  getProfileService,
} from "../services/auth.service";

// ─────────────────────────────────────────────
// REQUEST BODY TYPES
//
// These interfaces define exactly what we expect
// from the client in each request body.
// ─────────────────────────────────────────────

interface RegisterBody {
  username: string;
  email: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

// ─────────────────────────────────────────────
// THE CONTROLLER'S JOB
//
// The controller does NOT contain business logic.
// Its only job is:
//   1. Receive the request
//   2. Validate the input (basic checks)
//   3. Call the correct service
//   4. Send back the response (or error)
//
// This clean separation is called the
// Controller → Service → Model pattern.
// ─────────────────────────────────────────────

// POST /api/auth/register
export const register = async (
  req: Request<{}, {}, RegisterBody>,
  res: Response,
): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    // Basic validation — check that required fields exist
    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Username, email, and password are all required",
      });
      return; // stop here — don't continue to the service
    }

    // Call the service — it does the real work
    const result = await registerService({ username, email, password });

    // Send success response
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: result,
    });
  } catch (error) {
    // The service throws errors with helpful messages
    // We catch them here and send them back to the client
    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: "An unexpected error occurred",
      });
    }
  }
};

// POST /api/auth/login
export const login = async (
  req: Request<{}, {}, LoginBody>,
  res: Response,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const result = await loginService({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        // 401 = Unauthorized
        success: false,
        message: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: "An unexpected error occurred",
      });
    }
  }
};

// GET /api/auth/profile/:username
export const getProfile = async (
  req: Request<{ username: string }>, // username comes from the URL, not the body
  res: Response,
): Promise<void> => {
  try {
    const { username } = req.params;

    const profile = await getProfileService(username);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({
        // 404 = Not Found
        success: false,
        message: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: "An unexpected error occurred",
      });
    }
  }
};
