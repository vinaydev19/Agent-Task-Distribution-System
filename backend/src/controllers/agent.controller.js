import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// Create a new agent
const createAgent = asyncHandler(async (req, res, next) => {
    const { email, name, password, mobile } = req.body;

    const existedUser = await User.findOne({
        $or: [{ email }, { mobile }],
    });

    if (existedUser) {
        throw new ApiError(409, "User with email and mobile is already exist", []);
    }

    const user = await User.create({
        email,
        password,
        name,
        role: 'agent',
        mobile,
        createdBy: req.user._id
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while creating user", []);
    }

    res.status(201).json(new ApiResponse(201, { createdUser }, "Agent created successfully"));
});

const getAllAgents = asyncHandler(async (req, res, next) => {
    const agents = await User.find({
        $and: [
            { role: 'agent' },
            { createdBy: req.user._id }
        ]
    }).select("-password -refreshToken");

    res.status(200).json(new ApiResponse(200, { agents }, "Agents fetched successfully"));
});

const getAgentById = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const agent = await User.findOne({
        $and: [
            { _id: id },
            { role: 'agent' },
            { createdBy: req.user._id }
        ]
    }).select("-password -refreshToken");

    if (!agent) {
        throw new ApiError(404, "Agent not found");
    }

    res.status(200).json(new ApiResponse(200, { agent }, "Agent fetched successfully"));
});

const updateAgent = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { email, name, password, mobile } = req.body;

    const agent = await User.findByIdAndUpdate(id, {
        email,
        name,
        password,
        mobile
    }, { new: true }).select("-password -refreshToken");

    if (!agent) {
        throw new ApiError(404, "Agent not found");
    }

    res.status(200).json(new ApiResponse(200, { agent }, "Agent updated successfully"));
});

const deleteAgent = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const agent = await User.findOneAndDelete({
        $and: [
            { _id: id },
            { role: 'agent' },
            { createdBy: req.user._id }
        ]
    }).select("-password -refreshToken");

    if (!agent) {
        throw new ApiError(404, "Agent not found");
    }

    res.status(200).json(new ApiResponse(200, { agent }, "Agent deleted successfully"));
});

export {
    createAgent,
    getAllAgents,
    getAgentById,
    updateAgent,
    deleteAgent
}