import { Router } from 'express';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validator.middleware.js';
import { userRegisterValidator, userLoginValidator } from '../validators/user.validator.js';
import { getCurrentUser, loginUser, logoutUser, refreshAccessToken, registerUser } from "../controllers/user.controller.js"

const router = Router();


// register route
router.route('/register').post(userRegisterValidator(), validate, registerUser)

// login route
router.route('/login').post(userLoginValidator(), validate, loginUser)

// logout route
router.route('/logout').post(verifyJWT, logoutUser)

// current user route
router.route('/current-user').get(verifyJWT, getCurrentUser)

// refresh token route
router.route('/refresh-token').post(verifyJWT, refreshAccessToken)


export default router;