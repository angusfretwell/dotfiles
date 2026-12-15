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

The workbox serves everything under `vars.domain`, set in [`conf.d/portless/mise.workbox.toml`](conf.d/portless/mise.workbox.toml). Setup offers to override it, and keeps the override in `config.local.toml`, which git ignores:

```toml
[vars]
domain = "example.com"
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

## License

MIT
