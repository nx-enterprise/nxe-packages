import { ExecutorContext } from '@nrwl/devkit';
import { spawnSync } from 'child_process';
import { join, resolve } from 'path';
import build from './build/executor';
import lint from './lint/executor';
import serve from './serve/executor';
import testExecutor from './test/executor';

jest.mock('child_process', () => ({ ...jest.requireActual('child_process'), spawnSync: jest.fn() }));

describe('Python executors', () => {
  const root = resolve('workspace with spaces');
  const app = join(root, 'apps/demo');
  const src = join(app, 'src');
  const context: ExecutorContext = {
    root,
    cwd: root,
    isVerbose: false,
    projectName: 'demo',
    projectsConfigurations: { version: 2, projects: { demo: { root: 'apps/demo', sourceRoot: 'apps/demo/src' } } },
  };
  const options = { main: 'apps/demo/src/hello.py' };
  const result = { status: 0, pid: 1, signal: null, stdout: '', stderr: '', output: [] };
  beforeEach(() => {
    jest.mocked(spawnSync).mockReset().mockReturnValue(result);
  });

  it('uses a custom interpreter and cwd without passing paths through a shell', async () => {
    const cmd = '/virtual env/bin/python';
    expect(await serve({ ...options, cmd, cwd: 'local' }, context)).toEqual({ success: true });
    expect(spawnSync).toHaveBeenCalledWith(cmd, [join(src, 'hello.py')], {
      cwd: join(root, 'local'),
      stdio: 'inherit',
    });
  });

  it('only discovers tests inside this project and propagates failure', async () => {
    jest.mocked(spawnSync).mockReturnValueOnce({ ...result, status: 1 });
    expect(await testExecutor(options, context)).toEqual({ success: false });
    expect(spawnSync).toHaveBeenCalledWith('python3', ['-m', 'unittest', 'discover', '-s', src], {
      cwd: app,
      stdio: 'inherit',
    });
  });

  it('requires a destination for Python bytecode', async () => {
    await expect(build(options, context)).rejects.toThrow(/outputPath/);
    expect(spawnSync).not.toHaveBeenCalled();
  });

  it('routes Django commands through manage.py and lints both source and entry point', async () => {
    const django = { main: 'apps/demo/manage.py', templateType: 'django' as const };
    const main = join(app, 'manage.py');
    await build(django, context);
    await serve(django, context);
    await testExecutor(django, context);
    await lint(django, context);
    expect(jest.mocked(spawnSync).mock.calls.map((call) => call[1])).toEqual([
      [main, 'check', '--deploy'],
      [main, 'runserver'],
      [main, 'test', src],
      ['-m', 'flake8', src, main],
    ]);
  });
});
