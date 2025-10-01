import { validationResult } from 'express-validator';
import * as taskService from '../services/taskService.js';

// Task controller functions
export const createTask = async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user._id;
      const task = await taskService.createTask(req.body, userId);

      res.status(201).json({
        message: 'Task created successfully',
        data: { task }
      });
    } catch (error) {
      console.error('Create task error:', error);
      const statusCode = error.message === 'Project not found' ? 404 : 400;
      res.status(statusCode).json({
        message: error.message || 'Failed to create task'
      });
    }
  };

export const getTasks = async (req, res) => {
    try {
      const userId = req.user._id;
      const filters = {
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        projectId: req.query.projectId,
        status: req.query.status,
        priority: req.query.priority,
        deadlineFrom: req.query.deadlineFrom,
        deadlineTo: req.query.deadlineTo,
        overdue: req.query.overdue
      };

      const result = await taskService.getTasks(userId, filters);

      res.json({
        message: 'Tasks retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      res.status(500).json({
        message: error.message || 'Failed to retrieve tasks'
      });
    }
  };

export const getTaskById = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      const task = await taskService.getTaskById(id, userId);

      res.json({
        message: 'Task retrieved successfully',
        data: { task }
      });
    } catch (error) {
      console.error('Get task error:', error);
      const statusCode = error.message === 'Task not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to retrieve task'
      });
    }
  };

export const updateTask = async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const userId = req.user._id;
      
      const task = await taskService.updateTask(id, req.body, userId);

      res.json({
        message: 'Task updated successfully',
        data: { task }
      });
    } catch (error) {
      console.error('Update task error:', error);
      const statusCode = error.message === 'Task not found' ? 404 : 400;
      res.status(statusCode).json({
        message: error.message || 'Failed to update task'
      });
    }
  };

export const deleteTask = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      const result = await taskService.deleteTask(id, userId);

      res.json({
        message: result.message
      });
    } catch (error) {
      console.error('Delete task error:', error);
      const statusCode = error.message === 'Task not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to delete task'
      });
    }
  };

export const getTasksByProject = async (req, res) => {
    try {
      const { projectId } = req.params;
      const userId = req.user._id;
      
      const tasks = await taskService.getTasksByProject(projectId, userId);

      res.json({
        message: 'Project tasks retrieved successfully',
        data: { tasks }
      });
    } catch (error) {
      console.error('Get project tasks error:', error);
      const statusCode = error.message === 'Project not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to retrieve project tasks'
      });
    }
  };

export const updateTaskStatus = async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user._id;
      
      const task = await taskService.updateTaskStatus(id, status, userId);

      res.json({
        message: 'Task status updated successfully',
        data: { task }
      });
    } catch (error) {
      console.error('Update task status error:', error);
      const statusCode = error.message === 'Task not found' || error.message === 'Invalid status' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to update task status'
      });
    }
  };

export const getTaskStats = async (req, res) => {
    try {
      const userId = req.user._id;
      const stats = await taskService.getTaskStats(userId);

      res.json({
        message: 'Task stats retrieved successfully',
        data: { stats }
      });
    } catch (error) {
      console.error('Get task stats error:', error);
      res.status(500).json({
        message: error.message || 'Failed to retrieve task stats'
      });
    }
  };
