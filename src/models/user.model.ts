import mongoose, { Document, Schema } from "mongoose";

// ─────────────────────────────────────────────
// ENUMS
// These are the only allowed values for role and status.
// TypeScript will error if you try to use anything else.
// ─────────────────────────────────────────────

export enum UserRole {
  Admin = "admin",
  User = "user",
}

export enum AccountStatus {
  Active = "active",
  Suspended = "suspended",
}

// ─────────────────────────────────────────────
// INTERFACE — the shape of a User object
//
// IUser describes what a User document looks like.
// Document comes from Mongoose — it adds things like .save(), ._id etc.
//
// Everything the frontend shows about a user lives here:
// username, email, bio, avatar, stats (projectCount, views, bookmarks)
// ─────────────────────────────────────────────

export interface IUser extends Document {
  username: string;
  email: string;
  password: string; // stored as a bcrypt hash — never plain text
  role: UserRole;
  status: AccountStatus;
  bio?: string; // optional — user may not fill it in
  avatarUrl?: string; // optional — profile picture URL
  projectCount: number; // how many projects they've uploaded
  views: number; // how many times their profile was viewed
  bookmarks: number; // how many bookmarks they have
  createdAt: Date; // auto-set by Mongoose
  updatedAt: Date; // auto-set by Mongoose
}

// ─────────────────────────────────────────────
// SCHEMA — tells Mongoose how to store the User in MongoDB
//
// Each field maps to the IUser interface above.
// We add validation rules (required, unique, minlength, etc.)
// that run before saving to the database.
// ─────────────────────────────────────────────

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true, // removes spaces from start/end
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true, // stores email as lowercase always
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // IMPORTANT: password is NEVER returned in queries by default
    },
    role: {
      type: String,
      enum: Object.values(UserRole), // only "admin" or "user" allowed
      default: UserRole.User, // everyone starts as a regular user
    },
    status: {
      type: String,
      enum: Object.values(AccountStatus),
      default: AccountStatus.Active,
    },
    bio: {
      type: String,
      maxlength: [300, "Bio cannot exceed 300 characters"],
    },
    avatarUrl: {
      type: String,
    },
    projectCount: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    bookmarks: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // auto-adds createdAt and updatedAt fields
  },
);

// ─────────────────────────────────────────────
// THE MODEL
//
// User is what you import in other files to query the database.
// Example: User.find(), User.findById(), User.create()
// ─────────────────────────────────────────────

const User = mongoose.model<IUser>("User", UserSchema);

export default User;
