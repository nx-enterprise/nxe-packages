import { ExecutorContext } from '@nrwl/devkit';
import { phpFiles, projectRoot, runPhp } from '../php';

export default async function lint(_options: unknown, context: ExecutorContext) {
  const root = projectRoot(context);
  const sources = phpFiles(root);
  return { success: sources.length > 0 && sources.every((file) => runPhp(root, ['-l', file])) };
}
