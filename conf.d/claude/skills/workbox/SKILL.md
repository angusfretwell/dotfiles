---
name: workbox
description: Serve pages, exchange files, create public share links, and sign in to AWS on the workbox. Use before starting anything the user might open in a browser, saving a file for the user, asking the user for a file, making a link to send to someone else, or signing in to AWS.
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

When you need a file from the user, ask them to put it in `/Volumes/Workbox` and read it from `~/share`.

## Sharing with other people

Every other link in this skill opens only on the user's own devices. When the user asks for a link that someone else can open, put the file or folder in `~/share` and create a public link:

```bash
mise run -q dot:share ~/share/<path>
```

Give the user the `https://share.wbox.dev/…` link it prints. The user's own shell has the same command as `dot share`.

- A link is public and never expires, so create one only when the user asks for it. Share the single file they mean; a folder link exposes everything in the folder, including files added later.
- A link serves the live file. To change what it shows, edit the file in place; moving, renaming, or deleting the file breaks the link.
- An HTML file opens at the bare link. Embed its CSS, scripts, and images, because a file link serves nothing beside the file. For a page with separate assets, name the page `index.html` and share its folder.
- `mise run -q dot:share:list` shows every link and the file behind it. Reuse an existing link for a file that has one.
- `mise run -q dot:share:remove <link>` revokes a link.

## Signing in to AWS

The browser sign-in `aws sso login` uses by default can't reach this machine. When an AWS command fails because the SSO session has expired or is missing, run `aws sso login --use-device-code --no-browser` in the background, give the user the URL and code it prints, and wait for it to exit.
