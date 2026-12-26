import { Router, type Response } from "express";
import mongoose from "mongoose";
import { ContentModel } from "../db.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import { createContentSchema, updateContentSchema } from "../validators/schemas.js";

const router = Router();

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const { type, tag, search, pinned } = req.query;

    const filter: Record<string, unknown> = {
      userId: req.userId,
    };

    if (typeof type === "string" && type !== "all" && type.trim()) {
      filter.type = type.trim();
    }

    if (typeof tag === "string" && tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }

    if (pinned === "true") {
      filter.pinned = true;
    }

    if (typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ title: regex }, { notes: regex }, { tags: regex }, { link: regex }];
    }

    const content = await ContentModel.find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .populate("userId", "username");

    res.json({ content });
  } catch (error) {
    console.error("Fetch content error:", error);
    res.status(500).json({ message: "Failed to fetch saved items" });
  }
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const parsed = createContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message || "Invalid content payload",
      errors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const item = await ContentModel.create({
      ...parsed.data,
      userId: req.userId,
    });

    res.status(201).json({
      message: "Content added",
      content: item,
    });
  } catch (error) {
    console.error("Create content error:", error);
    res.status(500).json({ message: "Failed to save content" });
  }
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid content ID" });
    return;
  }

  const parsed = updateContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message || "Invalid update payload",
      errors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const updated = await ContentModel.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { $set: parsed.data },
      { new: true }
    );

    if (!updated) {
      res.status(404).json({ message: "Content not found" });
      return;
    }

    res.json({
      message: "Content updated",
      content: updated,
    });
  } catch (error) {
    console.error("Update content error:", error);
    res.status(500).json({ message: "Failed to update content" });
  }
});

router.patch("/:id/pin", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid content ID" });
    return;
  }

  try {
    const item = await ContentModel.findOne({ _id: id, userId: req.userId });
    if (!item) {
      res.status(404).json({ message: "Content not found" });
      return;
    }

    item.pinned = !item.pinned;
    await item.save();

    res.json({
      message: item.pinned ? "Pinned to top" : "Unpinned",
      content: item,
    });
  } catch (error) {
    console.error("Pin toggle error:", error);
    res.status(500).json({ message: "Failed to toggle pin" });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid content ID" });
    return;
  }

  try {
    const deleted = await ContentModel.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });

    if (!deleted) {
      res.status(404).json({ message: "Content not found" });
      return;
    }

    res.json({ message: "Content deleted" });
  } catch (error) {
    console.error("Delete content error:", error);
    res.status(500).json({ message: "Failed to delete content" });
  }
});

// Backward-compatible delete via body { contentId }
router.delete("/", async (req: AuthRequest, res: Response) => {
  const contentId = req.body?.contentId;
  if (!contentId || !mongoose.Types.ObjectId.isValid(contentId)) {
    res.status(400).json({ message: "Valid contentId is required" });
    return;
  }

  try {
    const deleted = await ContentModel.findOneAndDelete({
      _id: contentId,
      userId: req.userId,
    });

    if (!deleted) {
      res.status(404).json({ message: "Content not found" });
      return;
    }

    res.json({ message: "Content deleted" });
  } catch (error) {
    console.error("Delete content error:", error);
    res.status(500).json({ message: "Failed to delete content" });
  }
});

export default router;
