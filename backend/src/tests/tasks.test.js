const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../server');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { generateAccessToken } = require('../config/jwt');

describe('Tasks API', () => {
  let testUser;
  let testProject;
  let authToken;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/svara-ai-test');
    
    // Clean up existing test data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
  });

  beforeEach(async () => {
    // Create test user
    testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    await testUser.save();

    // Generate auth token
    authToken = generateAccessToken({ userId: testUser._id, email: testUser.email });

    // Create test project
    testProject = new Project({
      name: 'Test Project',
      description: 'Test project description',
      createdBy: testUser._id
    });
    await testProject.save();
  });

  afterEach(async () => {
    // Clean up test data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
  });

  afterAll(async () => {
    // Close database connection
    await mongoose.connection.close();
  });

  describe('POST /api/tasks', () => {
    it('should create a new task successfully', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'Test task description',
        status: 'todo',
        priority: 'medium',
        projectId: testProject._id
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(201);

      expect(response.body.message).toBe('Task created successfully');
      expect(response.body.data.task).toMatchObject({
        title: taskData.title,
        description: taskData.description,
        status: taskData.status,
        priority: taskData.priority
      });
      expect(response.body.data.task.projectId).toBe(testProject._id.toString());
    });

    it('should fail to create task without authentication', async () => {
      const taskData = {
        title: 'Test Task',
        projectId: testProject._id
      };

      await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(401);
    });

    it('should fail to create task with invalid project ID', async () => {
      const taskData = {
        title: 'Test Task',
        projectId: new mongoose.Types.ObjectId()
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(400);

      expect(response.body.message).toBe('Project not found');
    });

    it('should fail to create task with missing required fields', async () => {
      const taskData = {
        description: 'Test task description',
        projectId: testProject._id
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            msg: 'Task title must be between 2 and 200 characters'
          })
        ])
      );
    });

    it('should fail to create task with invalid status', async () => {
      const taskData = {
        title: 'Test Task',
        status: 'invalid-status',
        projectId: testProject._id
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should fail to create task with invalid priority', async () => {
      const taskData = {
        title: 'Test Task',
        priority: 'invalid-priority',
        projectId: testProject._id
      };

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send(taskData)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Create test tasks
      const tasks = [
        {
          title: 'Task 1',
          status: 'todo',
          priority: 'high',
          projectId: testProject._id,
          createdBy: testUser._id
        },
        {
          title: 'Task 2',
          status: 'in-progress',
          priority: 'medium',
          projectId: testProject._id,
          createdBy: testUser._id
        },
        {
          title: 'Task 3',
          status: 'done',
          priority: 'low',
          projectId: testProject._id,
          createdBy: testUser._id
        }
      ];

      await Task.insertMany(tasks);
    });

    it('should get all tasks successfully', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe('Tasks retrieved successfully');
      expect(response.body.data.tasks).toHaveLength(3);
      expect(response.body.data.pagination.total).toBe(3);
    });

    it('should filter tasks by status', async () => {
      const response = await request(app)
        .get('/api/tasks?status=todo')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.tasks).toHaveLength(1);
      expect(response.body.data.tasks[0].status).toBe('todo');
    });

    it('should filter tasks by priority', async () => {
      const response = await request(app)
        .get('/api/tasks?priority=high')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.tasks).toHaveLength(1);
      expect(response.body.data.tasks[0].priority).toBe('high');
    });

    it('should filter tasks by project ID', async () => {
      const response = await request(app)
        .get(`/api/tasks?projectId=${testProject._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.tasks).toHaveLength(3);
    });
  });
});
