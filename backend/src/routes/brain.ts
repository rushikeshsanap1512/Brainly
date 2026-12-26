import { Router, type Response } from "express";
import { ContentModel, LinkModel, UserModel } from "../db.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import { generateShareHash } from "../utils/random.js";
import { shareBrainSchema } from "../validators/schemas.js";

const router = Router();

router.get("/share/status", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const existingLink = await LinkModel.findOne({ userId: req.userId });
    res.json({
      shared: Boolean(existingLink),
      hash: existingLink?.hash ?? null,
    });
  } catch (error) {
    console.error("Share status error:", error);
    res.status(500).json({ message: "Failed to check share status" });
  }
});

router.post("/share", authMiddleware, async (req: AuthRequest, res: Response) => {
  const parsed = shareBrainSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Field 'share' must be a boolean" });
    return;
  }

  try {
    if (parsed.data.share) {
      const existingLink = await LinkModel.findOne({ userId: req.userId });
      if (existingLink) {
        res.json({
          shared: true,
          hash: existingLink.hash,
        });
        return;
      }

      const hash = generateShareHash(12);
      await LinkModel.create({
        userId: req.userId,
        hash,
      });

      res.status(201).json({
        shared: true,
        hash,
      });
    } else {
      await LinkModel.deleteOne({ userId: req.userId });
      res.json({
        shared: false,
        hash: null,
        message: "Public link disabled",
      });
    }
  } catch (error) {
    console.error("Share toggle error:", error);
    res.status(500).json({ message: "Failed to update share settings" });
  }
});

router.get("/:shareLink", async (req, res: Response) => {
  try {
    const hash = req.params.shareLink;
    const link = await LinkModel.findOne({ hash });

    if (!link) {
      res.status(404).json({ message: "This shared brain link does not exist or was disabled" });
      return;
    }

    const [user, content] = await Promise.all([
      UserModel.findById(link.userId).select("username"),
      ContentModel.find({ userId: link.userId }).sort({ pinned: -1, createdAt: -1 }),
    ]);

    if (!user) {
      res.status(404).json({ message: "Owner account not found" });
      return;
    }

    res.json({
      username: user.username,
      content,
    });
  } catch (error) {
    console.error("Fetch shared brain error:", error);
    res.status(500).json({ message: "Failed to load shared brain" });
  }
});

export default router;
