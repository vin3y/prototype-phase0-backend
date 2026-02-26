import express, {Router} from 'express';
import { getCurrentUser, loginUser, logoutUser, refreshAccessToken, registerUser, SecondStepRegister } from './auth.controller';
import { verifyAccessToken } from '../../middlewares/auth.middleware';

const router:Router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/profileDetails", verifyAccessToken, SecondStepRegister);
router.post("/post", verifyAccessToken, logoutUser);

//current user
router.post("/me", verifyAccessToken, getCurrentUser);




export default router;