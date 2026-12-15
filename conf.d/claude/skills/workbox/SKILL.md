---
name: workbox
description: Serve pages, exchange files, and sign in to AWS on the workbox. Use before starting anything the user might open in a browser, saving a file for the user, asking the user for a file, or signing in to AWS.
---

## Serving pages

Serve anything the user might open in a browser through portless, and keep it running after you reply. On this machine portless serves `https://<name>.wbox.dev` to every device on the user's tailnet, so link that URL in place of `localhost:<port>`. Take the URL from portless's output or `portless get <name>`, since in a worktree portless prefixes the name with the branch.

- A project with portless config (a `"portless"` key in `package.json`, or a `portless.json`): run its dev script.
- Anything else: `portless <name> <cmd>`. Portless passes the port in `PORT`; hand it to commands that ignore that variable: `portless <name> sh -c 'python3 -m http.server "$PORT"'`.
- A server already listening on a fixed port, such as a Docker container: `portless alias <name> <port>`.

## Exchanging files

`~/share` is shared with the user's laptops, which mount it at `/Volumes/Workbox`, and dufs serves it at `https://files.wbox.dev/` to every device on the tailnet. Save files meant for the user there and give them both the laptop path and a link:

- A file at `~/share/<dir>/<file>`: `/Volumes/Workbox/<dir>/<file>` and its preview link, `https://files.wbox.dev/<dir>?preview=<file>`, which opens the file inside its folder's listing.
- A folder at `~/share/<dir>`: `/Volumes/Workbox/<dir>` and `https://files.wbox.dev/<dir>`, which opens its file listing.

When the user asks for a link to send to someone else, run `dot share <path>` on a file or folder in `~/share`. The `https://share.wbox.dev` link it prints is public: anyone who has it can open the file, and later versions of it, until `dot share:remove <link>`.

When you need a file from the user, ask them to put it in `/Volumes/Workbox` and read it from `~/share`.

## Signing in to AWS

The browser sign-in `aws sso login` uses by default can't reach this machine. When an AWS command fails because the SSO session has expired or is missing, run `aws sso login --use-device-code --no-browser` in the background, give the user the URL and code it prints, and wait for it to exit.
