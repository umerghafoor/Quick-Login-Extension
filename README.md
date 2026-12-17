<img src="icons/logo.svg" width="96" alt="Dashboard Password Remember logo">

# Dashboard Password Remember

A small Chrome extension that saves logins and adds one-click **Quick sign in** buttons to login pages. It is always on for `localhost`, and you can turn it on for other sites one at a time.

![Login page with Quick sign in buttons below the form](docs/screenshots/login-page.png)

> [!WARNING]
> **Passwords are stored unencrypted on your computer.** Use this extension for development and test accounts only, not for personal, banking, or production passwords. See the [disclaimer](#disclaimer).

## Setup

You need Google Chrome on a computer. There is nothing to build and no packages to install.

### 1. Download the code

With Git:

```bash
git clone https://github.com/umerghafoor/pass-remmber.git
```

Without Git: on the [GitHub page](https://github.com/umerghafoor/pass-remmber), click **Code > Download ZIP**, then unzip the file.

Put the folder somewhere permanent. Chrome runs the extension from it, so moving or deleting it breaks the extension.

### 2. Load it into Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the folder that contains `manifest.json`.

**Dashboard Password Remember** should now be listed and switched on:

![Chrome extensions page with Developer mode on and the extension loaded](docs/screenshots/extensions-page.png)

### 3. Pin it to the toolbar (optional)

Click the puzzle icon in Chrome's toolbar, then the pin next to **Dashboard Password Remember**.

### 4. Reload your login page

Reload any login page that was already open. You can now [save your first login](#how-to-use-it).

### Update to a new version

1. Run `git pull` in the folder, or download the ZIP again and replace the files in the same folder.
2. On `chrome://extensions`, click the reload icon on the extension's card.
3. Reload your login page.

Don't remove the extension to update it: that deletes your saved logins.

### Uninstall

On `chrome://extensions`, click **Remove** on the extension's card. This also deletes your saved logins.

## How to use it

### 1. Open the menu on your login page

Go to your login page, for example `http://localhost:3000`, and click the extension's icon. The label at the top right shows which site you are managing.

<img src="docs/screenshots/popup-empty.png" width="312" alt="Extension menu with no saved logins">

### 2. Save a login

Enter the username and password, then click **Save**.

<img src="docs/screenshots/popup-add.png" width="312" alt="Extension menu with a username and password filled in">

Repeat for each account you want. They appear in the list at the top of the menu.

<img src="docs/screenshots/popup-saved.png" width="312" alt="Extension menu listing two saved logins">

### 3. Sign in with one click

Your saved usernames now appear under the login form. Click one, and the extension fills in the form and submits it.

![Quick sign in buttons for two accounts](docs/screenshots/login-page.png)

![Demo page after signing in as admin](docs/screenshots/signed-in.png)

### Update or delete a login

- **Change a password:** save the same username again with the new password.
- **Delete a login:** click **Delete** next to it. This happens immediately, with no confirmation.

## Use it on other sites

1. Open the site's login page and click the extension's icon.
2. Click **Turn on for this site**, then allow access when Chrome asks.

   <img src="docs/screenshots/popup-site-off.png" width="312" alt="Menu showing that Quick sign in is off for this site">

3. Save your logins as above. If you don't see the new status, open the menu again.

   <img src="docs/screenshots/popup-site-on.png" width="312" alt="Menu showing that Quick sign in is on for this site">

To stop, click **Turn off**. Saved logins for that site are kept until you delete them.

## Troubleshooting

| Problem | What to try |
| --- | --- |
| No buttons on the login page | Check that a login is saved for this site and that Quick sign in is on, then reload the page. |
| "Open a website to manage its logins" | The menu only works on `http://` and `https://` pages. |
| Logins missing on `127.0.0.1` or a subdomain | Logins are saved per hostname, so `localhost`, `127.0.0.1`, and `app.example.com` are separate sites. |
| Same logins on different ports | This is expected: ports are ignored, so `localhost:3000` and `localhost:8080` share logins. |
| The username and password are on separate steps | Not supported. The page needs a password field for the buttons to appear. |

## Disclaimer

- **This is not a secure password manager.** Logins are kept in Chrome's local extension storage as plain text. Anyone who can use your browser profile or read its files may be able to see them.
- **Use it only for development and test accounts** that you own or are authorized to use. For anything important, use a dedicated password manager.
- **Anyone using your browser can sign in** with a saved login. There is no master password or lock.
- The extension's code does not send your logins to any server of its own. Clicking a username submits them to the page you are on, so only turn it on for sites you trust.
- Removing the extension deletes its saved logins, and there is no backup.
- This software is provided "as is", without warranty of any kind. You use it at your own risk, and the authors are not liable for lost data, exposed credentials, or other damages.

The screenshots show a demo page with made-up accounts.
