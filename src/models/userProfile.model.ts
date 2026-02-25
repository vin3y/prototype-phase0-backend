import { Document, Types, Schema, model } from "mongoose";

export interface IUserProfile extends Document {
  userId: Types.ObjectId;
  yearsOfExperience: number;
  currentCompany: string;
  currentRole: string;
  // currentLocation?:string;
  currentSalary: number;
  expectedSalary: number;
  resumeUrl?: string;
}

const userProfileSchema = new Schema<IUserProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min:0,
      max:50
    },
    currentCompany: {
      type: String,
      required: true,
    },
    currentRole: {
      type: String,
      required: true,
    },
    currentSalary: {
      type: Number,
      required: true,
      min:0
    },
    expectedSalary: {
      type: Number,
      required: true,
      min:0
    },
    resumeUrl: { type: String, required: false },
  },
  { timestamps: true },
);

export const UserProfile = model<IUserProfile>("UserProfile", userProfileSchema);
