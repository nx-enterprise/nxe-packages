import { ExecutorContext } from '@nrwl/devkit';
import { PythonOptions, pythonProject } from '../python';

export default async function test(options: PythonOptions, context: ExecutorContext) {
  const { run, django, main, source } = pythonProject(options, context);
  return django ? run(main, 'test', source) : run('-m', 'unittest', 'discover', '-s', source);
}
