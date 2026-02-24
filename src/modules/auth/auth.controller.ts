import { Request, Response } from "express";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";
import mongoose from "mongoose";



export const registerUser = async (
  req: Request,
  res: Response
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



