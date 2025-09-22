const Task = require('../models/Task');
const Project = require('../models/Project');

class TaskService {
  async createTask(taskData, userId) {
    // Verify project exists and belongs to user
    const project = await Project.findOne({ 
      _id: taskData.projectId, 
      createdBy: userId 
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const task = new Task({
      ...taskData,
      createdBy: userId
    });

    await task.save();
    await task.populate('projectId', 'name');
    await task.populate('createdBy', 'name email');
    
    return task;
  }

  async getTasks(userId, filters = {}, options = {}) {
    const { 
      page = 1, 
      limit = 20, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      projectId,
      status,
      priority,
      deadlineFrom,
      deadlineTo,
      overdue
    } = filters;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Build query
    const query = { createdBy: userId };

    if (projectId) {
      query.projectId = projectId;
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (deadlineFrom || deadlineTo) {
      query.deadline = {};
      if (deadlineFrom) {
        query.deadline.$gte = new Date(deadlineFrom);
      }
      if (deadlineTo) {
        query.deadline.$lte = new Date(deadlineTo);
      }
    }

    if (overdue === 'true') {
      query.deadline = { $lt: new Date() };
      query.status = { $ne: 'done' };
    }

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('projectId', 'name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(query)
    ]);

    return {
      tasks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getTaskById(taskId, userId) {
    const task = await Task.findOne({ 
      _id: taskId, 
      createdBy: userId 
    })
    .populate('projectId', 'name')
    .populate('createdBy', 'name email');

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  async updateTask(taskId, updateData, userId) {
    const task = await Task.findOneAndUpdate(
      { _id: taskId, createdBy: userId },
      updateData,
      { new: true, runValidators: true }
    )
    .populate('projectId', 'name')
    .populate('createdBy', 'name email');

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  async deleteTask(taskId, userId) {
    const task = await Task.findOneAndDelete({ 
      _id: taskId, 
      createdBy: userId 
    });

    if (!task) {
      throw new Error('Task not found');
    }

    return { message: 'Task deleted successfully' };
  }

  async getTasksByProject(projectId, userId) {
    // Verify project belongs to user
    const project = await Project.findOne({ 
      _id: projectId, 
      createdBy: userId 
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const tasks = await Task.find({ 
      projectId, 
      createdBy: userId 
    })
    .populate('projectId', 'name')
    .sort({ status: 1, priority: -1, createdAt: -1 });

    return tasks;
  }

  async getTaskStats(userId) {
    const [
      totalTasks,
      tasksByStatus,
      tasksByPriority,
      overdueTasks
    ] = await Promise.all([
      Task.countDocuments({ createdBy: userId }),
      Task.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Task.countDocuments({
        createdBy: userId,
        deadline: { $lt: new Date() },
        status: { $ne: 'done' }
      })
    ]);

    return {
      totalTasks,
      tasksByStatus: tasksByStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      tasksByPriority: tasksByPriority.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      overdueTasks
    };
  }

  async updateTaskStatus(taskId, status, userId) {
    const validStatuses = ['todo', 'in-progress', 'done'];
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid status');
    }

    return this.updateTask(taskId, { status }, userId);
  }
}

module.exports = new TaskService();
