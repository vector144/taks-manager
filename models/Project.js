import mongoose from "mongoose";
import { PROJECT_ROLES } from "../enums/projectRoles.js";

const ProjectMemberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, default: "member" , enum:Object.values(PROJECT_ROLES) }, // owner, member, viewer, editor etc.
  joinedAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  description: { type: String, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  members: { type: [ProjectMemberSchema], default: [] }, // membership list
  settings: {
    notifyOnTaskAssign: { type: Boolean, default: true }
  },
  metadata: { type: mongoose.Schema.Types.Mixed }, // flexible extra data
  isArchived: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

ProjectSchema.index({ owner: 1, name: 1 }, { unique: true }); // owner + project name unique

export default mongoose.model("Project", ProjectSchema);
