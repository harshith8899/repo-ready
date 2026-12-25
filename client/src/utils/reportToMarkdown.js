export function reportToMarkdown(scan) {
  const fixes = scan.results
    .filter((result) => !result.passed)
    .sort((a, b) => b.points - a.points);

  const lines = [
    `# ${scan.repoFullName}`,
    scan.repoUrl,
    '',
    `Score: ${scan.score}/100`,
    '',
  ];

  if (fixes.length === 0) {
    lines.push('Every check passed. There is nothing to fix.');
  } else {
    lines.push(...fixes.map((result) => `- [ ] ${result.fix} (+${result.points})`));
  }

  return lines.join('\n');
}
