<img src="src/ordarc.svg" width="56" height="56" alt="" />

# [Ordarc · 命盘与研习工作台](https://chumanic.com/)

排八字、紫微斗数、西洋占星或印度占星命盘，记录问题和解读，整理研习报告。

**[打开 chumanic.com](https://chumanic.com/)**　浏览器直接使用，免登录。点「先看示例」查看样例，或点「新建命盘」开始排盘。

[查看公历和农历对照](https://chumaniac.github.io/ordarc-experience-shell/)可在本机换算 1901 至 2100 年的日期。打开即可查看当月，用方向键逐日或逐周移动，点「今天」返回。两个示例取自[香港天文台年历](https://www.hko.gov.hk/sc/gts/time/conversion.htm)，其他日期由浏览器按香港时区换算，结果仅供参考。正式排盘时请使用出生地的当地时间。

记录默认保存在本机。换设备或清除网站数据前，请先在[备份与恢复](https://chumanic.com/library#backup-tools)中导出整库资料。只迁移一份命盘时，可在命盘页单独导出。

[下载入口页](https://github.com/Chumaniac/ordarc-experience-shell/releases/latest/download/Ordarc-web-guide.zip) · 在 Windows、Mac 或 Linux 上解压后打开 index.html。展开整月即可逐日查看农历，月末翻页自动落在有效日期。排盘和查看报告需要联网。

[桌面下载](https://github.com/Chumaniac/ordarc-experience-shell/releases/latest)提供本机日历与备份指南。Mac 版以独立窗口打开，Windows 与 Linux 版使用本机浏览器。仅联网打开正式站时才能排盘。

旧版个人笔记请用原来的浏览器打开 [拾页 Shiye Notes](https://chumaniac.github.io/shiye-notes/)。

## 开源界面组件

本仓库提供页头、导航、标签页、卡片和页脚。开发者可用附带的文字记录示例预览交互。

[![Ordarc 官网与拾页笔记入口](docs/preview/online.png)](https://chumanic.com/)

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
