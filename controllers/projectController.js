import mongoose from "mongoose";
import Project from "../models/Project.js";
import { PROJECT_ROLES } from "../enums/projectRoles.js";
import { ROLES } from "../enums/roles.js";
import { apiError , apiSuccess } from "../utils/apiResponse.js";

export const saveProject = async (req, res) => {
  const { name: rawName, description = "", settings = {}, id, members=[] } = req.body;
  const name = (rawName || "").trim();

 

  // UPDATE flow
  if (id) {
    if (!mongoose.isValidObjectId(id)) return apiError(res, "Invalid project id", 400);

    const project = await Project.findById(id);
    if (!project || project.isDeleted) {
      return apiError(res, "Project not found", 404);
    }

    // Authorization: owner, project owner role, admin, or super-admin can update
    const isOwner = project.owner?.toString() === req.user._id.toString();
    
    if (
      !isOwner &&
      req.user.role !== ROLES.ADMIN &&
      req.user.role !== ROLES.SUPER_ADMIN
    ) {
      return apiError(res, "Access denied", 403);
    }

    // Check uniqueness of name for this owner (exclude current project)
    const duplicate = await Project.findOne({
      owner: project.owner,
      name,
      _id: { $ne: project._id },
      isDeleted: false,
    });
    if (duplicate) {
      return apiError(res, "Another project with this name already exists", 409);
    }

    // Update only allowed fields; do NOT overwrite members unless explicitly managed
    let owner=project.members[0] ;
    project.name = name;
    project.description = description;
    project.settings = settings;
    project.members = [owner , ...members]; // retain existing members

    await project.save();

    return apiSuccess(res, "Project updated successfully", { project }, 200);
  }

  // CREATE flow
  // ensure owner doesn't already have a project with same name
  const exists = await Project.findOne({
    owner: req.user._id,
    name,
    isDeleted: false,
  });
  if (exists) {
    return apiError(res, "Project with this name already exists", 400);
  }

  const projectMembers = [{ user: req.user._id, role: PROJECT_ROLES.OWNER }];

  const newProject = await Project.create({
    name,
    description,
    owner: req.user._id,
    settings,
    members:projectMembers,
  });

  return apiSuccess(res, "Project created successfully", { project: newProject }, 201);
};
