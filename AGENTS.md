# Agents

## Before creating a PR

`commands/` is generated from the skills. If you touched any `SKILL.md`, sync it and commit the result
with your change:

```sh
python3 tools/skills2commands.py          # rebuild commands/
python3 tools/skills2commands.py --check  # must print "commands/ is up to date"
```

Never edit `commands/` by hand.

## Frontmatter must parse as YAML

A plain (unquoted) value can't contain `: `, so a description like `... Read-only: it never ...`
breaks the skill. Write long descriptions as a folded block:

```yaml
description: >-
  Does X. Read-only: it never does Y. Use when ...
```

Check every skill and command before committing (must print `frontmatter ok`):

```sh
uv run -q --with pyyaml python -c "
import glob, sys, yaml
bad = 0
for f in sorted(glob.glob('*/*/SKILL.md') + glob.glob('commands/*/*.md')):
    try: yaml.safe_load(open(f).read().split('---')[1])
    except yaml.YAMLError as e: bad = 1; print(f, str(e).splitlines()[0])
print('frontmatter broken' if bad else 'frontmatter ok'); sys.exit(bad)
"
```
