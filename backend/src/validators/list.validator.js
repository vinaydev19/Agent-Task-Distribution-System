import { body } from "express-validator";

const uploadListValidator = () => {
    return [
        // Validate file extension (csv, xlsx, xls)
        body("file")
            .custom((value, { req }) => {
                if (!req.file) {
                    throw new Error("File is required");
                }
                const allowedExtensions = [".csv", ".xlsx", ".xls"];
                const fileName = req.file.originalname.toLowerCase();
                const isValid = allowedExtensions.some(ext => fileName.endsWith(ext));

                if (!isValid) {
                    throw new Error("Only CSV, XLSX, and XLS files are allowed");
                }

                return true;
            }),
    ];
};

const distributeListValidator = () => {
    return [
        body("agents")
            .isArray({ min: 1 })
            .withMessage("Agents list must be an array and cannot be empty"),
        body("agents.*")
            .isMongoId()
            .withMessage("Each agent id must be a valid MongoDB ObjectId"),
    ];
};

export { uploadListValidator, distributeListValidator };
