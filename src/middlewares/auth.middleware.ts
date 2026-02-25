import { Request, Response, NextFunction } from "express";
import * as jwt from 'jsonwebtoken';

export interface AuthRequest extends Request{
    user?:{
        userId:string;
        email:string;
    }
}

export const verifyAccessToken = (req: AuthRequest, res:Response, next:NextFunction)=>{
    const token = req.cookies.accessToken;
    if(!token){
        return res.status(401).json({statusCode: 401, message : "Unauthorized request"});
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as {userId :string; email:string};
        req.user =decoded;
        next();
    }catch(error){
        return res.status(401).json({statusCode : 401, message : "Invalid or expired token"})
    }
}