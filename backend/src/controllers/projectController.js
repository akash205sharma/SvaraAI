import { validationResult } from 'express-validator';
import * as projectService from '../services/projectService.js';

// Project controller functions
export const createProject = async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user._id;
      const project = await projectService.createProject(req.body, userId);

      res.status(201).json({
        message: 'Project created successfully',
        data: { project }
      });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(400).json({
        message: error.message || 'Failed to create project'
      });
    }
  };

export const getProjects = async (req, res) => {
    try {
      const userId = req.user._id;
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder
      };

      const result = await projectService.getProjects(userId, options);

      res.json({
        message: 'Projects retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get projects error:', error);
      res.status(500).json({
        message: error.message || 'Failed to retrieve projects'
      });
    }
  };

export const getProjectById = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      const project = await projectService.getProjectById(id, userId);

      res.json({
        message: 'Project retrieved successfully',
        data: { project }
      });
    } catch (error) {
      console.error('Get project error:', error);
      const statusCode = error.message === 'Project not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to retrieve project'
      });
    }
  };

export const updateProject = async (req, res) => {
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
      
      const project = await projectService.updateProject(id, req.body, userId);

      res.json({
        message: 'Project updated successfully',
        data: { project }
      });
    } catch (error) {
      console.error('Update project error:', error);
      const statusCode = error.message === 'Project not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to update project'
      });
    }
  };

export const deleteProject = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      const result = await projectService.deleteProject(id, userId);

      res.json({
        message: result.message
      });
    } catch (error) {
      console.error('Delete project error:', error);
      const statusCode = error.message === 'Project not found' ? 404 : 500;
      res.status(statusCode).json({
        message: error.message || 'Failed to delete project'
      });
    }
  };

export const getProjectStats = async (req, res) => {
    try {
      const userId = req.user._id;
      const stats = await projectService.getProjectStats(userId);

      res.json({
        message: 'Project stats retrieved successfully',
        data: { stats }
      });
    } catch (error) {
      console.error('Get project stats error:', error);
      res.status(500).json({
        message: error.message || 'Failed to retrieve project stats'
      });
    }
  };
