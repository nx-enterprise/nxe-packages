import { ExecutorContext } from '@nrwl/devkit';
import { PythonOptions, pythonProject } from '../python';

export default async function lint(options: PythonOptions, context: ExecutorContext) {
  const { run, django, main, source } = pythonProject(options, context);
  return run('-m', 'flake8', source, ...(django ? [main] : []));
}
