import { List } from "../models/List.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import csvParser from "csv-parser"
import * as XLSX from "xlsx"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import fs from "fs"
import path from "path";

// Helper function: parse CSV
const parseCSV = (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csvParser())
            .on("data", (data) => results.push(data))
            .on("end", () => resolve(results))
            .on("error", (err) => reject(err));
    });
};

const parseExcel = (filePath) => {
    console.log("Parsing Excel file:", filePath);

    // Read file as a buffer
    const fileBuffer = fs.readFileSync(filePath);

    // Parse workbook from buffer
    const workbook = XLSX.read(fileBuffer, { type: "buffer" });

    console.log("workbook:", workbook);

    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const jsonData = XLSX.utils.sheet_to_json(sheet);
    console.log("Parsed JSON data:", jsonData);

    return jsonData;
};

const uploadAndDistribute = asyncHandler(async (req, res) => {
    // 1. Get file
    if (!req.file) {
        throw new ApiError(400, "File is required");
    }

    const filePath = req.file.path;

    const ext = path.extname(req.file.originalname).toLowerCase();

    // 2. Validate file type
    const allowedExt = [".csv", ".xlsx", ".xls"];
    if (!allowedExt.includes(ext)) {
        fs.unlinkSync(filePath);
        throw new ApiError(400, "Only CSV, XLSX, and XLS files are allowed");
    }

    // 3. Upload to Cloudinary
    const cloudinaryFile = await uploadOnCloudinary(filePath);

    console.log(cloudinaryFile);


    // 4. Extract data
    let data = [];
    if (ext === ".csv") {
        data = await parseCSV(filePath);
    } else {
        data = parseExcel(filePath);
    }

    // 5. Check file is empty
    if (!data.length) {
        throw new ApiError(400, "Uploaded file is empty");
    }

    // 6. Ensure format
    const requiredFields = ["FirstName", "Phone", "Notes"];
    const invalidRows = data.filter(
        (row) =>
            !row.FirstName || !row.Phone || typeof row.FirstName !== "string"
    );
    if (invalidRows.length) {
        throw new ApiError(400, "File contains invalid format");
    }

    // 7. Find agents
    const agents = await User.find({ role: "agent", createdBy: req.user._id });
    if (!agents.length) {
        throw new ApiError(404, "No agents found to distribute tasks");
    }

    // 8. Distribute list among agents
    const totalItems = data.length;
    const totalAgents = agents.length;
    const distributed = [];

    data.forEach((item, index) => {
        const agent = agents[index % totalAgents]; // round robin distribution
        distributed.push({
            firstName: item.FirstName.trim(),
            phone: String(item.Phone).trim(),
            notes: item.Notes || "",
            fileUrl: cloudinaryFile.secure_url,
            assignedTo: agent._id,
            createdBy: req.user._id,
        });
    });

    // Save distributed data to DB
    await List.insertMany(distributed);

    return res.status(201).json(
        new ApiResponse(
            201,
            {
                total: totalItems,
                agents: agents.length,
                cloudinaryUrl: cloudinaryFile.secure_url,
            },
            "List uploaded and distributed successfully"
        )
    );
});

const getAllList = asyncHandler(async (req, res) => {
    const lists = await List.find({ createdBy: req.user._id })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, lists, "Lists fetched successfully")
    );
});

const getAlllistByAgent = asyncHandler(async (req, res) => {
    const lists = await List.find({ assignedTo: req.user._id }).populate(
        "createdBy",
        "name email"
    );

    return res.status(200).json(
        new ApiResponse(200, lists, "Lists fetched successfully")
    );
});

export { uploadAndDistribute, getAllList, getAlllistByAgent };