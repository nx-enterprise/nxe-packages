import { readProjectConfiguration, updateJson } from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import application from './generator';

describe('Python applications', () => {
  it('uses the workspace layout, nested directory and trimmed tags', async () => {
    const tree = createTreeWithEmptyWorkspace();
    updateJson(tree, 'nx.json', (json) => ({
      ...json,
      workspaceLayout: { appsDir: 'services', libsDir: 'packages' },
    }));
    await application(tree, { name: 'MyApp', directory: 'Team/api', tags: 'web, internal, ' });
    const root = 'services/team/api/my-app';
    const main = root + '/src/hello.py';
    expect(readProjectConfiguration(tree, 'team-api-my-app')).toMatchObject({
      root,
      sourceRoot: root + '/src',
      projectType: 'application',
      tags: ['web', 'internal'],
      targets: {
        build: {
          executor: '@nx-enterprise/nxe-python:build',
          outputs: ['{options.outputPath}'],
          options: { main, outputPath: 'dist/' + root },
        },
        serve: { executor: '@nx-enterprise/nxe-python:serve', options: { main } },
        test: { executor: '@nx-enterprise/nxe-python:test' },
        lint: { executor: '@nx-enterprise/nxe-python:lint' },
      },
    });
    expect(tree.read(main, 'utf-8')).toContain('team-api-my-app');
    expect(tree.exists(root + '/src/test_hello.py')).toBe(true);
  });

  it('generates Django management commands without claiming a compiled output', async () => {
    const tree = createTreeWithEmptyWorkspace({ layout: 'apps-libs' });
    await application(tree, { name: 'web', template: 'django' });
    const project = readProjectConfiguration(tree, 'web');
    expect(project.targets?.build.outputs).toBeUndefined();
    expect(project.targets?.serve.options).toEqual({ main: 'apps/web/manage.py', templateType: 'django' });
    expect(tree.exists('apps/web/manage.py')).toBe(true);
    expect(tree.exists('apps/web/src/settings.py')).toBe(true);
    expect(tree.exists('apps/web/src/hello.py')).toBe(false);
  });

  it('rejects directory traversal', async () => {
    const tree = createTreeWithEmptyWorkspace();
    await expect(application(tree, { name: 'app', directory: '../other' })).rejects.toThrow();
  });
});
