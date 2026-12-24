import { ExecutorContext } from '@nrwl/devkit';
import { spawnSync } from 'child_process';
import { resolve } from 'path';

export interface PythonOptions {
  main: string;
  templateType?: 'default' | 'django';
  cmd?: string;
  cwd?: string;
}

export function pythonProject(options: PythonOptions, context: ExecutorContext) {
  const project = context.projectsConfigurations?.projects[context.projectName ?? ''];
  if (!project) throw new Error('A Python project is required.');
  const root = resolve(context.root, project.root);
  const source = project.sourceRoot ? resolve(context.root, project.sourceRoot) : resolve(root, 'src');
  const main = resolve(context.root, options.main);
  const cwd = options.cwd ? resolve(context.root, options.cwd) : root;
  const django = options.templateType === 'django';

  function run(...args: string[]) {
    const result = spawnSync(options.cmd ?? 'python3', args, { cwd, stdio: 'inherit' });
    if (result.error) console.error(result.error.message);
    return { success: result.status === 0 };
  }
  return { source, main, django, run };
}
