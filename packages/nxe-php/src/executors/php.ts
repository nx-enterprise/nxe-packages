import { ExecutorContext } from '@nrwl/devkit';
import { spawnSync } from 'child_process';
import { readdirSync } from 'fs';
import { join, resolve } from 'path';

export function projectRoot(context: ExecutorContext) {
  const project = context.projectsConfigurations?.projects[context.projectName ?? ''];
  if (!project) throw new Error('A PHP project is required.');
  return resolve(context.root, project.root);
}

export function phpFiles(root: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory() && !['.git', 'vendor', 'node_modules', 'dist'].includes(entry.name)) {
      files.push(...phpFiles(path));
    } else if (entry.isFile() && entry.name.endsWith('.php')) {
      files.push(path);
    }
  }
  return files;
}

export function runPhp(cwd: string, args: string[], cmd = 'php') {
  const result = spawnSync(cmd, args, { cwd, stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  return result.status === 0;
}
