import {
  addProjectConfiguration,
  formatFiles,
  generateFiles,
  getWorkspaceLayout,
  joinPathFragments,
  names,
  Tree,
} from '@nrwl/devkit';
import { join } from 'path';
import { NxPythonGeneratorSchema } from './schema';

export default async function application(tree: Tree, options: NxPythonGeneratorSchema) {
  const templateType = options.template ?? 'default';
  if (templateType !== 'default' && templateType !== 'django') {
    throw new Error('Choose the default or django template.');
  }
  const parts = [...(options.directory ? options.directory.split(/[\\/]/) : []), options.name].map(
    (part) => names(part).fileName,
  );
  if (parts.some((part) => !/^[a-z0-9][a-z0-9_-]*$/i.test(part))) {
    throw new Error('Use letters, digits, underscores or hyphens in project and directory names.');
  }
  const projectName = parts.join('-');
  const root = joinPathFragments(getWorkspaceLayout(tree).appsDir, ...parts);
  const sourceRoot = joinPathFragments(root, 'src');
  const django = templateType === 'django';
  const main = django ? joinPathFragments(root, 'manage.py') : joinPathFragments(sourceRoot, 'hello.py');
  const app = { templateType, main };
  addProjectConfiguration(tree, projectName, {
    root,
    sourceRoot,
    projectType: 'application',
    tags:
      options.tags
        ?.split(',')
        .map((tag) => tag.trim())
        .filter(Boolean) ?? [],
    targets: {
      build: {
        executor: '@nx-enterprise/nxe-python:build',
        ...(django
          ? { options: app }
          : {
              outputs: ['{options.outputPath}'],
              options: { ...app, outputPath: joinPathFragments('dist', root) },
            }),
      },
      serve: { executor: '@nx-enterprise/nxe-python:serve', options: app },
      lint: { executor: '@nx-enterprise/nxe-python:lint', options: app },
      test: { executor: '@nx-enterprise/nxe-python:test', options: app },
    },
  });
  generateFiles(tree, join(__dirname, 'files', templateType), root, { projectName, template: '' });
  await formatFiles(tree);
}
