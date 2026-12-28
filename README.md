# 星璃写真（Starli Portrait）

DeepSeek Harness 的星璃写真组合包：左侧导航表单插件 + 两个本地 skill。

## 组成

- `starli-panel/`：DSH bundle 插件，提供左侧「星璃写真」面板与 `/starli` 命令。
- `skills/starli/`：主题/情绪/景别选择、完整提示词组装、确认后生成。
- `skills/codex-imagegen/`：调用本机 Codex CLI (`codex exec`) 并复制生成的 PNG。

## 依赖

- DeepSeek Harness `^0.4.0-rc.1`（面板使用 DSH Client Slot / Remote API）
- 本机已安装 [Codex CLI](https://developers.openai.com/codex/) 并已登录：`codex login`，账号需具备图像生成额度

## 安装

1. 把 `skills/starli` 和 `skills/codex-imagegen` 一起复制到同一个 skills 目录，例如：

   ```bash
   mkdir -p ~/.dsh/skills
   cp -R skills/starli skills/codex-imagegen ~/.dsh/skills/
   ```

   也可以放到当前工作区的 `.dsh/skills/`，但两个 skill 必须在同一目录下。

2. 在 DSH 中打开「插件」→「添加插件」，选择本仓库的 `starli-panel/` 目录并启用。

3. 在左侧导航点击「星璃写真」，选择场景、情绪与景别后发送；`starli` skill 会先展示完整提示词，**确认后**才会调用本地 Codex CLI 生成。

## 目录说明与许可

代码与文档采用 MIT 许可（见 `LICENSE`）。`skills/starli/assets/reference-01.jpg` 与 `reference-02.jpg` 是特定角色的原始参考图，**不在 MIT 授权范围内**；如需再分发、公开或商用，请自行确认是否拥有相应权利，或删除这两张图并改用你自己的参考图（同时更新 `skills/starli/references/identity-style.md` 中的人物与画风描述）。

生成过程依赖用户自己的 Codex 账号；`codex-imagegen.sh` 只通过软链接读取 `~/.codex/auth.json`，不会复制或提交任何凭证。
