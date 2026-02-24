import { Request, Response } from "express";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";
import { UserProfile } from "../../models/userProfile.model";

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

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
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
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const {
      userId,
      yearsOfExperience,
      currentCompany,
      currentRole,
      currentSalary,
      expectedSalary,
      resumeUrl,
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(401)
        .json({ statusCode: 401, message: "user not found" });
    }

    if(user.isProfileCompleted){
        return res.status(400).json({statusCode:400, message: "user details already filled out"});
    }

    const profile = await UserProfile.create({
        userId,
        yearsOfExperience,
        currentCompany,
        currentRole,
        currentSalary,
        expectedSalary,
        resumeUrl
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
