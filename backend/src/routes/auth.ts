import { Router, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../db.js";
import { JWT_SECRET } from "../config.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import { signinSchema, signupSchema } from "../validators/schemas.js";

const router = Router();

router.post("/signup", async (req, res: Response) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message || "Invalid signup details",
      errors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const username = parsed.data.username.toLowerCase();
  const { password } = parsed.data;

  try {
    const existing = await UserModel.findOne({ username });
    if (existing) {
      res.status(409).json({ message: "That username is already taken" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      username,
      password: hashedPassword,
    });

    const token = jwt.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      res.status(409).json({ message: "That username is already taken" });
      return;
    }
    console.error("Signup error:", error);
    res.status(500).json({ message: "Something went wrong while signing up" });
  }
});

router.post("/signin", async (req, res: Response) => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message || "Username and password are required",
    });
    return;
  }

  const username = parsed.data.username.toLowerCase();
  const { password } = parsed.data;

  try {
    const user = await UserModel.findOne({ username });
    if (!user) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    const token = jwt.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Signed in successfully",
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Something went wrong while signing in" });
  }
});

router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await UserModel.findById(req.userId).select("_id username createdAt");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({
      user: {
        id: user._id.toString(),
        username: user.username,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Failed to load user profile" });
  }
});

export default router;
