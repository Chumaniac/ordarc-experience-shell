<img src="src/ordarc.svg" width="56" height="56" alt="" />

# Ordarc · 日历与排盘

查一天对应的农历，算两个日期相隔几天，或把选好的日期存进手机和电脑的日历。

**[打开日历](https://chumaniac.github.io/Chumaniac/ordarc-experience-shell/)** · [下载桌面版](https://github.com/Chumaniac/ordarc-experience-shell/releases/latest) · [去 chumanic.com 排盘](https://chumanic.com/)

## 试一次日期推算

选中一个日期，点「设为起点」，再点另一天。页面会显示相隔天数和含首尾的总天数。点「下一段」可以接着看同样长的一段，例如选中周一到周日后直接查看下周。想知道 30 天后是哪天，也可以直接输入天数，选择「往后」并查看日期。

点「导出日历文件」可保存单日或整个区间。导出的 `.ics` 文件包含首尾两天，适合用作全天日程。日期换算支持 1901 至 2100 年，按香港时区计算。两个示例取自[香港天文台年历](https://www.hko.gov.hk/sc/gts/time/conversion.htm)。

## 选适合你的入口

- **离线查日期**　[下载通用包](https://github.com/Chumaniac/ordarc-experience-shell/releases/latest/download/Ordarc-web-guide.zip)，解压后打开 `index.html`。Mac 桌面版有独立窗口，Windows 和 Linux 版会打开本机浏览器。
- **建立命盘**　联网打开[正式工作台](https://chumanic.com/)，按出生地的当地时间填写资料。换电脑前，在[备份与恢复](https://chumanic.com/library#backup-tools)导出记录。
- **找以前的个人笔记**　用写笔记时的浏览器打开[拾页](https://chumaniac.github.io/shiye-notes/)。笔记和命盘使用不同的备份格式。

## 给开发者

要改日历，请从 [guide/calendar.js](guide/calendar.js) 和 [guide/index.html](guide/index.html) 入手。要复用页头、导航和标签页，请看 [React 组件](src/index.tsx) 和仓库自带的文字记录示例。正式站的排盘引擎、账户和分析服务由正式站单独提供。

## 在本机运行组件示例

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

## 本机组件示例的数据

记录和外观设置保存在当前浏览器里，不上传。最多保存 50 条记录，合计最多 500 万个字符，单条正文最多 20,000 字。单条导入文件上限为 2 MiB。

在多个窗口编辑时，如果其他窗口已更改记录，当前窗口会阻止覆盖。请先导出草稿，刷新后再核对。

清除浏览器数据前，先备份记录。未保存的草稿可单独导出 JSON。

## 恢复本机示例记录

用「打开记录文件」打开本页导出的 JSON。单条记录作为草稿打开。恢复整份备份前可预览新增的记录，已有记录会保留。

命盘和问事备份请在[正式工作台](https://chumanic.com/)恢复。

## 文档

- [组件说明](docs/components.md)
- [Mac 窗口程序](desktop/README.md)

## 参与

提交改动前请看[贡献说明](CONTRIBUTING.md)。

代码以 [MIT](LICENSE) 许可发布。MIT 许可只覆盖本仓库的代码，不包括 Ordarc 正式产品、它的计算引擎、上游资料和商标。依赖项各自的许可声明继续有效。

[参与贡献](CONTRIBUTING.md) · [社区准则](CODE_OF_CONDUCT.md) · [安全说明](SECURITY.md) · [私下报告安全问题](https://github.com/Chumaniac/ordarc-experience-shell/security/advisories/new)
