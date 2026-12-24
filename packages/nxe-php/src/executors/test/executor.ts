import { ExecutorContext } from '@nrwl/devkit';
import { phpFiles, projectRoot, runPhp } from '../php';

export default async function test(_options: unknown, context: ExecutorContext) {
  const root = projectRoot(context);
  const tests = phpFiles(root).filter((file) => file.endsWith('_test.php'));
  if (!tests.length) console.error('No *_test.php files found in ' + root);
  return { success: tests.length > 0 && tests.every((file) => runPhp(root, [file])) };
}
