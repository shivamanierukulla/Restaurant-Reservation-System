import exp from "express";
import User from "../schemas/UserSchema.js";
import Reserv from "../schemas/ResrevationSchema.js";
import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import verifyToken from "../middleware/verifyToken.js";
import dotenv from "dotenv";
dotenv.config();

const authApi = exp.Router();

// Get authenticated user profile
authApi.get(
  "/profile",
  verifyToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");
    res.status(200).json({ user });
  })
);

// Update authenticated user profile
authApi.put(
  "/profile",
  verifyToken,
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (username) user.username = username;
    if (email) user.email = email;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      }
    });
  })
);

// Delete authenticated user profile
authApi.delete(
  "/profile",
  verifyToken,
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndDelete(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await Reserv.deleteMany({ user: req.user.id });
    res.status(200).json({ message: "Profile deleted successfully" });
  })
);

// Register a new user
authApi.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      return res.status(409).json({ message: "Username or email already exists" });
    }

    const hashedPass = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username,
      email,
      password: hashedPass,
      role: "user",
    });

    const token = jwt.sign(
      { id: newUser._id, username: newUser.username, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  })
);

// Login with username and password
authApi.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const dbUser = await User.findOne({ username });
    if (!dbUser) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, dbUser.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: dbUser._id, username: dbUser.username, email: dbUser.email, role: dbUser.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: dbUser._id,
        username: dbUser.username,
        email: dbUser.email,
        role: dbUser.role,
      },
    });
  })
);

export default authApi;