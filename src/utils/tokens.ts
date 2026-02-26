import * as jwt from "jsonwebtoken";

export const generateAccessToken = (userId: string, email: string) => {
  return jwt.sign({ userId, email }, process.env.JWT_SECRET_KEY as string, {
    expiresIn: "2hr",
  });
};

export const genreateRefreshToken = (userId: string, email: string) => {
  return jwt.sign({ userId, email }, process.env.JWT_REFRESH_SECRET_KEY as string, {
    expiresIn: "10d",
  });
};
