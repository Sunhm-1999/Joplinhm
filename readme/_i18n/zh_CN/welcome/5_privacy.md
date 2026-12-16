# Joplin 隐私政策

包括 Android、iOS、Windows、macOS 和 Linux 应用在内的 Joplin 应用程序，未经你的授权不会向任何服务发送任何数据。Joplin 保存的任何数据（如笔记或图片）都保存在你自己的设备上，你可以随时删除这些数据。

为了提供某些功能，Joplin 可能需要连接第三方服务。你可以在应用设置中禁用其中大部分功能：

| 功能  | 说明   | 默认  | 可禁用 |
| -------- | ------------- | -------- | --- |
| 自动更新 | Joplin 会定期连接 `objects.joplinusercontent.com` 检查新版本。 | 启用 | 是 |
| 地理位置 | 创建笔记时，Joplin 会将地理位置信息保存到笔记属性中。为此，它会连接 `ipwho.is` 或 `geoplugin.net` | 启用 | 是 |
| 同步 | Joplin 支持在多台设备间同步笔记。如果你选择与第三方（如 OneDrive）同步，笔记会被发送到你的 OneDrive 账户，此时适用该第三方的隐私政策。 | 禁用 | 是 |
| Wifi 连接检查 | 在移动端，Joplin 会检查 Wifi 连接情况，以便提供仅在启用 Wifi 时同步数据的选项。 | 启用 | 否 <sup>(1)</sup> |
| 拼写检查器词典 | 在 Linux 和 Windows 上，桌面应用会从 `redirector.gvt1.com` 下载拼写检查器词典。 | 启用 | 是 <sup>(2)</sup> |
| 插件仓库 | 桌面应用会从[官方 GitHub 仓库](https://github.com/joplin/plugins)下载可用插件列表。如果无法访问该仓库（例如在中国），应用会尝试从[多个镜像](https://github.com/laurent22/joplin/blob/8ac6017c02017b6efd59f5fcab7e0b07f8d44164/packages/lib/services/plugins/RepositoryApi.ts#L22)获取插件列表，此时插件页面[的工作方式会略有不同](https://github.com/laurent22/joplin/issues/5161#issuecomment-925226975)。 | 启用 | 否 |
| 语音输入 | 如果你在 Android 上使用语音输入功能，应用会从 https://github.com/joplin/voice-typing-models/ 或 https://alphacephei.com/vosk/models 下载语言文件。 | 禁用 | 是 |
| OCR | 如果桌面端启用了光学字符识别，应用会从 https://cdn.jsdelivr.net/npm/@tesseract.js-data/ 下载语言文件。 | 启用 | 是 |
| 崩溃报告 | 如果你启用了崩溃报告自动上传，应用会在发生崩溃时将报告上传到 Sentry。Sentry 初始化时还会连接 `sentry.io`。 | 禁用 | 是 |
| 手写识别 | 如果启用了“手写识别”设置，用户可以将图片发送到 Joplin Server/Cloud 进行转写。只有通过“识别手写图片”选择的图片会受到影响。 | 禁用 | 是 |
| Beta 反馈 | （**仅限网页版应用**）如果使用了反馈对话框，Joplin 会联系 `objects.joplinusercontent.com` 提交回复。 | 启用 | 是 |

<sup>(1) https://github.com/laurent22/joplin/issues/5705</sup><br/>
<sup>(2) 如果禁用了拼写检查器，[就不会下载词典](https://discourse.joplinapp.org/t/new-version-of-joplin-contacting-google-servers-on-startup/23000/40?u=laurent)。</sup>

如有任何关于 Joplin 隐私政策的问题，请[在论坛留言](https://discourse.joplinapp.org/)。
