# 提示

前几篇笔记应该已经让你大致了解了 Joplin 的主要功能，但它还能做更多事情。下面介绍其中一些功能，以及如何获取更多帮助：

## 网页剪藏器

![](./WebClipper.png)

网页剪藏器是一个浏览器扩展，让你可以从浏览器保存网页和截图。要开始使用它，请打开 Joplin 桌面应用，进入网页剪藏器选项，然后按照说明操作。

官方网站上的更多信息：https://joplinapp.org/help/apps/clipper

## 插件

Joplin 支持许多插件，让你可以为应用添加新功能，例如标签页、笔记的目录、管理收藏笔记的方式，以及许多其他功能。要添加插件，请进入配置界面的“插件”部分。在那里你可以搜索并安装插件，也可以搜索或更新插件。

## 附件

任何类型的文件都可以附加到笔记中。在 Markdown 中，指向这些文件的链接以 ID 表示。在笔记查看器中，如果这些文件是图片，就会显示出来；如果是其他文件（PDF、文本文件等），则显示为链接。点击链接会在默认应用程序中打开该文件。

可以通过点击“附加文件”来附加图片，也可以直接在编辑器中粘贴图片（使用 `Ctrl+V` 或 `Cmd+V`），或者通过拖放图片来附加。

有关附件的更多信息：https://joplinapp.org/help/apps/attachments

## 搜索

Joplin 支持高级搜索查询，完整文档位于官方网站：https://joplinapp.org/help/apps/search

## 提醒

可以为任何待办事项设置提醒。到指定时间时，它会通过显示通知来触发。要使用此功能，请参阅文档：https://joplinapp.org/help/apps/notifications

## Markdown 高级技巧

Joplin 使用并渲染 [GitHub 风格的 Markdown](https://joplinapp.org/help/apps/markdown)，并有一些差异和扩展。

例如，支持表格：

| 表格 | 很不错 | 酷 |
| ------------- |:-------------:| -----:|
| 第 3 列 | 右对齐 | $1600 |
| 第 2 列 | 居中 | $12 |
| 斑马纹 | 很整洁 | $1 |

你也可以创建复选框列表。可以直接在查看器中勾选这些复选框，也可以在方括号内添加“x”来勾选：

- [ ] 牛奶
- [ ] 鸡蛋
- [x] 啤酒

可以使用 [KaTeX 语法](https://khan.github.io/KaTeX/)添加数学表达式：

$$
f(x) = \int_{-\infty}^\infty
    \hat f(\xi)\,e^{2 \pi i \xi x}
    \,d\xi
$$

还可以使用其他各种技巧，例如使用 HTML 或自定义 CSS。更多信息请参阅 Markdown 文档：https://joplinapp.org/help/apps/markdown

## 社区与更多帮助

- 关于 Joplin 的一般讨论、用户支持、软件开发问题以及新功能讨论，请前往 [Joplin 论坛](https://discourse.joplinapp.org/)。你可以使用 GitHub 账户登录。
- 最新消息发布在 [Patreon 页面](https://www.patreon.com/joplin)上。
- 如需报告错误或提交功能请求，请前往 [GitHub Issue Tracker](https://github.com/laurent22/joplin/issues)。

## 捐赠

向 Joplin 捐赠可以支持项目的发展。开发高质量的应用程序主要需要时间，但也有一些费用，例如用于签名应用程序的数字证书、应用商店费用、托管费用等。最重要的是，你的捐赠将使项目能够保持当前的开发水平。

请参阅[捐赠页面](https://joplinapp.org/donate/)，了解如何支持 Joplin 的开发。
