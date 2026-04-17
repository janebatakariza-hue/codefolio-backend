import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User, { IUser, AccountStatus } from "../models/user.model";

// ─────────────────────────────────────────────
// TYPES
//
// These describe what each service function
// expects to receive and what it returns.
// ─────────────────────────────────────────────

// What the register function needs from the request body
interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

// What the login function needs
interface LoginInput {
  email: string;
  password: string;
}

// What both register and login return back to the controller
interface AuthResult {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    bio?: string;
    avatarUrl?: string;
    projectCount: number;
    views: number;
    bookmarks: number;
  };
}

// ─────────────────────────────────────────────
// HELPER — generate a JWT token
//
// A JWT (JSON Web Token) is a string we give to the user
// after login. They send it with every future request
// to prove who they are. It expires after 7 days.
// ─────────────────────────────────────────────

const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;

  // If JWT_SECRET is missing in .env, crash immediately — better than a silent bug
  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  return jwt.sign(
    { id: userId }, // payload — data stored inside the token
    secret,
    { expiresIn: "7d" }, // token expires after 7 days
  );
};

// ─────────────────────────────────────────────
// REGISTER SERVICE
//
// Steps:
// 1. Check if email or username is already taken
// 2. Hash the password (never store plain text!)
// 3. Create the user in the database
// 4. Generate a token
// 5. Return the token + user info
// ─────────────────────────────────────────────

export const registerService = async (
  input: RegisterInput,
): Promise<AuthResult> => {
  const { username, email, password } = input;

  // Step 1 — check for duplicates
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw new Error("An account with this email already exists");
  }

  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    throw new Error("This username is already taken");
  }

  // Step 2 — hash the password
  // bcrypt salt rounds = 12 means it does 2^12 rounds of hashing.
  // Higher = more secure but slower. 12 is the industry standard.
  const hashedPassword = await bcrypt.hash(password, 12);

  // Step 3 — create user in MongoDB
  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  });

  // Step 4 — generate JWT token
  const token = generateToken(user._id.toString());

  // Step 5 — return result (never include the password!)
  return {
    token,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      projectCount: user.projectCount,
      views: user.views,
      bookmarks: user.bookmarks,
    },
  };
};

// ─────────────────────────────────────────────
// LOGIN SERVICE
//
// Steps:
// 1. Find user by email (with password — it's hidden by default)
// 2. Check if the account is suspended
// 3. Compare the provided password with the stored hash
// 4. Generate a token
// 5. Return the token + user info
// ─────────────────────────────────────────────

export const loginService = async (input: LoginInput): Promise<AuthResult> => {
  const { email, password } = input;

  // Step 1 — find user and explicitly select password
  // We use .select("+password") because in the model we set select: false
  // to hide it by default. Here we actually need it to verify.
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    // Use a vague message — don't tell attackers if the email exists or not
    throw new Error("Invalid email or password");
  }

  // Step 2 — check if account is suspended
  if (user.status === AccountStatus.Suspended) {
    throw new Error("Your account has been suspended. Contact support.");
  }

  // Step 3 — compare password
  // bcrypt.compare hashes the input and checks if it matches the stored hash
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new Error("Invalid email or password");
  }

  // Step 4 — generate token
  const token = generateToken(user._id.toString());

  // Step 5 — return result
  return {
    token,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      projectCount: user.projectCount,
      views: user.views,
      bookmarks: user.bookmarks,
    },
  };
};

// ─────────────────────────────────────────────
// GET PROFILE SERVICE
//
// Returns a user's public profile by their username.
// Used when someone visits /profile/:username
// ─────────────────────────────────────────────

export const getProfileService = async (
  username: string,
): Promise<Partial<IUser>> => {
  // Partial<IUser> means we return SOME fields of IUser, not all.
  // We never return the password, even if select:false wasn't set.

  const user = await User.findOne({ username }).select(
    "-password -__v", // exclude password and the internal __v field
  );

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};
