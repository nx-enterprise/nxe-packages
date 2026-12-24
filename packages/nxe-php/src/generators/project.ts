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
import { NxPhpGeneratorSchema } from './schema';

export async function generateProject(
  tree: Tree,
  options: NxPhpGeneratorSchema,
  projectType: 'application' | 'library',
) {
  const { appsDir, libsDir } = getWorkspaceLayout(tree);
  const isApp = projectType === 'application';
  const segments = [...(options.directory ? options.directory.split(/[\\/]/) : []), options.name].map(
    (part) => names(part).fileName,
  );
  if (segments.some((part) => !/^[a-z0-9][a-z0-9_-]*$/i.test(part))) {
    throw new Error('Use a project name and directory segments containing letters, digits, underscores or hyphens.');
  }
  const projectName = segments.join('-');
  const root = joinPathFragments(isApp ? appsDir : libsDir, ...segments);
  const main = joinPathFragments(root, 'index.php');
  addProjectConfiguration(tree, projectName, {
    root,
    sourceRoot: root,
    projectType,
    tags:
      options.tags
        ?.split(',')
        .map((tag) => tag.trim())
        .filter(Boolean) ?? [],
    targets: {
      ...(isApp && {
        build: {
          executor: '@nx-enterprise/nxe-php:build',
          outputs: ['{options.outputPath}'],
          options: { main, outputPath: joinPathFragments('dist', root) },
        },
        serve: { executor: '@nx-enterprise/nxe-php:serve', options: { index: main } },
      }),
      lint: { executor: '@nx-enterprise/nxe-php:lint' },
      test: { executor: '@nx-enterprise/nxe-php:test' },
    },
  });
  generateFiles(tree, join(__dirname, projectType, 'files'), root, { projectName, template: '' });
  await formatFiles(tree);
}
