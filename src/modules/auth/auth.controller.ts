import { Request, Response } from "express";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";
import { UserProfile } from "../../models/userProfile.model";
import * as jwt from "jsonwebtoken";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { generateAccessToken, genreateRefreshToken } from "../../utils/tokens";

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

    const accessToken = generateAccessToken(user._id.toString(), user.email);
    const refreshToken = genreateRefreshToken(user._id.toString(), user.email);

    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 10);

    user.refreshToken = refreshToken;
    user.refreshTokenExpiresAt = refreshExpiry;
    await user.save();

    const safeUser = await User.findById(user._id).select("-password -refreshToken -refreshTokenExpiresAt");

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    }
    )
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 10 * 24 * 60 * 60 * 1000,});


    return res.status(201).json({
      statusCode: 201,
      message: "User Registered Successfully",
      user: safeUser,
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

    if (!userId) {
      return res.status(401).json({ statusCode: 401, message: "Unauthorized" });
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

    if (!user) {
      return res.status(401).json({ status: 401, message: "User not found!" });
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
    const user = await User.findOne({ email }).select(
      "+password +refreshToken",
    );

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user._id.toString(), user.email);

    const refreshToken = genreateRefreshToken(user._id.toString(), user.email);
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 10);

    user.refreshToken = refreshToken;
    user.refreshTokenExpiresAt = refreshExpiry;
    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 10 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      statusCode: 200,
      message: "Login successful",
    });
  } catch (error) {
    return res.status(500).json({ statusCode: 500, message: "Server error" });
  }
};

export const refreshAccessToken = async (
  req: AuthRequest,
  res: Response,
): Promise<Response> => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res
      .status(401)
      .json({ statusCode: 401, message: "Refresh token missing" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET_KEY as string,
    ) as { userId: string; email: string };

    const user = await User.findById(decoded.userId).select("+refreshToken +refreshTokenExpiresAt");

    if (!user || user.refreshToken !== token) {
      return res
        .status(403)
        .json({ statusCode: 403, message: "Invalid refresh token" });
    }

    if (
      !user.refreshTokenExpiresAt ||
      user.refreshTokenExpiresAt < new Date()
    ) {
      user.refreshToken = undefined;
      user.refreshTokenExpiresAt = undefined;
      await user.save();

      return res.status(403).json({
        message: "Refresh token expired, please login again",
      });
    }

    const newAccessToken = generateAccessToken(
      user._id.toString(),
      user.email,
    );

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Access token refreshed",
    });
  } catch (error) {
    return res.status(403).json({
      statusCode: 403,
      message: "Invalid or expired refresh token",
    });
  }
};

export const logoutUser = async (
  req: AuthRequest,
  res: Response,
): Promise<Response> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await User.findByIdAndUpdate(userId, {
      $unset :{
        refreshToken :"",
        refreshTokenExpiresAt : ""
      }
    });

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
    });
  }
};


//get user route

export const getCurrentUser =async (req:AuthRequest, res:Response) : Promise<Response> =>{
    try{
        if(!req.user){
            return res.status(401).json({statusCode: 401, message: "Unauthorized!"});
        }

        const user =await User.findById(req.user.userId).select("-password -refreshToken -refreshTokenExpiresAt");

        if(!user){
            return res.status(401).json({statusCode:401, message : "User not found"});
        }

        return res.status(200).json({statusCode:200, user});
    }catch(error){
        return res.status(500).json({statusCode: 500, message : "Server error"});
    }
}