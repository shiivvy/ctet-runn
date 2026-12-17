"""Write sw.js: every site file goes into the offline list, and the version changes whenever any file changes.
Run from the repo root after editing anything: python tools/mksw.py"""
import hashlib, json, os
SKIP_DIRS = {'tools', 'node_modules'}  # folders starting with . are skipped too
SKIP_FILES = {'sw.js', 'README.md', '.gitignore', '.nojekyll', '404.html'}
files, h = [], hashlib.sha1()
for root, dirs, names in os.walk('.'):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith('.'))
    for n in sorted(names):
        if n in SKIP_FILES or n.startswith('.'): continue
        p = os.path.join(root, n)[2:].replace('\\', '/')
        files.append(p); h.update(p.encode()); h.update(open(p, 'rb').read())
dirs_index = ['./'] + sorted({f.rsplit('/', 1)[0] + '/' for f in files if f.endswith('/index.html')})
lst = dirs_index + files
src = open('tools/sw-template.js', encoding='utf-8').read()
src = src.replace('__VERSION__', h.hexdigest()[:10]).replace('__FILES__', json.dumps(lst, indent=1))
open('sw.js', 'w', encoding='utf-8', newline='\n').write(src)
print('sw.js:', len(lst), 'files, version', h.hexdigest()[:10])
