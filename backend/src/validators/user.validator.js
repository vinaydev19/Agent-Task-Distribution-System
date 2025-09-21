import { body } from "express-validator";


const userRegisterValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Email is invalid"),
        body("name")
            .trim()
            .notEmpty()
            .withMessage("name is required")
            .isLowercase()
            .withMessage("name must be in lower case")
            .isLength({ min: 3 })
            .withMessage("name must be at least 3 characters long"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password is required"),
        body("fullName")
            .optional()
            .trim(),
        body("mobile")
            .trim()
            .notEmpty()
            .withMessage("Mobile number is required")
            .matches(/^\+[1-9]\d{1,14}$/)
            .withMessage("Mobile number must be in E.164 format, e.g. +14155552671"),];
};

const userLoginValidator = () => {
    return [
        body("email").optional().isEmail().withMessage("Email is invalid"),
        body("password").notEmpty().withMessage("Password is required"),
    ];
};


export {
    userRegisterValidator,
    userLoginValidator
}