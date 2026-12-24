import { ExecutorContext } from '@nrwl/devkit';
import { resolve } from 'path';
import { projectRoot, runPhp } from '../php';

interface ServeOptions {
  cmd?: string;
  cwd?: string;
  index?: string;
  arguments?: string[];
}

export default async function serve(options: ServeOptions, context: ExecutorContext) {
  const cwd = options.cwd ? resolve(context.root, options.cwd) : projectRoot(context);
  const index = options.index ?? 'index.php';
  const entry = resolve(index === 'index.php' ? cwd : context.root, index);
  return { success: runPhp(cwd, [entry, ...(options.arguments ?? [])], options.cmd) };
}
