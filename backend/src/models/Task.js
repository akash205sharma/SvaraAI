const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    minlength: [2, 'Task title must be at least 2 characters long'],
    maxlength: [200, 'Task title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
    default: ''
  },
  status: {
    type: String,
    enum: {
      values: ['todo', 'in-progress', 'done'],
      message: 'Status must be either todo, in-progress, or done'
    },
    default: 'todo'
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high'],
      message: 'Priority must be either low, medium, or high'
    },
    default: 'medium'
  },
  deadline: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value > new Date();
      },
      message: 'Deadline must be in the future'
    }
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
taskSchema.index({ projectId: 1, status: 1 });
taskSchema.index({ createdBy: 1, status: 1 });
taskSchema.index({ deadline: 1 });
taskSchema.index({ priority: 1 });

// Virtual for overdue status
taskSchema.virtual('isOverdue').get(function() {
  return this.deadline && this.deadline < new Date() && this.status !== 'done';
});

// Ensure virtual fields are serialized
taskSchema.set('toJSON', { virtuals: true });

// Pre-save middleware to validate project exists
taskSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('projectId')) {
    const Project = mongoose.model('Project');
    const project = await Project.findById(this.projectId);
    if (!project) {
      return next(new Error('Project not found'));
    }
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
