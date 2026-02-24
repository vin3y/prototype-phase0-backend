import express, {Router} from 'express';
import { registerUser, SecondStepRegister } from './auth.controller';

const router:Router = express.Router();

router.post("/register", registerUser);
router.post("/profileDetails", SecondStepRegister);



export default router;