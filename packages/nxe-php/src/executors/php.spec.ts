import { ExecutorContext } from '@nrwl/devkit';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import build from './build/executor';
import lint from './lint/executor';
import serve from './serve/executor';
import testExecutor from './test/executor';

jest.mock('child_process', () => ({ ...jest.requireActual('child_process'), spawnSync: jest.fn() }));

describe('PHP executors', () => {
  let context: ExecutorContext;
  let app: string;

  beforeEach(() => {
    const root = mkdtempSync(join(tmpdir(), 'nxe-php-'));
    context = {
      root,
      cwd: root,
      isVerbose: false,
      projectName: 'app',
      projectsConfigurations: { version: 2, projects: { app: { root: 'apps/app' } } },
    };
    app = join(root, 'apps/app');
    mkdirSync(join(app, 'src'), { recursive: true });
    writeFileSync(join(app, 'index.php'), '<?php');
    writeFileSync(join(app, 'src/file.php'), '<?php');
    writeFileSync(join(app, 'src/file_test.php'), '<?php');
    writeFileSync(join(app, 'project.json'), '{}');
    jest.mocked(spawnSync).mockReturnValue({ status: 0, pid: 1, signal: null, stdout: '', stderr: '', output: [] });
  });

  afterEach(() => {
    rmSync(context.root, { recursive: true, force: true });
    jest.clearAllMocks();
  });

  it('copies PHP sources with their relative paths and excludes tests', async () => {
    const options = { main: 'apps/app/index.php', outputPath: 'dist/apps/app' };
    expect(await build(options, context)).toEqual({ success: true });
    const output = join(context.root, options.outputPath);
    expect(readFileSync(join(output, 'src/file.php'), 'utf8')).toBe('<?php');
    expect(existsSync(join(output, 'index.php'))).toBe(true);
    expect(existsSync(join(output, 'src/file_test.php'))).toBe(false);
    expect(existsSync(join(output, 'project.json'))).toBe(false);
    await expect(build({ ...options, main: 'missing.php' }, context)).rejects.toThrow(/entry point/);
  });

  it('runs the entry point with distinct arguments and a project working directory', async () => {
    const args = ['first argument', '--second', '$third'];
    expect(await serve({ index: 'apps/app/index.php', arguments: args, cmd: 'php8' }, context)).toEqual({
      success: true,
    });
    expect(spawnSync).toHaveBeenCalledWith('php8', [join(app, 'index.php'), ...args], { cwd: app, stdio: 'inherit' });
  });

  it('syntax checks each PHP source, including tests', async () => {
    expect(await lint({}, context)).toEqual({ success: true });
    expect(spawnSync).toHaveBeenCalledTimes(3);
    expect(spawnSync).toHaveBeenCalledWith('php', ['-l', join(app, 'src/file.php')], expect.anything());
  });

  it('runs only test scripts and reports nonzero exits', async () => {
    jest.mocked(spawnSync).mockReturnValueOnce({ status: 1, pid: 1, signal: null, stdout: '', stderr: '', output: [] });
    expect(await testExecutor({}, context)).toEqual({ success: false });
    expect(spawnSync).toHaveBeenCalledTimes(1);
    expect(spawnSync).toHaveBeenCalledWith('php', [join(app, 'src/file_test.php')], expect.anything());
  });
});
