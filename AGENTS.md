# Dotfiles

mise config that sets up MacBooks (`laptop`) and an Ubuntu workbox (`workbox`).

A machine rebuilt from this repo should match the one it replaces, so every change to a machine is made here, including logins, keys and app settings.

## Public repo

Files, commits and PRs here are public. Keep secrets and personal data in 1Password and render them through fnox. Write examples with made-up names, or with this repo's own.

## Use what mise provides

Follow mise's idioms and best practices. Its bootstrap features are new and change often, so check `mise bootstrap --help` and https://mise.jdx.dev/bootstrap.html for a built-in way before writing a script.

Take an app's defaults or presets the same way: each setting here is one the user chose to change.

## Modules

Each folder in `conf.d/` is one topic and holds everything for it: packages, config, services and scripts. Match the shape of its neighbours. `config.toml` and `conf.d/homebrew/` are only for tools and packages without a topic.

- **Dependencies:** install with Homebrew. mise `[tools]` manages languages and their tools. Use another source only where neither fits.
- **Tasks:** `shared:*`, `laptop:*` and `workbox:*` tasks run on every bootstrap, so make them safe to repeat. Commands for the user are `dot:*` tasks.
- **Lists that grow:** keep them in a data file that a task reads, like `conf.d/gh/extensions.txt`.
- **Shared values:** define them once in `[vars]`. mise leaves `{{ vars }}` unrendered in `[bootstrap.services]` commands, so those spell the value out.
- **Home folders:** capitalised on macOS (`~/Code`), lowercase on Linux (`~/code`).
- **Apps with their own build:** live in their own repo and are installed here as a pinned release.

`conf.d/claude/` holds instructions that load in agent sessions for every project.

### Workbox

- Services run under systemd, including ones that wrap Docker Compose.
- System services and desktop packages come from apt.

## Renames and removals

Make a clean break: the config describes only the end state. Put one-off migration and cleanup commands in the PR's to-do list, including uninstalling anything a fresh machine wouldn't have.

The README covers installing and updating. Other notes go in the PR.

## Testing

A scratch `HOME` protects files only. Applying services or systemd units still restarts the live ones, and `mise bootstrap packages prune` still uninstalls real packages. Test those with `status` or `--dry-run`. To test dotfiles, run `mise bootstrap --only dotfiles` with a scratch `HOME` and `XDG_CONFIG_HOME`.

## Applying

Machines run from `~/.dotfiles`, a separate checkout of `main`, so merging alone changes nothing. When the user asks you to merge, finish the job:

1. Run `zsh -lic 'dot update'` on every machine the change affects. Ask first if it will restart the desktop or Docker, which closes open windows or stops containers.
2. Work through the PR's to-do list yourself.
3. Check the result on each machine.
