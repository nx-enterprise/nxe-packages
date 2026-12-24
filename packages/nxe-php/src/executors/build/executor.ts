import { ExecutorContext } from '@nrwl/devkit';
import { copyFileSync, mkdirSync } from 'fs';
import { dirname, join, relative, resolve, sep } from 'path';
import { phpFiles, projectRoot } from '../php';
import { BuildExecutorSchema } from './schema';

export default async function build(options: BuildExecutorSchema, context: ExecutorContext) {
  const root = projectRoot(context);
  const output = resolve(context.root, options.outputPath);
  const sources = phpFiles(root).filter((file) => !file.endsWith('_test.php'));
  if (!sources.includes(resolve(context.root, options.main))) {
    throw new Error('The PHP entry point must be a project source file.');
  }
  if (output === root || output.startsWith(root + sep)) {
    throw new Error('Choose an output directory outside the PHP project.');
  }
  for (const file of sources) {
    const destination = join(output, relative(root, file));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(file, destination);
  }
  return { success: true };
}
