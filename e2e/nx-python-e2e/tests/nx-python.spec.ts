import { spawnSync } from 'child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';

it('generates and runs Python projects using the built Nx plugin', () => {
  const root = mkdtempSync(join(tmpdir(), 'nxe-python-e2e-'));
  const modules = join(root, 'node_modules');
  const plugin = '@nx-enterprise/nxe-python';
  const nx = (...args: string[]) => {
    const result = spawnSync(process.execPath, [require.resolve('nx/bin/nx.js'), ...args], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NX_WORKSPACE_ROOT_PATH: root, NX_DAEMON: 'false', NX_INTERACTIVE: 'false' },
    });
    const output = result.stdout + result.stderr;
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(output);
    return output;
  };
  try {
    mkdirSync(join(modules, '@nx-enterprise'), { recursive: true });
    const installed = join(modules, plugin);
    cpSync(resolve(__dirname, '../../../dist/packages/nxe-python'), installed, { recursive: true });
    const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
    for (const dependency of ['nx', '@nrwl/devkit', 'tslib']) {
      expect(manifest.dependencies[dependency]).toBeDefined();
      const destination = join(modules, dependency);
      mkdirSync(dirname(destination), { recursive: true });
      symlinkSync(dirname(require.resolve(dependency + '/package.json')), destination, 'junction');
    }
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'python-workspace', private: true }));
    writeFileSync(
      join(root, 'nx.json'),
      JSON.stringify({
        workspaceLayout: { appsDir: 'apps', libsDir: 'libs' },
        tasksRunnerOptions: { default: { runner: 'nx/tasks-runners/default' } },
      }),
    );
    nx('generate', plugin + ':app', 'demo', '--directory=team', '--tags=web,public');
    const project = JSON.parse(readFileSync(join(root, 'apps/team/demo/project.json'), 'utf8'));
    expect(project.tags).toEqual(['web', 'public']);
    const nested = join(root, 'apps/team/demo/src/tools');
    mkdirSync(nested);
    writeFileSync(join(nested, 'helper.py'), 'value = 42\n');
    nx('build', 'team-demo');
    expect(existsSync(join(root, 'dist/apps/team/demo/tools/helper.pyc'))).toBe(true);
    expect(existsSync(join(root, 'dist/apps/team/demo/hello.pyc'))).toBe(true);
    expect(nx('serve', 'team-demo')).toContain('Hello team-demo');
    expect(nx('test', 'team-demo')).toContain('Ran 1 test');
    nx('lint', 'team-demo');

    nx('generate', plugin + ':nxe-python', 'site', '--template=django');
    nx('build', 'site');
    nx('lint', 'site');
    expect(nx('test', 'site')).toContain('Ran 1 test');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 120000);
