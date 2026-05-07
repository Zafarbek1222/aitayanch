import { issueService } from '../services/issueService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const issueController = {
  async createIssue(req, res, next) {
    try {
      const issue = await issueService.createIssue(req.user.id, req.body);
      res.status(201).json(ApiResponse.success(issue, 'Issue created', 201));
    } catch (error) { next(error); }
  },

  async getUserIssues(req, res, next) {
    try {
      const { page, limit, status } = req.query;
      const result = await issueService.getUserIssues(req.user.id, page, limit, status);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getIssueById(req, res, next) {
    try {
      const issue = await issueService.getIssueById(req.params.id, req.user.id, req.user.role);
      res.json(ApiResponse.success(issue));
    } catch (error) { next(error); }
  },

  async getStaffIssues(req, res, next) {
    try {
      const { page, limit, status } = req.query;
      const result = await issueService.getStaffIssues(req.user.id, page, limit, status);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getAllIssues(req, res, next) {
    try {
      const { page, limit, status, locationId, categoryId, search, startDate, endDate } = req.query;
      const result = await issueService.getAllIssues(page, limit, status, locationId, categoryId, search, startDate, endDate);
      res.json(result);
    } catch (error) { next(error); }
  },

  async updateIssueStatus(req, res, next) {
    try {
      const issue = await issueService.updateIssueStatus(req.params.id, req.user.id, req.body);
      res.json(ApiResponse.success(issue, 'Issue status updated'));
    } catch (error) { next(error); }
  },

  async confirmResolution(req, res, next) {
    try {
      const issue = await issueService.confirmResolution(req.params.id, req.user.id, req.body.resolved);
      res.json(ApiResponse.success(issue, 'Resolution confirmation recorded'));
    } catch (error) { next(error); }
  },

  async addNote(req, res, next) {
    try {
      const note = await issueService.addNote(req.params.id, req.user.id, req.body);
      res.status(201).json(ApiResponse.success(note, 'Note added', 201));
    } catch (error) { next(error); }
  },

  async getIssueNotes(req, res, next) {
    try {
      const notes = await issueService.getIssueNotes(req.params.id, req.user.role);
      res.json(ApiResponse.success(notes));
    } catch (error) { next(error); }
  },

  async getStats(req, res, next) {
    try {
      const stats = await issueService.getStats();
      res.json(ApiResponse.success(stats));
    } catch (error) { next(error); }
  },

  async assignIssue(req, res, next) {
    try {
      const { staffId } = req.body;
      const issue = await issueService.assignIssue(req.params.id, staffId);
      res.json(ApiResponse.success(issue, 'Issue assigned'));
    } catch (error) { next(error); }
  },
};
