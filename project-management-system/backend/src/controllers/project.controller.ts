import { Request, Response } from 'express';
import Project from '../models/project.model';
import User from '../models/user.model';
import Task from '../models/task.model';
import { ErrorWithStatus } from '../types/error';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req: Request, res: Response) => {
  try {
    const { title, description, startDate, endDate } = req.body;

    // Create a default user for testing (since auth is disabled)
    let defaultUser = await User.findOne({ email: 'test@example.com' });
    if (!defaultUser) {
      defaultUser = await User.create({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'password123',
        role: 'user'
      });
    }

    const project = await Project.create({
      title,
      description,
      owner: defaultUser._id,
      members: [defaultUser._id],
      startDate,
      endDate,
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email');

    res.status(201).json(populatedProject);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
};

// @desc    Get all projects for the current user
// @route   GET /api/projects
// @access  Private
export const getUserProjects = async (req: Request, res: Response) => {
  try {
    // Get all projects for testing (since auth is disabled)
    const projects = await Project.find({})
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    console.error('Get user projects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email');

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Skip auth check for testing (since auth is disabled)
    // const hasAccess = 
    //   project.owner._id.toString() === req.user._id.toString() ||
    //   project.members.some((member: any) => member._id.toString() === req.user._id.toString());

    // if (!hasAccess) {
    //   const error = new Error('Not authorized to access this project') as ErrorWithStatus;
    //   error.statusCode = 403;
    //   throw error;
    // }

    // Get project tasks
    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    res.json({ ...project.toObject(), tasks });
  } catch (error) {
    console.error('Get project by ID error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req: Request, res: Response) => {
  try {
    const { title, description, status, startDate, endDate } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Update fields
    if (title) project.title = title;
    if (description) project.description = description;
    if (status) project.status = status;
    if (startDate) project.startDate = startDate;
    if (endDate) project.endDate = endDate;

    const updatedProject = await project.save();

    const populatedProject = await Project.findById(updatedProject._id)
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email');

    res.json(populatedProject);
  } catch (error) {
    console.error('Update project error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Delete all tasks associated with this project
    await Task.deleteMany({ project: project._id });

    // Delete the project
    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
export const addProjectMember = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const project = await Project.findById(req.params.id);
    const user = await User.findOne({ email });

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    if (!user) {
      const error = new Error('User not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Check if user is already a member
    if (project.members.includes(user._id)) {
      const error = new Error('User is already a member of this project') as ErrorWithStatus;
      error.statusCode = 400;
      throw error;
    }

    project.members.push(user._id);
    await project.save();

    // Send invitation email
    await sendProjectInvitationEmail(user.email, `${user.firstName} ${user.lastName}`, project.title);

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email');

    res.json(populatedProject);
  } catch (error) {
    console.error('Add project member error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:memberId
// @access  Private
export const removeProjectMember = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    // Remove member from project
    project.members = project.members.filter(
      (memberId) => memberId.toString() !== req.params.memberId
    );

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'firstName lastName email')
      .populate('members', 'firstName lastName email');

    res.json(populatedProject);
  } catch (error) {
    console.error('Remove project member error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// @desc    Get project members
// @route   GET /api/projects/:id/members
// @access  Private
export const getProjectMembers = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'firstName lastName email profileImageUrl');

    if (!project) {
      const error = new Error('Project not found') as ErrorWithStatus;
      error.statusCode = 404;
      throw error;
    }

    res.json(project.members);
  } catch (error) {
    console.error('Get project members error:', error);
    if (error instanceof Error && (error as ErrorWithStatus).statusCode) {
      res.status((error as ErrorWithStatus).statusCode!).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

// Helper function to send project invitation email
const sendProjectInvitationEmail = async (email: string, name: string, projectTitle: string) => {
  try {
    await resend.emails.send({
      from: 'noreply@yourdomain.com',
      to: email,
      subject: `You've been invited to join ${projectTitle}`,
      html: `
        <h1>Project Invitation</h1>
        <p>Hi ${name},</p>
        <p>You've been invited to join the project "${projectTitle}".</p>
        <p>Login to your account to start collaborating!</p>
        <a href="${process.env.FRONTEND_URL}/login">Login to Project Management System</a>
      `,
    });
  } catch (error) {
    console.error('Error sending project invitation email:', error);
  }
};
