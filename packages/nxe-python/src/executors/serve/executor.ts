import { ExecutorContext } from '@nrwl/devkit';
import { PythonOptions, pythonProject } from '../python';

export default async function serve(options: PythonOptions, context: ExecutorContext) {
  const { run, django, main } = pythonProject(options, context);
  return django ? run(main, 'runserver') : run(main);
}
