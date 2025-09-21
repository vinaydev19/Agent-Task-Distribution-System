import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/roleAuth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { getAllList, getAlllistByAgent, uploadAndDistribute } from "../controllers/list.controller.js";

const router = Router();

router
    .route("/upload-distribute")
    .post(
        verifyJWT,
        authorizeRoles("admin"),
        upload.single("file"),
        uploadAndDistribute
    );

router.route('/').get(verifyJWT, authorizeRoles("admin"), getAllList)

router.route('/agent').get(verifyJWT, authorizeRoles("agent"), getAlllistByAgent)

export default router;
