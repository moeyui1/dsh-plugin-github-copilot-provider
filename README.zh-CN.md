# DeepSeek Harness 的 GitHub Copilot 插件

[English](./README.md) · 简体中文

在 DeepSeek Harness 里登录 GitHub Copilot，直接选择自己账号可用的模型。

## 在 dsh 中安装和更新

在 **插件 → 实验性插件** 启用 **自定义插件索引**，打开发现页，添加下面的索引地址。

```text
https://raw.githubusercontent.com/moeyui1/dsh-plugin-github-copilot-provider/main/market-index.json
```

在 **GitHub Copilot** 卡片上点 **安装** 并确认。以后有新版时，刷新索引，在同一张卡片上点 **更新**，确认目标版本即可。dsh `0.2.2-rc.5` 支持这个更新入口。

如果旧安装只显示 **有新版本**，请检查安装来源。通过本地链接或旧版 `#semver:*` 命令安装的用户，可以从 web profile 移除插件，再从 **发现** 页安装一次。

## 登录

1. 打开 **设置 → 模型**，找到 **github-copilot**。如果还没有这张卡片，点 **添加模型提供商**，选择并保存 GitHub Copilot。
2. 打开 **编辑**，点 **登录 GitHub**。普通 github.com 账号可将企业域名留空。打开卡片给出的 GitHub 链接，输入设备验证码并确认授权。
3. 等同步图标消失，就可以在会话中选择 Copilot 模型。绿点表示本地已保存登录状态。

登录后，若 GitHub 为你的 github.com 账号提供个人额度，卡片会显示本周期 AI Credits 的剩余百分比。每次打开卡片或展开 **编辑** 时都会自动刷新额度。

插件在启动或登录变更时更新模型列表。要查看账号新开放的模型，点 GitHub Copilot 卡片上的 **获取可用模型** 即可，无需重新登录。同步失败时使用默认目录；如果有账号缓存，会按缓存过滤。需要切换账号或退出本地登录时，打开卡片上的 **编辑**。

## 卸载

```sh
dsh plugin --profile web remove dsh-plugin-github-copilot-provider
```

重启 `dsh web`。如果也想清除本地登录凭证，请在卸载前先从 provider 卡片退出登录。

[MIT 许可证](./LICENSE)
