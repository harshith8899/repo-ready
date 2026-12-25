import { Scan } from '../models/Scan.js';
import { scoreRepo } from '../rules/index.js';
import { AppError } from '../utils/AppError.js';
import { compareScans } from '../utils/compareScans.js';
import { parseRepoUrl } from '../utils/parseRepoUrl.js';
import { fetchRepoSnapshot } from './githubService.js';

const PAGE_SIZE = 10;
const TREND_LENGTH = 20;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function createScan(repoUrl) {
  const snapshot = await fetchRepoSnapshot(parseRepoUrl(repoUrl));
  const { score, results } = scoreRepo(snapshot);

  return Scan.create({
    repoFullName: snapshot.repoFullName,
    repoUrl: snapshot.repoUrl,
    description: snapshot.description,
    fileListIncomplete: snapshot.fileListIncomplete,
    score,
    results,
  });
}

export async function listScans({ search, page }) {
  const text = typeof search === 'string' ? search.trim().slice(0, 100) : '';
  const filter = text
    ? { repoFullName: { $regex: escapeRegex(text), $options: 'i' } }
    : {};
  const currentPage = Math.min(Math.max(Number.parseInt(page, 10) || 1, 1), 10_000);

  const [scans, total] = await Promise.all([
    Scan.find(filter)
      .select('-results')
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Scan.countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return { scans, total, page: currentPage, totalPages };
}

export async function getScan(id) {
  const scan = await Scan.findById(id);
  if (!scan) throw new AppError(404, 'Report not found.');
  return scan;
}

// Finds the newest scans of the same repo, then returns them oldest first.
export async function getTrend(id) {
  const { repoFullName } = await getScan(id);
  const newestFirst = await Scan.find({ repoFullName })
    .select('score createdAt')
    .sort({ createdAt: -1, _id: -1 })
    .limit(TREND_LENGTH);
  return newestFirst.reverse();
}

export async function deleteScan(id) {
  const scan = await Scan.findByIdAndDelete(id);
  if (!scan) throw new AppError(404, 'Report not found.');
}

export async function compareScansById(firstId, secondId) {
  const [first, second] = await Promise.all([getScan(firstId), getScan(secondId)]);
  if (first.id === second.id) {
    throw new AppError(400, 'Choose two different scans.');
  }
  if (first.repoFullName !== second.repoFullName) {
    throw new AppError(400, 'Choose two scans of the same repo.');
  }
  // Always compare old to new, whatever order they were picked in.
  const [before, after] =
    first.createdAt <= second.createdAt ? [first, second] : [second, first];
  return { before, after, ...compareScans(before, after) };
}
