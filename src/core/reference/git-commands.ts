/**
 * Everyday git, in plain words, with the undo recipes people search for when
 * something has gone wrong. Uses the modern commands (switch, restore) that
 * git has had since 2.23, and --force-with-lease rather than --force.
 */
import type { RefEntry } from './search';

type Row = [id: string, code: string, title: string, text: string, keywords?: string];

const GROUPS: [group: string, rows: Row[]][] = [
  [
    'Setup',
    [
      ['config-name', 'git config --global user.name "Your Name"', 'Set your name', 'The name written into every commit you make on this computer.', 'configure identity author'],
      ['config-email', 'git config --global user.email "you@example.com"', 'Set your email', 'The email written into your commits. Use the one your GitHub or GitLab account knows, so commits link to you.', 'configure identity author'],
      ['config-default-branch', 'git config --global init.defaultBranch main', 'Name new repositories\' first branch "main"', 'Without it, older git versions call the first branch "master".', 'master main'],
      ['init', 'git init', 'Start a repository here', 'Turns the current folder into a git repository. Nothing is tracked until you add and commit it.', 'create new repo'],
      ['clone', 'git clone <url>', 'Copy a repository', 'Downloads a repository and its whole history into a new folder, with "origin" set to the URL.', 'download copy repo'],
    ],
  ],
  [
    'Everyday',
    [
      ['status', 'git status', 'See what has changed', 'Lists files that are changed, staged for the next commit, or not tracked yet. Run it often; it also suggests the next command.', 'changes modified'],
      ['add', 'git add <file>', 'Stage a file', 'Puts the file\'s current changes into the next commit. "git add ." stages everything in this folder.', 'stage'],
      ['add-p', 'git add -p', 'Stage part of a file', 'Shows each changed piece (hunk) and asks y or n, so one commit holds one idea.', 'patch hunk partial'],
      ['commit', 'git commit -m "Describe the change"', 'Commit what is staged', 'Saves the staged changes as a new commit with a message.', 'save'],
      ['commit-a', 'git commit -am "Describe the change"', 'Stage and commit tracked files', 'Stages every change to files git already tracks, then commits. New files are not included.', 'save'],
      ['diff', 'git diff', 'See unstaged changes', 'Shows line by line what you changed and have not staged yet.', 'changes compare'],
      ['diff-staged', 'git diff --staged', 'See what will be committed', 'Shows the staged changes, which is exactly what the next commit will contain.', 'cached changes'],
      ['mv-rm', 'git mv old-name new-name\ngit rm <file>', 'Rename or delete a tracked file', 'Moves or deletes the file and stages that change in one step.', 'rename move delete remove'],
    ],
  ],
  [
    'Branches',
    [
      ['branch', 'git branch', 'List branches', 'Lists your local branches; the current one is marked with *. Add -a to include remote ones.', 'list'],
      ['switch-c', 'git switch -c <name>', 'Create a branch and move to it', 'Starts a new branch from where you are now. The older form is "git checkout -b".', 'new branch checkout'],
      ['switch', 'git switch <name>', 'Move to another branch', 'Changes your files to match that branch. Git refuses if uncommitted changes would be lost.', 'checkout change branch'],
      ['merge', 'git merge <branch>', 'Merge a branch into this one', 'Brings the other branch\'s commits into the current branch, with a merge commit if both have moved on.', 'combine join'],
      ['rebase', 'git rebase main', 'Replay this branch on top of main', 'Moves your branch\'s commits to start from the tip of main, for a straight history. Do not rebase commits others have already pulled.', 'update branch linear'],
      ['branch-d', 'git branch -d <name>', 'Delete a merged branch', 'Removes the branch label. -d refuses if the branch is not merged; -D deletes anyway.', 'delete remove'],
      ['branch-m', 'git branch -m <new-name>', 'Rename the current branch', 'Gives the branch you are on a new name. Pushed branches also need the old name deleted on the remote.', 'rename'],
    ],
  ],
  [
    'Remotes',
    [
      ['remote-v', 'git remote -v', 'List remotes', 'Shows the servers this repository talks to and their URLs.', 'origin url'],
      ['remote-add', 'git remote add origin <url>', 'Connect to a remote', 'Names a server "origin" so you can push to and pull from it.', 'origin github'],
      ['fetch', 'git fetch', 'Download without changing your files', 'Gets new commits and branches from the remote but leaves your work alone. Safe at any time.', 'update download'],
      ['pull', 'git pull', 'Download and merge', 'Fetches, then merges the remote branch into yours.', 'update download'],
      ['pull-rebase', 'git pull --rebase', 'Download and replay your commits on top', 'Fetches, then rebases your local commits onto the remote branch, which avoids "Merge branch" commits.', 'update rebase'],
      ['push-u', 'git push -u origin <branch>', 'Push a new branch', 'Sends the branch to the remote and remembers the link, so plain "git push" works from then on.', 'upload upstream'],
      ['push', 'git push', 'Send your commits', 'Uploads your new commits to the remote branch. Rejected if the remote has commits you do not; pull first.', 'upload'],
      ['push-lease', 'git push --force-with-lease', 'Overwrite the remote branch, safely', 'Needed after a rebase or amend. Unlike --force, it refuses if someone else pushed in the meantime.', 'force push overwrite'],
    ],
  ],
  [
    'History',
    [
      ['log', 'git log --oneline --graph', 'See history, compactly', 'One line per commit, with a drawing of branches and merges. Add --all for every branch.', 'history commits'],
      ['log-p', 'git log -p <file>', 'See every change to a file', 'Every commit that touched the file, with its diff.', 'history file'],
      ['show', 'git show <commit>', 'See one commit', 'The commit\'s message, author, date and changes. "git show HEAD" is the latest.', 'inspect'],
      ['blame', 'git blame <file>', 'See who last changed each line', 'Each line with the commit, author and date that last changed it.', 'annotate author'],
      ['log-s', 'git log -S "some text"', 'Find when text appeared or vanished', 'Lists the commits that added or removed that exact text. Handy for "when was this function deleted?".', 'search pickaxe'],
      ['diff-branches', 'git diff main...feature', 'See what a branch changed', 'The changes on feature since it split from main, which is what a pull request shows.', 'compare'],
      ['reflog', 'git reflog', 'See everywhere HEAD has been', 'A local diary of every commit you were on, including ones no branch points to any more. The key to most rescues.', 'recover lost'],
    ],
  ],
  [
    'Stash',
    [
      ['stash', 'git stash', 'Put changes aside', 'Saves your uncommitted changes and gives you a clean working tree, so you can switch branches.', 'save shelve'],
      ['stash-u', 'git stash -u', 'Put changes aside, new files too', 'Like git stash, but also stashes files git does not track yet.', 'untracked'],
      ['stash-list', 'git stash list', 'List stashes', 'Shows every stash, newest first, as stash@{0}, stash@{1} and so on.', ''],
      ['stash-pop', 'git stash pop', 'Bring the last stash back', 'Applies the newest stash and removes it from the list. If it conflicts, the stash is kept.', 'restore unstash'],
      ['stash-apply', 'git stash apply stash@{1}', 'Apply an older stash and keep it', 'Applies a chosen stash but leaves it in the list, in case you need it again.', 'restore'],
    ],
  ],
  [
    'Undo recipes',
    [
      ['undo-unstage', 'git restore --staged <file>', 'Unstage a file', 'Takes the file out of the next commit. Your changes stay in the file.', 'undo add'],
      ['undo-discard', 'git restore <file>', 'Discard local changes to a file', 'Puts the file back as it was at the last commit. The changes are gone for good; stash them if unsure.', 'revert file throw away reset'],
      ['undo-amend-message', 'git commit --amend -m "Better message"', 'Fix the last commit message', 'Rewrites the message of the commit you just made. If it was pushed, you will need git push --force-with-lease.', 'amend typo reword'],
      ['undo-amend-add', 'git add forgotten-file\ngit commit --amend --no-edit', 'Add a forgotten file to the last commit', 'Folds the file into the last commit and keeps its message.', 'amend forgot'],
      ['undo-last-commit-keep', 'git reset --soft HEAD~1', 'Undo the last commit, keep the changes', 'Removes the commit but leaves its changes staged, ready to commit again. Only for commits not yet pushed.', 'uncommit'],
      ['undo-last-commit-discard', 'git reset --hard HEAD~1', 'Undo the last commit and throw it away', 'Deletes the commit and its changes, and any uncommitted work too. git reflog can still find the commit for a while.', 'delete commit'],
      ['undo-wrong-branch', 'git branch new-branch\ngit reset --hard HEAD~1\ngit switch new-branch', 'I committed to the wrong branch', 'On the branch you committed to by mistake: make a new branch at this commit, move the current branch back one commit, then switch to the new one. Commit or stash other changes first, and only do this if the commit is not pushed.', 'main master mistake move commit'],
      ['undo-pushed', 'git revert <commit>\ngit push', 'Undo a commit that is already pushed', 'Makes a new commit that does the opposite of the old one. History is not rewritten, so it is safe on shared branches.', 'revert public shared'],
      ['undo-deleted-branch', 'git reflog\ngit switch -c <name> <commit>', 'Recover a deleted branch', 'Find the branch\'s last commit in the reflog (git also printed it when deleting: "was abc1234"), then make a branch there again.', 'restore lost'],
      ['undo-bad-reset', 'git reflog\ngit reset --hard HEAD@{1}', 'Undo a reset, rebase or merge that went wrong', 'The reflog lists where HEAD was before; reset back to that entry. HEAD@{1} is the step before the last one.', 'recover lost rebase'],
      ['undo-merge-abort', 'git merge --abort', 'Give up on a merge with conflicts', 'Stops the merge and puts everything back as it was before you started it.', 'conflict cancel'],
      ['undo-rebase-abort', 'git rebase --abort', 'Give up on a rebase', 'Stops the rebase and returns the branch to where it was.', 'conflict cancel'],
      ['undo-file-from-commit', 'git restore --source=<commit> <file>', 'Get a file back from an older commit', 'Replaces the file with its version in that commit. Use HEAD~1 for the commit before the last.', 'old version checkout'],
      ['undo-clean', 'git clean -n\ngit clean -f', 'Delete untracked files', 'The first line lists what would be deleted; the second deletes it. Add -d for folders. There is no undo.', 'untracked remove'],
    ],
  ],
];

export const GIT_COMMANDS: readonly RefEntry[] = GROUPS.flatMap(([group, rows]) =>
  rows.map(([id, code, title, text, keywords]) => ({ id, code, title, text, group, keywords })),
);
