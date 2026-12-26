import mongoose, { Schema, model, type Types } from "mongoose";
import { MONGODB_URI } from "./config.js";

export type ContentType = "youtube" | "twitter" | "article" | "document" | "note";

export interface IUser {
  username: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IContent {
  title: string;
  link?: string;
  notes?: string;
  type: ContentType;
  tags: string[];
  pinned: boolean;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILink {
  hash: string;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
    },
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const ContentSchema = new Schema<IContent>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    link: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000,
    },
    type: {
      type: String,
      enum: ["youtube", "twitter", "article", "document", "note"],
      default: "article",
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

ContentSchema.index({ userId: 1, pinned: -1, createdAt: -1 });
ContentSchema.index({ userId: 1, type: 1 });
ContentSchema.index({ userId: 1, tags: 1 });

const LinkSchema = new Schema<ILink>(
  {
    hash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

export const UserModel = model<IUser>("User", UserSchema);
export const ContentModel = model<IContent>("Content", ContentSchema);
export const LinkModel = model<ILink>("Link", LinkSchema);

export async function connectDB(): Promise<void> {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");
}
