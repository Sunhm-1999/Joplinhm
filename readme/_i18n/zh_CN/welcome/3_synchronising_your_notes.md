# 同步笔记

Joplin 允许你使用各种文件托管服务同步数据。支持以下云服务：

## 设置 Joplin 云同步

[Joplin 云](https://joplinapp.org/plans/) 是专为 Joplin 设计的网络服务。除了同步数据，它还允许你将笔记发布到互联网，或与朋友、家人或同事共享笔记本。与其他服务相比，Joplin 云还提供了一些性能改进，使同步速度更快。

要使用它，请进入配置界面，然后打开“同步”部分。在同步目标列表中选择“Joplin 云”。输入你的电子邮件和密码，即可开始使用 Joplin 云。

## 设置 Dropbox 同步

在配置界面中选择“Dropbox”作为同步目标。然后，要开始同步过程，请点击边栏中的“同步”按钮并按照说明操作。

## 设置 Nextcloud 同步

Nextcloud 是一种自托管的私有云解决方案。要设置它，请进入配置界面并选择 Nextcloud 作为同步目标。然后输入 WebDAV URL（要获取该 URL，请打开你的 Nextcloud 页面，点击左下角的“设置”，然后复制 URL）。请注意它必须是**完整 URL**；例如，如果你希望笔记放在 `/Joplin` 下，URL 应类似 `https://example.com/remote.php/webdav/Joplin`（注意其中的“/Joplin”部分）。同时**请确保在 Nextcloud 中创建“/Joplin”目录**。最后设置用户名和密码。如果无法正常工作，请[查看这条说明](https://github.com/laurent22/joplin/issues/61#issuecomment-373282608)了解更多细节。

## 设置 OneDrive 或 WebDAV 同步

OneDrive 和 WebDAV 也支持作为同步服务。更多信息请参阅[同步文档](https://joplinapp.org/help/apps/sync/)。

## 使用端到端加密

Joplin 在所有应用上都支持端到端加密（E2EE）。E2EE 是一种只有数据所有者才能读取数据的机制。它可以防止潜在的窃听者——包括电信运营商、互联网服务提供商，甚至 Joplin 的开发者——访问数据。请参阅[端到端加密教程](https://joplinapp.org/help/apps/sync/e2ee)，了解有关此功能以及如何启用它的更多信息。
