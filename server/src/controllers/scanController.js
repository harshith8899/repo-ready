import * as scanService from '../services/scanService.js';

// Express 5 sends errors from async handlers to the error middleware.

export async function create(req, res) {
  res.status(201).json(await scanService.createScan(req.body?.repoUrl));
}

export async function list(req, res) {
  res.json(await scanService.listScans(req.query));
}

export async function compare(req, res) {
  const { first, second } = req.query;
  res.json(await scanService.compareScansById(first, second));
}

export async function getOne(req, res) {
  res.json(await scanService.getScan(req.params.id));
}

export async function trend(req, res) {
  res.json(await scanService.getTrend(req.params.id));
}

export async function remove(req, res) {
  await scanService.deleteScan(req.params.id);
  res.status(204).end();
}
