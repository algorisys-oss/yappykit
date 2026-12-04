/**
 * A small, bundled set of .gitignore templates, and the combiner.
 *
 * Written for this site rather than fetched, so the tool works offline and
 * nothing is requested from GitHub. Each covers the files people actually
 * commit by mistake for that stack; the full github/gitignore collection is
 * much longer and mostly about tools few projects use.
 */

export interface GitignoreTemplate {
  id: string;
  label: string;
  group: 'Language' | 'Framework' | 'Editor' | 'System';
  patterns: readonly string[];
}

export const GITIGNORE_TEMPLATES: readonly GitignoreTemplate[] = [
  {
    id: 'node',
    label: 'Node',
    group: 'Language',
    patterns: ['node_modules/', 'npm-debug.log*', 'yarn-debug.log*', 'yarn-error.log*', 'pnpm-debug.log*', '.npm/', '.yarn/cache/', 'dist/', 'build/', 'coverage/', '.env', '.env.*', '!.env.example', '*.tsbuildinfo'],
  },
  {
    id: 'python',
    label: 'Python',
    group: 'Language',
    patterns: ['__pycache__/', '*.py[cod]', '*.egg-info/', '.eggs/', 'build/', 'dist/', '.venv/', 'venv/', '.pytest_cache/', '.mypy_cache/', '.ruff_cache/', '.coverage', 'htmlcov/', '.ipynb_checkpoints/', '.env'],
  },
  {
    id: 'go',
    label: 'Go',
    group: 'Language',
    patterns: ['*.exe', '*.exe~', '*.dll', '*.so', '*.dylib', '*.test', '*.out', 'go.work', 'go.work.sum', 'vendor/', '.env'],
  },
  {
    id: 'rust',
    label: 'Rust',
    group: 'Language',
    patterns: ['target/', '**/*.rs.bk', '*.pdb', '# Libraries usually leave Cargo.lock out; applications commit it.', '# Cargo.lock'],
  },
  {
    id: 'java',
    label: 'Java',
    group: 'Language',
    patterns: ['*.class', '*.jar', '*.war', '*.ear', '*.log', 'hs_err_pid*', 'target/', '.gradle/', 'build/', '!gradle/wrapper/gradle-wrapper.jar', 'out/'],
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    group: 'Framework',
    patterns: ['node_modules/', '.next/', 'out/', '.vercel/', 'next-env.d.ts', '.env', '.env*.local', '*.tsbuildinfo'],
  },
  {
    id: 'vite',
    label: 'Vite',
    group: 'Framework',
    patterns: ['node_modules/', 'dist/', 'dist-ssr/', '*.local', '.vite/', '.env', '.env.*', '!.env.example'],
  },
  {
    id: 'django',
    label: 'Django',
    group: 'Framework',
    patterns: ['*.log', 'local_settings.py', 'db.sqlite3', 'db.sqlite3-journal', 'media/', 'staticfiles/', '__pycache__/', '.env'],
  },
  {
    id: 'vscode',
    label: 'VS Code',
    group: 'Editor',
    patterns: ['.vscode/*', '!.vscode/settings.json', '!.vscode/tasks.json', '!.vscode/launch.json', '!.vscode/extensions.json', '*.code-workspace', '.history/'],
  },
  {
    id: 'jetbrains',
    label: 'JetBrains (IntelliJ, PyCharm, WebStorm)',
    group: 'Editor',
    patterns: ['.idea/', '*.iml', '*.iws', 'out/', '.fleet/'],
  },
  {
    id: 'vim',
    label: 'Vim and Emacs',
    group: 'Editor',
    patterns: ['*.swp', '*.swo', '*~', '[._]*.un~', 'Session.vim', '.netrwhist', '\\#*\\#', '.\\#*'],
  },
  {
    id: 'macos',
    label: 'macOS',
    group: 'System',
    patterns: ['.DS_Store', '.AppleDouble', '.LSOverride', '._*', '.Spotlight-V100', '.Trashes'],
  },
  {
    id: 'windows',
    label: 'Windows',
    group: 'System',
    patterns: ['Thumbs.db', 'Thumbs.db:encryptable', 'ehthumbs.db', 'Desktop.ini', '$RECYCLE.BIN/', '*.lnk'],
  },
  {
    id: 'linux',
    label: 'Linux',
    group: 'System',
    patterns: ['*~', '.fuse_hidden*', '.directory', '.Trash-*', '.nfs*'],
  },
];

/**
 * The chosen templates as one file, each under a heading, in the order chosen.
 * A pattern that an earlier template already wrote is left out, so combining
 * Node and Next.js does not list node_modules/ twice.
 */
export function combineGitignore(ids: readonly string[], custom = ''): string {
  const seen = new Set<string>();
  const sections: string[] = [];
  const add = (title: string, patterns: readonly string[]) => {
    const lines = patterns.filter((p) => {
      if (p.startsWith('#') || p === '') return true;
      if (seen.has(p)) return false;
      seen.add(p);
      return true;
    });
    if (lines.some((l) => !l.startsWith('#'))) sections.push(`# ${title}\n${lines.join('\n')}`);
  };
  for (const id of ids) {
    const t = GITIGNORE_TEMPLATES.find((x) => x.id === id);
    if (t) add(t.label, t.patterns);
  }
  add('Your own', custom.split('\n').map((l) => l.trim()).filter(Boolean));
  return sections.length ? `${sections.join('\n\n')}\n` : '';
}
