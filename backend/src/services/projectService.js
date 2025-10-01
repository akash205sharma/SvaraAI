import Project from '../models/Project.js';
import Task from '../models/Task.js';

// Project service functions
export const createProject = async (projectData, userId) => {
    const project = new Project({
      ...projectData,
      createdBy: userId
    });

    await project.save();
    await project.populate('createdBy', 'name email');
    
    return project;
  };

export const getProjects = async (userId, options = {}) => {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options;
    
    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [projects, total] = await Promise.all([
      Project.find({ createdBy: userId })
        .populate('createdBy', 'name email')
        .populate('taskCount')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments({ createdBy: userId })
    ]);

    return {
      projects,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  };

export const getProjectById = async (projectId, userId) => {
    const project = await Project.findOne({ 
      _id: projectId, 
      createdBy: userId 
    })
    .populate('createdBy', 'name email')
    .populate('taskCount');

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  };

export const updateProject = async (projectId, updateData, userId) => {
    const project = await Project.findOneAndUpdate(
      { _id: projectId, createdBy: userId },
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  };

export const deleteProject = async (projectId, userId) => {
    // Check if project exists and belongs to user
    const project = await Project.findOne({ 
      _id: projectId, 
      createdBy: userId 
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Delete all tasks associated with this project
    await Task.deleteMany({ projectId });

    // Delete the project
    await Project.findByIdAndDelete(projectId);

    return { message: 'Project and associated tasks deleted successfully' };
  };

export const getProjectStats = async (userId) => {
    const [totalProjects, projectsWithTasks, recentProjects] = await Promise.all([
      Project.countDocuments({ createdBy: userId }),
      Project.aggregate([
        { $match: { createdBy: userId } },
        {
          $lookup: {
            from: 'tasks',
            localField: '_id',
            foreignField: 'projectId',
            as: 'tasks'
          }
        },
        {
          $match: {
            'tasks.0': { $exists: true }
          }
        },
        { $count: 'count' }
      ]),
      Project.find({ createdBy: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name createdAt')
        .lean()
    ]);

    return {
      totalProjects,
      projectsWithTasks: projectsWithTasks[0]?.count || 0,
      recentProjects
    };
  };
