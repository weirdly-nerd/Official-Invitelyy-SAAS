import mongoose, { Schema, Document } from "mongoose";

export interface IRsvp extends Document {
  invitationId: mongoose.Types.ObjectId;
  guestName: string;
  phone?: string;
  email?: string;
  attending: "yes" | "no" | "maybe";
  guestCount: number;
  message?: string;
  dietary?: string;
  createdAt: Date;
}

const RsvpSchema = new Schema<IRsvp>(
  {
    invitationId: { type: Schema.Types.ObjectId, ref: "Invitation", required: true, index: true },
    guestName: { type: String, required: true, trim: true },
    phone: { type: String },
    email: { type: String },
    attending: { type: String, enum: ["yes", "no", "maybe"], required: true },
    guestCount: { type: Number, default: 1, min: 1 },
    message: { type: String },
    dietary: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Rsvp || mongoose.model<IRsvp>("Rsvp", RsvpSchema);
