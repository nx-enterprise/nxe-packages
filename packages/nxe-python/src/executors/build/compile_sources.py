"""Compile project sources into the Nx output directory."""
import py_compile
import sys
from pathlib import Path

source, main, output = map(Path, sys.argv[1:])
if not main.is_file() or main.suffix != '.py' or source not in main.parents:
    sys.exit('The Python entry point must be a file under the source root.')
if output == source or source in output.parents:
    sys.exit('Choose an output directory outside the Python source tree.')

for path in source.rglob('*.py'):
    target = output / path.relative_to(source).with_suffix('.pyc')
    py_compile.compile(str(path), cfile=str(target), doraise=True)
