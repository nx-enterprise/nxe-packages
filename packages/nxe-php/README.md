# @nx-enterprise/nxe-php

Use this plugin in an Nx 15 workspace with matching `@nrwl/devkit`, `tslib` and the PHP CLI on your PATH.

```sh
pnpm nx generate @nx-enterprise/nxe-php:application demo --tags=web,public
pnpm nx generate @nx-enterprise/nxe-php:library utils --directory=shared
pnpm nx lint demo
pnpm nx test shared-utils
pnpm nx build demo
pnpm nx serve demo
```

The generators use the workspace's application and library directories. The aliases are `app` for applications and `lib` or `nxe-php` for libraries.

- `lint` runs `php -l` on PHP files.
- `test` runs each `*_test.php` script with PHP. A nonzero exit fails the target.
- `build` copies application PHP sources to `dist/<project-root>`, preserving subdirectories and excluding test scripts.
- `serve` runs the application's `index.php` once with the PHP CLI. Use the target's `arguments` array to pass script arguments.

File discovery skips `vendor`, `node_modules`, `.git` and `dist` directories.

## Plugin development

Run `pnpm nx build nxe-php`, `pnpm nx test nxe-php` and `pnpm nx lint nxe-php` to check the plugin.
Run `pnpm nx e2e nxe-php-e2e` to build it and exercise the generated projects with PHP in a temporary workspace.
