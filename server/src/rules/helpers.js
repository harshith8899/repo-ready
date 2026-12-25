export const fileName = (path) => path.split('/').pop();

export const hasFileNamed = (paths, names) =>
  paths.some((path) => names.includes(fileName(path).toLowerCase()));
