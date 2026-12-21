import mongoose, { Schema } from "mongoose";

/* Models owned by the admin console. Kept together because each is small. */

/** A template created or overridden by an admin. `config` is a validated TemplateConfig. */
export interface ITemplate {
  templateId: string;
  config: Record<string, unknown>;
  active: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    templateId: { type: String, required: true, unique: true, lowercase: true, trim: true },
    config: { type: Schema.Types.Mixed, required: true },
    active: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export interface ICategory {
  slug: string;
  name: string;
  order: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export interface ITestimonial {
  name: string;
  detail: string;
  quote: string;
  published: boolean;
  createdAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    detail: { type: String, default: "", maxlength: 120 },
    quote: { type: String, required: true, maxlength: 600 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export interface IReport {
  invitationId: mongoose.Types.ObjectId;
  slug: string;
  reason: "inappropriate" | "spam" | "impersonation" | "other";
  details?: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    invitationId: { type: Schema.Types.ObjectId, ref: "Invitation", required: true, index: true },
    slug: { type: String, required: true },
    reason: { type: String, enum: ["inappropriate", "spam", "impersonation", "other"], required: true },
    details: { type: String, maxlength: 1000 },
    status: { type: String, enum: ["open", "resolved", "dismissed"], default: "open", index: true },
  },
  { timestamps: true }
);

export interface IAsset {
  url: string;
  publicId?: string;
  bytes: number;
  kind: "photo" | "template-preview";
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const AssetSchema = new Schema<IAsset>(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    bytes: { type: Number, default: 0 },
    kind: { type: String, enum: ["photo", "template-preview"], default: "photo" },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  },
  { timestamps: true }
);

export interface ISettings {
  key: "global";
  requirePaymentToPublish: boolean;
  priceInr: number;
  supportEmail: string;
  showPlaceholderTestimonials: boolean;
}

const SettingsSchema = new Schema<ISettings>(
  {
    key: { type: String, default: "global", unique: true },
    requirePaymentToPublish: { type: Boolean, default: true },
    priceInr: { type: Number, default: 2000, min: 0 },
    supportEmail: { type: String, default: "info@invitelyy.com" },
    showPlaceholderTestimonials: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/** One row per day per metric: "views", "rsvps", "published", "signups". */
export interface IDailyStat {
  day: string;
  metric: string;
  count: number;
}

const DailyStatSchema = new Schema<IDailyStat>({
  day: { type: String, required: true },
  metric: { type: String, required: true },
  count: { type: Number, default: 0 },
});
DailyStatSchema.index({ day: 1, metric: 1 }, { unique: true });

const m = mongoose.models;
export const TemplateModel = (m.Template as mongoose.Model<ITemplate>) || mongoose.model<ITemplate>("Template", TemplateSchema);
export const CategoryModel = (m.Category as mongoose.Model<ICategory>) || mongoose.model<ICategory>("Category", CategorySchema);
export const TestimonialModel =
  (m.Testimonial as mongoose.Model<ITestimonial>) || mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);
export const ReportModel = (m.Report as mongoose.Model<IReport>) || mongoose.model<IReport>("Report", ReportSchema);
export const AssetModel = (m.Asset as mongoose.Model<IAsset>) || mongoose.model<IAsset>("Asset", AssetSchema);
export const SettingsModel = (m.Settings as mongoose.Model<ISettings>) || mongoose.model<ISettings>("Settings", SettingsSchema);
export const DailyStatModel = (m.DailyStat as mongoose.Model<IDailyStat>) || mongoose.model<IDailyStat>("DailyStat", DailyStatSchema);
