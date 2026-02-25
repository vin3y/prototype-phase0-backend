import express, {Router} from 'express';
import { registerUser, SecondStepRegister } from './auth.controller';
import { verifyAccessToken } from '../../middlewares/auth.middleware';

const router:Router = express.Router();

router.post("/register", registerUser);
router.post("/profileDetails", verifyAccessToken, SecondStepRegister);



export default router;