import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';

it('generates and runs PHP projects using the built Nx plugin', () => {
  const root = mkdtempSync(join(tmpdir(), 'nxe-php-e2e-'));
  const modules = join(root, 'node_modules');
  const plugin = '@nx-enterprise/nxe-php';
  const nx = (...args: string[]) =>
    execFileSync(process.execPath, [require.resolve('nx/bin/nx.js'), ...args], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NX_WORKSPACE_ROOT_PATH: root, NX_DAEMON: 'false', NX_INTERACTIVE: 'false' },
    });
  try {
    mkdirSync(join(modules, '@nx-enterprise'), { recursive: true });
    symlinkSync(dirname(require.resolve('nx/package.json')), join(modules, 'nx'), 'junction');
    symlinkSync(resolve(__dirname, '../../../dist/packages/nxe-php'), join(modules, plugin), 'junction');
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'php-workspace', private: true }));
    writeFileSync(
      join(root, 'nx.json'),
      JSON.stringify({
        workspaceLayout: { appsDir: 'apps', libsDir: 'libs' },
        tasksRunnerOptions: { default: { runner: 'nx/tasks-runners/default' } },
      }),
    );
    nx('generate', plugin + ':app', 'demo', '--tags=web,public');
    nx('generate', plugin + ':nxe-php', 'utils', '--directory=shared');
    const project = JSON.parse(readFileSync(join(root, 'apps/demo/project.json'), 'utf8'));
    expect(project.tags).toEqual(['web', 'public']);
    expect(existsSync(join(root, 'libs/shared/utils/shared-utils.php'))).toBe(true);
    nx('run-many', '--targets=lint,test', '--projects=demo,shared-utils', '--parallel=1');
    nx('build', 'demo');
    expect(readFileSync(join(root, 'dist/apps/demo/index.php'), 'utf8')).toContain('Hello demo!');
    expect(nx('serve', 'demo')).toContain('Hello demo!');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 120000);
