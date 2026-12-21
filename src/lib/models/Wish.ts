import mongoose, { Schema, Document } from "mongoose";

export interface IWish extends Document {
  invitationId: mongoose.Types.ObjectId;
  name: string;
  message: string;
  approved: boolean;
  createdAt: Date;
}

const WishSchema = new Schema<IWish>(
  {
    invitationId: { type: Schema.Types.ObjectId, ref: "Invitation", required: true, index: true },
    name: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    approved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Wish || mongoose.model<IWish>("Wish", WishSchema);
