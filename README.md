# dotfiles

Dotfiles and machine setup for my macOS laptop and Ubuntu workbox, managed with [mise](https://mise.jdx.dev).

## Install

### Laptop

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/angusfretwell/dotfiles/main/bin/setup-laptop)"
```

### Workbox

From the laptop:

```bash
dot workbox:up
```

Then, on the workbox, sign in to Obsidian Sync and connect the vault:

```bash
ob login
ob sync-setup --vault "<name>" --path ~/vault
```

Before replacing a workbox, run this on the old one:

```bash
dot workbox:down
```

## Update

```bash
dot update
```

To also upgrade installed packages and tools, and uninstall packages nothing declares any more:

```bash
dot upgrade
```

## Layout

Each folder in `conf.d/` is one topic, holding its config and the files it uses:

- `mise.toml` applies to both machines, `mise.laptop.toml` and `mise.workbox.toml` to one.
- `mise-tasks/{shared,laptop,workbox}/` holds bootstrap steps. One-line steps go in the config instead.
- `commands/` holds the scripts behind `dot` commands, which the config declares as `dot:*` tasks.
- `bin/` holds commands linked into `~/.local/bin`.

A topic declares the packages and tools it needs. mise installs languages and developer tools, and Homebrew installs everything else. On the workbox, apt is for system services and desktop packages, and GitHub releases are for apps that neither packages.

Languages and tools without a topic go in `config.toml`, and packages without one go in `conf.d/homebrew/`.

## License

MIT
