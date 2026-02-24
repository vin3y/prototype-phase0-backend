import { Document, model, Schema } from "mongoose";

export interface IUser extends Document {
  firstname: string;
  lastname: string;
  email: string;
  password:string;
  phone:string;
  dob: Date;
  isProfileCompleted : boolean
}

const userSchema = new Schema<IUser>(
  {
    firstname: {
      type: String,
      required: true,
      trim: true,
    },
    lastname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase : true,
      unique: true,
      trim :true,
    },
    password:{
        type:String,
        required:true,
        select:false
    },
    phone:{
        type:String,
        required :false,
        unique :true,
        sparse :true,
    },
    dob: {
      type: Date,
      required: true,
    },
    isProfileCompleted:{
        type:Boolean,
        default: false
    }

  },
  { timestamps: true },
);


export const User = model<IUser>("User", userSchema);