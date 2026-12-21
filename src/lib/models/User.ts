import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;
  provider: "credentials" | "google";
  plan: "free" | "single" | "business_monthly" | "business_yearly";
  planExpiresAt?: Date;
  role: "user" | "admin";
  suspended?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String },
    avatar: { type: String },
    provider: { type: String, enum: ["credentials", "google"], default: "credentials" },
    plan: {
      type: String,
      enum: ["free", "single", "business_monthly", "business_yearly"],
      default: "free",
    },
    planExpiresAt: { type: Date },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    suspended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
