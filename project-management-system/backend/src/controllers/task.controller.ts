import { Request, Response } from 'express';
import Task from '../models/task.model';
import Project from '../models/project.model';
import User from '../models/user.model';
import { ErrorWithStatus } from '../types/error';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req: Request, res: Response) => {
  try {
    const { title, description, projectId, status, priority, dueDate, assignee } = req.body;

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    const hasAccess = 
      project.owner.toString() === req.user._id.toString() ||
      project.members.includes(req.user._id);

    if (!hasAccess) {
      const error = new Error('Not authorized to create tasks in this project') as ErrorWithStatus;
      error.statusCode = 403;
      throw error;
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
      assignee,
      createdBy: req.user._id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('project', 'title');

    // Send notification email if task is assigned
    if (assignee && assignee !== req.user._id.toString()) {
      const assignedUser = await User.findById(assignee);
      if (assignedUser) {
        await sendTaskAssignmentEmail(
          assignedUser.email,
          `${assignedUser.firstName} ${assignedUser.lastName}`,
          title,
          project.title
        );
      }
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    console.error('Create task error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Get all tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
export const getProjectTasks = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assignee } = req.query;

    // Build filter object
    const filter: any = { project: projectId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;

    const tasks = await Task.find(filter)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error('Get project tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's assigned tasks
// @route   GET /api/tasks/assigned
// @access  Private
export const getAssignedTasks = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.find({ assignee: req.user._id })
      .populate('project', 'title')
      .populate('createdBy', 'firstName lastName email')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error('Get assigned tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('project', 'title');

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    res.json(task);
  } catch (error) {
    console.error('Get task by ID error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req: Request, res: Response) => {
  try {
    const { title, description, status, priority, dueDate, assignee } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Check if user can update this task
    const project = await Project.findById(task.project);
    const canUpdate = 
      task.createdBy.toString() === req.user._id.toString() ||
      task.assignee?.toString() === req.user._id.toString() ||
      project?.owner.toString() === req.user._id.toString();

    if (!canUpdate) {
      const error = new Error('Not authorized to update this task') as ErrorWithStatus;
      error.statusCode = 403;
      throw error;
    }

    // Update fields
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignee !== undefined) task.assignee = assignee;

    const updatedTask = await task.save();

    const populatedTask = await Task.findById(updatedTask._id)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('project', 'title');

    res.json(populatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Check if user can delete this task
    const project = await Project.findById(task.project);
    const canDelete = 
      task.createdBy.toString() === req.user._id.toString() ||
      project?.owner.toString() === req.user._id.toString();

    if (!canDelete) {
      const error = new Error('Not authorized to delete this task') as ErrorWithStatus;
      error.statusCode = 403;
      throw error;
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Assign task to user
// @route   PUT /api/tasks/:id/assign
// @access  Private
export const assignTask = async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;

    const task = await Task.findById(req.params.id);
    const user = await User.findById(userId);

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    if (!user) {
      const error = new Error('User not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    task.assignee = userId;
    await task.save();

    // Send notification email
    const project = await Project.findById(task.project);
    await sendTaskAssignmentEmail(
      user.email,
      `${user.firstName} ${user.lastName}`,
      task.title,
      project?.title || 'Unknown Project'
    );

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('project', 'title');

    res.json(populatedTask);
  } catch (error) {
    console.error('Assign task error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Update task status
// @route   PUT /api/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    task.status = status;
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .populate('project', 'title');

    res.json(populatedTask);
  } catch (error) {
    console.error('Update task status error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
export const addComment = async (req: Request, res: Response) => {
  try {
    const { text } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    const comment = {
      text,
      author: req.user._id,
      createdAt: new Date(),
    };

    task.comments = task.comments || [];
    task.comments.push(comment);
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('comments.author', 'firstName lastName email')
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    res.json(populatedTask);
  } catch (error) {
    console.error('Add comment error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Get task comments
// @route   GET /api/tasks/:id/comments
// @access  Private
export const getTaskComments = async (req: Request, res: Response) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('comments.author', 'firstName lastName email');

    if (!task) {
      const error = new Error('Task not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    res.json(task.comments || []);
  } catch (error) {
    console.error('Get task comments error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// Helper function to send task assignment email
const sendTaskAssignmentEmail = async (
  email: string,
  name: string,
  taskTitle: string,
  projectTitle: string
) => {
  try {
    await resend.emails.send({
      from: 'noreply@yourdomain.com',
      to: email,
      subject: `New Task Assigned: ${taskTitle}`,
      html: `
        <h1>New Task Assignment</h1>
        <p>Hi ${name},</p>
        <p>You have been assigned a new task: <strong>${taskTitle}</strong></p>
        <p>Project: ${projectTitle}</p>
        <p>Login to your account to view the task details and start working on it.</p>
        <a href="${process.env.FRONTEND_URL}/login">Login to Project Management System</a>
      `,
    });
  } catch (error) {
    console.error('Error sending task assignment email:', error);
  }
};
