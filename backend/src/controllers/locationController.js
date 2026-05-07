import { locationService } from '../services/locationService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const locationController = {
  async getAllLocations(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await locationService.getAllLocations(page, limit, search);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getActiveLocations(req, res, next) {
    try {
      const locations = await locationService.getActiveLocations();
      res.json(ApiResponse.success(locations));
    } catch (error) { next(error); }
  },

  async createLocation(req, res, next) {
    try {
      const location = await locationService.createLocation(req.body);
      res.status(201).json(ApiResponse.success(location, 'Location created', 201));
    } catch (error) { next(error); }
  },

  async updateLocation(req, res, next) {
    try {
      const location = await locationService.updateLocation(req.params.id, req.body);
      res.json(ApiResponse.success(location, 'Location updated'));
    } catch (error) { next(error); }
  },

  async deleteLocation(req, res, next) {
    try {
      const result = await locationService.deleteLocation(req.params.id);
      res.json(ApiResponse.success(result));
    } catch (error) { next(error); }
  },
};
