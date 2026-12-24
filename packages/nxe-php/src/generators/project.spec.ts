import { readProjectConfiguration, updateJson } from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import application from './application/generator';
import library from './library/generator';

describe('PHP generators', () => {
  it('uses the configured layout and workspace-relative target paths', async () => {
    const tree = createTreeWithEmptyWorkspace();
    updateJson(tree, 'nx.json', (json) => ({
      ...json,
      workspaceLayout: { appsDir: 'services', libsDir: 'packages' },
    }));
    await application(tree, { name: 'MyApp', directory: 'Team/api', tags: 'web, internal' });
    const project = readProjectConfiguration(tree, 'team-api-my-app');
    const root = 'services/team/api/my-app';
    expect(project).toMatchObject({
      root,
      sourceRoot: root,
      projectType: 'application',
      tags: ['web', 'internal'],
      targets: {
        build: {
          executor: '@nx-enterprise/nxe-php:build',
          options: { main: root + '/index.php', outputPath: 'dist/' + root },
        },
        serve: { executor: '@nx-enterprise/nxe-php:serve', options: { index: root + '/index.php' } },
        test: { executor: '@nx-enterprise/nxe-php:test' },
        lint: { executor: '@nx-enterprise/nxe-php:lint' },
      },
    });
    expect(tree.read(root + '/index.php', 'utf-8')).toContain('Hello team-api-my-app!');
    expect(tree.exists(root + '/index_test.php')).toBe(true);
  });

  it('creates PHP library sources and tests under libs', async () => {
    const tree = createTreeWithEmptyWorkspace({ layout: 'apps-libs' });
    await library(tree, { name: 'utils', directory: 'shared' });
    const config = readProjectConfiguration(tree, 'shared-utils');
    expect(config.projectType).toBe('library');
    expect(Object.keys(config.targets ?? {}).sort()).toEqual(['lint', 'test']);
    expect(tree.exists('libs/shared/utils/shared-utils.php')).toBe(true);
    expect(tree.read('libs/shared/utils/shared-utils_test.php', 'utf-8')).toContain('/shared-utils.php');
  });

  it('rejects paths that escape the chosen project directory', async () => {
    const tree = createTreeWithEmptyWorkspace();
    await expect(application(tree, { name: 'app', directory: '../other' })).rejects.toThrow();
  });
});
