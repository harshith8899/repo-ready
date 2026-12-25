import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

const isValidId = (id) =>
  typeof id === 'string' && mongoose.isObjectIdOrHexString(id);

export function validateScanId(req, res, next) {
  if (!isValidId(req.params.id)) throw new AppError(400, 'Invalid report ID.');
  next();
}

export function validateCompareIds(req, res, next) {
  if (!isValidId(req.query.first) || !isValidId(req.query.second)) {
    throw new AppError(400, 'Choose two scans to compare.');
  }
  next();
}
