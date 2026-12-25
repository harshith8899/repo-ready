import { Router } from 'express';
import * as scanController from '../controllers/scanController.js';
import { validateCompareIds, validateScanId } from '../middleware/validateIds.js';

export const scanRoutes = Router();

scanRoutes.post('/', scanController.create);
scanRoutes.get('/', scanController.list);
// Keep this above "/:id", or Express would treat "compare" as an ID.
scanRoutes.get('/compare', validateCompareIds, scanController.compare);
scanRoutes.get('/:id', validateScanId, scanController.getOne);
scanRoutes.get('/:id/trend', validateScanId, scanController.trend);
scanRoutes.delete('/:id', validateScanId, scanController.remove);
