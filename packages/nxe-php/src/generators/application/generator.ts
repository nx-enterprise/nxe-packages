import { Tree } from '@nrwl/devkit';
import { generateProject } from '../project';
import { NxPhpGeneratorSchema } from '../schema';

export default function generator(tree: Tree, options: NxPhpGeneratorSchema) {
  return generateProject(tree, options, 'application');
}
