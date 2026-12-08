# 贡献

## 开始之前

需要 Node 20.19 及以上或 22.12 及以上。

```sh
npm ci
npm run typecheck
npm run build
npm run test:summary
npm run test:consumer
```

## 提交

- 一个改动只解决一个问题，说明改了什么、怎么验证的。
- 提交信息用 `类型(范围): 说明` 的格式，例如 `fix(tabs): keep focus when a tab is removed`。常用类型：`feat`、`fix`、`docs`、`test`、`refactor`、`chore`。
- 不要改动组件已有参数的默认值；新增参数要给默认值。

## 更新来源清单

CI 会核对 `SHOWCASE-MANIFEST.json` 里记录的文件摘要。改动并提交源码之后，再运行：

```sh
npm run source:write
```

然后把更新后的 `SHOWCASE-MANIFEST.json` 单独提交。可以用 `npm run source:verify` 在本地核对。

在 Windows 上请让 Git 保持 LF 换行（`git config core.autocrlf false`），否则摘要会和 CI 不一致。
