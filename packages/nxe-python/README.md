# @nx-enterprise/nxe-python

Generate a Python application in an Nx 15 workspace. The generator uses the
workspace's application directory and accepts nested directories and tags.

With the plugin installed, activate a Python 3 environment and install Flake8
for linting. Django is only needed for the Django template.

```sh
python3 -m pip install flake8
pnpm exec nx g @nx-enterprise/nxe-python:app demo --directory=team --tags=api,internal
pnpm exec nx build team-demo
pnpm exec nx lint team-demo
pnpm exec nx test team-demo
pnpm exec nx serve team-demo
```

The default build compiles Python sources with `py_compile` under
`dist/<project-root>`. Tests use `unittest` discovery in the source directory.
Serve runs `src/hello.py`. To change the interpreter, set `cmd` to an executable
name or absolute path. The working directory defaults to the project root.
The `cwd`, `main` and `outputPath` options resolve from the workspace root.

## Django

```sh
python3 -m pip install 'Django>=5.2,<6'
pnpm exec nx g @nx-enterprise/nxe-python:app web --template=django
pnpm exec nx build web
pnpm exec nx test web
pnpm exec nx serve web
```

The Django targets use `manage.py check --deploy`, `test` and `runserver`.
Lint checks both `manage.py` and the source directory with Flake8. The generated
settings are for local development. Expect deployment warnings with debug mode
enabled. Set `DJANGO_SECRET_KEY` to keep sessions valid across restarts.
Otherwise the development key changes with each process.

## Plugin checks

With Flake8 and Django installed in the active Python environment, run
`pnpm exec nx e2e nxe-python-e2e` to exercise both templates in a temporary
workspace. Run `pnpm exec nx test nxe-python` for the unit tests.

Adapted from the MIT-licensed NxPy plugin by Code ON, Melvin Vega and Diana Rodriguez.
