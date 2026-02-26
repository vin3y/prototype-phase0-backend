import { Document, model, Schema } from "mongoose";
import bcrypt from "bcrypt";

export interface IUser extends Document {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phone: string;
  dob: Date;
  isProfileCompleted: boolean;
  refreshToken?: string;
  refreshTokenExpiresAt?: Date;
  comparePassword(canditatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    firstname: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    lastname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    phone: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    isProfileCompleted: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    refreshTokenExpiresAt: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (this: IUser) {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (
  this: IUser,
  canditatePassword: string,
) {
  return bcrypt.compare(canditatePassword, this.password);
};

export const User = model<IUser>("User", userSchema);
