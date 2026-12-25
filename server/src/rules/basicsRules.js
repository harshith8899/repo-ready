const MIN_COMMITS = 5;

export const basicsRules = [
  {
    id: 'license',
    area: 'Project basics',
    label: 'Has a license',
    points: 5,
    fix: 'Add a LICENSE file so others know how they may use the code.',
    check: ({ hasLicense }) => hasLicense,
  },
  {
    id: 'description',
    area: 'Project basics',
    label: 'Has a GitHub description',
    points: 5,
    fix: 'Add a one-line description in the About section on GitHub.',
    check: ({ description }) => description.trim().length > 0,
  },
  {
    id: 'commit-history',
    area: 'Project basics',
    label: `Has at least ${MIN_COMMITS} commits`,
    points: 5,
    fix: 'Commit in small steps so others can follow how the project grew.',
    check: ({ commitCount }) => commitCount >= MIN_COMMITS,
  },
];
