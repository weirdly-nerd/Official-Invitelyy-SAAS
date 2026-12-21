import mongoose, { Schema, Document } from "mongoose";

export interface IEvent {
  name: string;
  date: string;
  time: string;
  venue: string;
  venueAddress: string;
  mapUrl?: string;
}

export interface IInvitation extends Document {
  userId: mongoose.Types.ObjectId;
  slug: string;
  templateId: string;
  status: "draft" | "live" | "expired";
  brideFirstName: string;
  brideLastName: string;
  groomFirstName: string;
  groomLastName: string;
  weddingDate: string;
  story?: string;
  events: IEvent[];
  photos: string[];
  musicUrl?: string;
  showRsvp: boolean;
  showWishesWall: boolean;
  showScratchReveal: boolean;
  showCountdown: boolean;
  showMap: boolean;
  customMessage?: string;
  familyDetails?: {
    brideFather?: string;
    brideMother?: string;
    groomFather?: string;
    groomMother?: string;
  };
  visitCount: number;
  publishedAt?: Date;
  expiresAt?: Date;
  paidAmount?: number;
  paymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    venueAddress: { type: String, required: true },
    mapUrl: { type: String },
  },
  { _id: false }
);

const InvitationSchema = new Schema<IInvitation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    templateId: { type: String, required: true },
    status: { type: String, enum: ["draft", "live", "expired"], default: "draft" },
    brideFirstName: { type: String, default: "" },
    brideLastName: { type: String, default: "" },
    groomFirstName: { type: String, default: "" },
    groomLastName: { type: String, default: "" },
    weddingDate: { type: String, default: "" },
    story: { type: String },
    events: { type: [EventSchema], default: [] },
    photos: { type: [String], default: [] },
    musicUrl: { type: String },
    showRsvp: { type: Boolean, default: true },
    showWishesWall: { type: Boolean, default: true },
    showScratchReveal: { type: Boolean, default: true },
    showCountdown: { type: Boolean, default: true },
    showMap: { type: Boolean, default: true },
    customMessage: { type: String },
    familyDetails: {
      brideFather: { type: String },
      brideMother: { type: String },
      groomFather: { type: String },
      groomMother: { type: String },
    },
    visitCount: { type: Number, default: 0 },
    publishedAt: { type: Date },
    expiresAt: { type: Date },
    paidAmount: { type: Number },
    paymentId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Invitation ||
  mongoose.model<IInvitation>("Invitation", InvitationSchema);
