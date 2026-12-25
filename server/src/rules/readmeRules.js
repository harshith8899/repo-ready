const INSTALL_HEADING = /^#{1,6}\s.*\b(install\w*|set-?\s?up|getting started)\b/im;
const INSTALL_COMMAND = /\b(npm (i|install|ci)|yarn install|pnpm (i|install)|pip3? install)\b/i;
const RUN_HEADING = /^#{1,6}\s.*\b(usage|run|running|start|quick ?start)\b/im;
const RUN_COMMAND = /\b(npm (start|run \w+)|yarn (start|dev)|pnpm (start|dev)|python3? \S+\.py|docker compose up|docker-compose up|go run|cargo run)\b/i;

// The {0,500} limits matter: without them, a README written to be awkward
// could keep this pattern busy for minutes and freeze the server.
const IMAGE = /!\[[^\]]{0,500}\]\(([^)\s]{1,500})|<img\b[^>]{0,500}?\bsrc=["']([^"']{1,500})/gi;
const BADGE = /shields\.io|codecov\.io|travis-ci|\/badge[.\/]/i;

// Badges are images too, but they do not show what the project looks like.
function hasScreenshot(readme) {
  return [...readme.matchAll(IMAGE)].some(
    ([, markdownUrl, htmlUrl]) => !BADGE.test(markdownUrl ?? htmlUrl),
  );
}

export const readmeRules = [
  {
    id: 'readme-exists',
    area: 'README',
    label: 'Has a README',
    points: 10,
    fix: 'Add a README.md that says what the project does.',
    check: ({ readme }) => readme.trim().length > 0,
  },
  {
    id: 'readme-install',
    area: 'README',
    label: 'Explains how to install it',
    points: 8,
    fix: 'Add an "Installation" section with the exact commands.',
    check: ({ readme }) =>
      INSTALL_HEADING.test(readme) || INSTALL_COMMAND.test(readme),
  },
  {
    id: 'readme-run',
    area: 'README',
    label: 'Explains how to run it',
    points: 6,
    fix: 'Add a "Usage" section that shows how to start the project.',
    check: ({ readme }) => RUN_HEADING.test(readme) || RUN_COMMAND.test(readme),
  },
  {
    id: 'readme-screenshot',
    area: 'README',
    label: 'Shows a screenshot',
    points: 6,
    fix: 'Add a screenshot or GIF of the project to the README.',
    check: ({ readme }) => hasScreenshot(readme),
  },
];
