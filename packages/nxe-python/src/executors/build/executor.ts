import { ExecutorContext } from '@nrwl/devkit';
import { join, resolve } from 'path';
import { PythonOptions, pythonProject } from '../python';

export default async function build(options: PythonOptions & { outputPath?: string }, context: ExecutorContext) {
  const { run, django, main, source } = pythonProject(options, context);
  if (django) return run(main, 'check', '--deploy');
  if (!options.outputPath) throw new Error('Python builds require an outputPath.');
  return run(join(__dirname, 'compile_sources.py'), source, main, resolve(context.root, options.outputPath));
}
