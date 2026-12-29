# Dotfiles

mise config that sets up MacBooks (`laptop`) and an Ubuntu workbox (`workbox`).

A machine rebuilt from this repo should match the one it replaces, so every change to a machine is made here, including logins, keys and app settings.

## Public repo

Files, commits and PRs here are public. Keep secrets and personal data in 1Password and render them through fnox. Write examples with made-up names, or with this repo's own.

## Use what mise provides

Build with mise's own features, the way its docs do. Bootstrap is new and changes often, so check `mise bootstrap --help` and https://mise.jdx.dev/bootstrap.html for a built-in way before writing a script.

Leave apps on their defaults or presets. Each setting here is one the user chose to change.

## Modules

Each folder in `conf.d/` is one topic and holds everything for it: packages, config, services and scripts. Match the shape of its neighbours. `config.toml` and `conf.d/homebrew/` are only for tools and packages without a topic.

- **Dependencies:** install with Homebrew. mise `[tools]` manages languages and their tools. Use another source only where neither fits.
- **Tasks:** `shared:*`, `laptop:*` and `workbox:*` tasks run on every bootstrap, so make them safe to repeat. Commands for the user are `dot:*` tasks.
- **Lists that grow:** keep them in a data file that a task reads, like `conf.d/gh/extensions.txt`.
- **Shared values:** define them once in `[vars]`. mise leaves `{{ vars }}` unrendered in `[bootstrap.services]` commands, so those spell the value out.
- **Home folders:** capitalised on macOS (`~/Code`), lowercase on Linux (`~/code`).
- **Apps with their own build:** live in their own repo and are installed here as a pinned release.

### Workbox

- Services run under systemd, including ones that wrap Docker Compose.
- System services and desktop packages come from apt.

## Renames and removals

Make a clean break: the config describes only the end state. Put one-off migration and cleanup commands in the PR's to-do list, including uninstalling anything a fresh machine wouldn't have.

## Docs

- **`README.md`:** covers only installing and updating. Other notes go in the PR.
- **`conf.d/claude/CLAUDE.md.tera`:** instructions for agents in every project. Ones for this repo go in this file.

## Testing

A scratch `HOME` isolates files only. Services, systemd units and packages are still the live ones, so test those with `status` or `--dry-run`.

To test dotfiles:

1. Link your checkout to `.config/mise` in the scratch `HOME`.
2. Run from inside the scratch `HOME`. Anywhere under the real one, mise finds the live config too.
3. Preview everything with `mise bootstrap --only dotfiles --dry-run`, or write the files you changed with `mise dotfiles apply --yes <target>...`. Applying everything needs the 1Password secrets.

## Applying

Machines run from `~/.dotfiles`, a separate checkout of `main`, so merging alone changes nothing. Apply only from there: the next `dot update` undoes anything applied from another checkout.

When the user asks you to merge, finish the job:

1. Run `zsh -lic 'dot update'` on every machine the change affects. Ask first if it will restart the desktop or Docker, which closes open windows or stops containers.
2. Work through every item in the PR's to-do list yourself.
3. On each machine, confirm that each change is live: the service is running, the file has its new content, the command works.
