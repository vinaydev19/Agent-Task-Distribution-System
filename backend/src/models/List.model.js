import mongoose, { Schema } from "mongoose";

const ListsSchema = new Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        notes: {
            type: String,
        },
        fileUrl: {
            type: String,
        },
        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

export const List = mongoose.model("List", ListsSchema);
