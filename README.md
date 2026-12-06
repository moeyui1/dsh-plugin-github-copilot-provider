# GitHub Copilot for DeepSeek Harness

English · [简体中文](./README.zh-CN.md)

Sign in to GitHub Copilot from DeepSeek Harness and choose a model available to your account.

## Install and update in dsh

In **Plugins → Experimental plugins**, enable **Custom plugin indexes**. Open **Discover** and add this index URL.

```text
https://raw.githubusercontent.com/moeyui1/dsh-plugin-github-copilot-provider/main/market-index.json
```

On the **GitHub Copilot** card, click **Install** and confirm. To update later, refresh the index, click **Update** on the card, and confirm the target version. This update flow is available in dsh `0.2.2-rc.5`.

If an older installation shows **Update available** without an **Update** button, check how it was installed. For a local link or the old `#semver:*` install, remove the plugin from the web profile and install it once from **Discover**.

## Sign in

1. Open **Settings → Models** and select **github-copilot**. If it is missing, add and save it under **Add model provider**.
2. Open **Edit** and click **Sign in to GitHub**. For a personal github.com account, leave the enterprise domain blank. Open the GitHub link, enter the device code, and approve the request.
3. When the spinner disappears, choose a Copilot model in your conversation. A green dot indicates that your sign-in is saved.

The signed-in card shows the percentage of AI credits remaining when GitHub provides a personal allowance for your github.com account. The balance refreshes each time you open the card or open **Edit**.

The model list updates when the plugin starts or your sign-in changes. To check for newly available models without signing in again, click **Fetch available models** on the GitHub Copilot card. If the account list is unavailable, the plugin falls back to the default catalog, filtered by cached account access when available. Open **Edit** on the provider card to switch accounts or sign out locally.

## Uninstall

```sh
dsh plugin --profile web remove dsh-plugin-github-copilot-provider
```

Restart `dsh web`. To remove your saved sign-in too, sign out from the provider card before uninstalling.

[MIT License](./LICENSE)
