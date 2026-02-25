import { Request, Response } from "express";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";
import { UserProfile } from "../../models/userProfile.model";
import * as jwt from "jsonwebtoken";
import { AuthRequest } from "../../middlewares/auth.middleware";



export const registerUser = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const { firstname, lastname, email, password, dob } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        statusCode: 400,
        message: "User Already Exists",
      });
    }

    const user = await User.create({
      firstname,
      lastname,
      email,
      password,
      dob,
    });

    return res.status(201).json({
      statusCode: 201,
      message: "User Registered Successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      statusCode: 500,
      message: "Server error",
    });
  }
};

export const SecondStepRegister = async (
  req: AuthRequest,
  res: Response,
): Promise<Response> => {
  try {

    const userId = req.user?.userId;
    
    if(!userId){
        return res.status(401).json({statusCode :401, message : "Unauthorized"});
    }

    const {
      yearsOfExperience,
      currentCompany,
      currentRole,
      currentSalary,
      expectedSalary,
      resumeUrl,
    } = req.body;

    const user = await User.findById(userId);

    if(!user){
        return res.status(401).json({status:401, message:"User not found!"});
    }

    if (user.isProfileCompleted) {
      return res
        .status(400)
        .json({ statusCode: 400, message: "Profile Already Completed" });
    }

    const profile = await UserProfile.create({
      userId,
      yearsOfExperience,
      currentCompany,
      currentRole,
      currentSalary,
      expectedSalary,
      resumeUrl,
    });

    user.isProfileCompleted = true;
    await user.save();

    return res.status(201).json({
      statusCode: 201,
      message: "Profile completed successfully",
      profile,
    });
  } catch (error) {
    return res.status(500).json({
      statusCode: 500,
      message: "Server error",
    });
  }
};

export const loginUser = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select("+password +refreshToken");

    if (!user || !(await user.comparePassword(password))) {
       return res.status(401).json({ message: "Invalid credentials" });
    }

    const secret = process.env.JWT_SECRET_KEY as string;

    const expiresIn = (process.env.JWT_KEY_EXPIRY ||
      "7d") as jwt.SignOptions["expiresIn"];

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      secret,
      { expiresIn },
    );

    return res.cookie("accessToken", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: "Server error" });
  }
};
