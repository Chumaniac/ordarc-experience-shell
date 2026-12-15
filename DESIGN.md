---
name: Ordarc
colors:
  canvas: "#f7f6f2"
  surface: "#202a2c"
  ink: "#272625"
  accent: "#805a26"
spacing:
  control: 8px
  group: 16px
  section: 24px
---

# Ordarc

公开入口页按书籍扉页安排。优先提供正式工作台入口，保留旧笔记的去向。

## 色彩与层次

浅色依次为底色、内容面、正文和主操作。深色对应 `#1d1c1a`、`#202a2c`、`#f5f2eb`、`#eac384`。原生焦点、错误和警告保留独立语义。

## 布局与组件

- 标题使用系统衬线字体，正文与按钮使用系统无衬线字体。正文一行约 26 个汉字。
- 罗盘为静态装饰，保留黄铜刻度和深色底，读屏时跳过。不要给装饰图加上计算数据。
- 窄屏按照功能、主入口、插图、个人笔记排列。两个产品的链接分开。

## 回归检查

验证工作台跳转到 https://chumanic.com/，个人笔记到拾页。320px 宽度可读、焦点可见。

## 设计参考

[Stringers · stripe-press](https://github.com/komako-workshop/stringers/tree/main/design-md/stripe-press) · [Stringers · craft](https://github.com/komako-workshop/stringers/tree/main/design-md/craft) · [DESIGN.md](https://github.com/google-labs-code/design.md)
