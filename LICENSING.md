# Eleven·工作台许可范围与分发说明

Copyright © 2026 Eleven-Workbench contributors

本仓库从引入本声明的提交起，对项目权利人有权许可的原创软件采用 **GNU Affero General Public License 第 3 版或任何后续版本**。SPDX 标识为 `AGPL-3.0-or-later`。各贡献者保留各自的著作权。

## 适用范围

本声明涵盖 `eleven/` 中的桌面程序、前端、自动执行与采集代码，`src/` 中的早期原型代码，以及项目原创的构建脚本、测试、配套说明和 `.agents/skills/eleven-collect/`。第三方材料、另有许可声明的文件和下表列出的例外按各自条款处理。

Eleven Workbench is free software. You can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY, without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the [GNU Affero General Public License](LICENSE) for more details.

## 使用和再分发

- **个人使用和商用**　允许自己运行和修改、收费分发、提供部署和维护服务。仅在本机自用的改动通常无需向公众发布。
- **分发源码**　保留适用的版权、许可和免责说明，附上[许可证全文](LICENSE)。分发修改版时，明确标注修改和日期，并遵守第 4、5 条关于授权范围和交互界面的要求。
- **发布 Windows 程序**　按第 6 条提供完整对应源码。例如在下载页同时提供同一版本的源码归档，包含必要的构建和安装脚本，并将 `LICENSE`、本说明和适用的第三方声明随包提供。源码链接应指向实际发布的提交或标签。
- **部署修改版网络服务**　若修改后的版本支持用户通过网络远程交互，按第 13 条向所有这样交互的用户显著提供免费获取该运行版本完整对应源码的途径。可以在应用内提供指向匹配版本的源码下载入口。

以上为使用提示，具体条件以[许可证英文原文](LICENSE)为准。

## 第三方与独立材料

| 材料 | 授权边界 |
| --- | --- |
| Microsoft WebView2 | `Eleven·工作台/` 中的三个 Microsoft DLL 保留其[组件许可](Eleven·工作台/WebView2-LICENSE.txt)和[第三方声明](Eleven·工作台/WebView2-NOTICE.txt)。再分发时保留两份文件。系统 WebView2 Runtime 依其自身条款使用。 |
| 历史背景与预览 | `eleven/tide.webp`、`src/tide.webp` 来自「序间」工作台。其来源清单将该素材列为权属待核验。项目的 AGPL 授权不涵盖该素材及其在 `docs/glass.png`、生成的 HTML 和可执行文件中的嵌入副本。再分发前请先确认授权，或替换背景并重新构建、更新预览。 |
| 外部工具与服务 | Codex、ego-browser、外部平台、构建工具及其各自的服务条款独立适用。本项目的许可证不授予这些产品、平台内容或账户的使用权。 |
| 个人数据和作品 | 用户的收藏、账号数据、脚本、原片和其他作品不会因使用工作台而自动采用本项目许可证。 |

本声明不追溯更改旧标签或历史下载包中的许可文件。
