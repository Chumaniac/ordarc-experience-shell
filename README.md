<img src="src/ordarc.svg" width="56" height="56" alt="" />

# Ordarc

[![Build](https://github.com/Chumaniac/ordarc-experience-shell/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Chumaniac/ordarc-experience-shell/actions/workflows/check.yml) [![License](https://img.shields.io/badge/license-MIT-555)](LICENSE)

一个写阅读和研习记录的页面，外加一组可以在 React 项目里复用的页面组件（页头、导航、标签页、卡片和页脚）。记录保存在本机，可以搜索、回看旧版本、导出备份。

**[在浏览器里试用 →](https://chumaniac.github.io/ordarc-experience-shell/)** · [Ordarc 正式工作台](https://chumanic.com/)

试用页只整理文字。命盘和问事功能在正式工作台。页面跟随系统的浅色或深色外观，也可以用右上角的按钮切换；Ctrl/⌘ + S 保存。

[![Ordarc 的记录编辑、记录列表与摘要界面](docs/preview/online.png)](https://chumaniac.github.io/ordarc-experience-shell/)

## 可以做什么

- 新建带标题、栏目和正文的记录，保存后在列表里按标题、栏目或正文查找。按 **Ctrl/⌘ + K** 搜索，回车打开首条并选中正文里的匹配文字，Esc 清空搜索。
- 误删记录后，可以在刷新或再次删除前撤销最近一次删除。会恢复已保存的版本，保留当前新稿。
- 正文里以「材料：」「观察：」「下一步：」开头的内容会自动归入摘要。
- 修改正文后再保存，被替换的正文会保留下来（最近 10 次），可以对比，也可以载入为草稿。
- 在正文上方点「材料」「观察」或「下一步」分条写笔记，提纲会跟着更新。选择「下载这篇记录」保留可重新打开的文件，或用「下载文字版」分享。换设备时，用「备份全部记录」带走已保存记录和历史版本。
- 在自己的 React 项目里使用页头、导航、标签页、卡片和页脚组件。

## 在本机运行

需要 Node 20.19 及以上或 22.12 及以上。

```sh
git clone https://github.com/Chumaniac/ordarc-experience-shell.git
cd ordarc-experience-shell
npm ci
npm run dev
```

打开 `http://127.0.0.1:18872`。不需要账号或环境变量。

## 在 React 项目里使用组件

组件包没有发布到 npm，从本仓库打包后安装：

```sh
# 在本仓库目录
npm pack
# 在你的项目目录
npm install /path/to/ordarc-experience-shell-0.1.0.tgz
```

```tsx
import { ProductHeader, ProductNavigation } from '@ordarc/experience-shell';
import '@ordarc/experience-shell/styles.css'; // 可选

<ProductHeader>
  <a href="/">我的产品</a>
  <ProductNavigation navigationLabel="主要导航" toggleLabel="菜单">
    <a href="/services">服务</a>
    <a href="/help">帮助</a>
  </ProductNavigation>
</ProductHeader>
```

组件包提供的是 TSX 源码，你的项目需要 React 18 和能处理 TSX 的打包工具（例如 Vite）。每个组件的参数和键盘行为见[组件说明](docs/components.md)，完整的示例见 [examples/consumer.tsx](examples/consumer.tsx)。

## 系统要求

| 用法 | 要求 |
|---|---|
| 浏览器试用 | 当前版本的 Chrome、Edge、Safari 或 Firefox |
| 本机运行 | Node 20.19 及以上或 22.12 及以上，npm |
| 使用组件 | React 18.3，能处理 TSX 的打包工具 |
| Mac 窗口程序（可选） | 从源码构建，见 [desktop/README.md](desktop/README.md) |

## 数据保存在哪里

记录和外观设置保存在当前浏览器里，不上传。最多保存 50 条记录，合计最多 500 万个字符，单条正文最多 20,000 字。单条导入文件上限为 2 MiB。

在多个窗口编辑时，如果其他窗口已更改记录，当前窗口会阻止覆盖。请先导出草稿，刷新后再核对。

清除浏览器数据前，先备份记录。未保存的草稿可单独导出 JSON。

## 恢复记录

用「导入记录」打开本页导出的 JSON。单条记录作为草稿打开。恢复整份备份前可预览新增的记录，已有记录会保留。

命盘和问事备份请在[正式工作台](https://chumanic.com/)恢复。

## 文档

- [组件说明](docs/components.md)
- [Mac 窗口程序](desktop/README.md)

## 参与

提交改动前请看[贡献说明](CONTRIBUTING.md)。

代码以 [MIT](LICENSE) 许可发布。MIT 许可只覆盖本仓库的代码，不包括 Ordarc 正式产品、它的计算引擎、上游资料和商标。依赖项各自的许可声明继续有效。
