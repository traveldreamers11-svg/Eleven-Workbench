# Eleven·工作台

[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-216178)](LICENSE) · [授权范围与第三方声明](LICENSING.md)

面向个人创作者的 Windows 单机自媒体运营工具。用同一份工作计划跟踪选题、制作、发布和复盘，日常工作可以离线完成。

[下载 Windows x64 版](https://github.com/traveldreamers11-svg/Eleven-Workbench/releases/latest/download/Eleven-Workbench-Windows-x64.zip) · [版本记录](https://github.com/traveldreamers11-svg/Eleven-Workbench/releases) · [使用说明](Eleven·工作台/使用说明.txt) · [液态玻璃预览](docs/glass.png)

![Eleven·工作台柔感硅胶主题，演示空间的今日进度和任务列表](docs/soft.png)

## 快速开始

1. 下载并完整解压 ZIP，保留同目录的三个 DLL，双击 `Eleven·工作台.exe`。运行环境为 Windows x64、.NET Framework 4.8 和 Microsoft Edge WebView2 Runtime。
2. 先在演示空间试用。切换到「我的空间」，添加运营账号，设定本周原创和发布目标。
3. 在「灵感选题」中新建选题并转为作品，用工作流模板拆分任务。通过自检后按账号排期，在平台实际发布后回到工作台确认。
4. 在「数据复盘」中记录发布后第 1、3、7 天的累计指标。复盘结论可以转为下一条选题。

## 工作台功能

| 模块 | 能做什么 |
| --- | --- |
| 今日总览 | 查看当日进度、剩余工时、后续任务和近期发布，按日期切换 |
| 工作计划与任务 | 设定目标与工时预算、拆解任务、设置依赖、计时、跟踪受阻原因和导出周报 |
| 内容工作流 | 管理脚本版本、制作看板、自检返工和多账号发布日历 |
| 自动执行 | 按次、按小时、每天或每周采集，记录执行结果，按来源链接去重 |
| 运营管理 | 管理素材路径、账号、互动跟进、商单及收款 |
| 数据与设置 | 导入导出 JSON、导出统计表、恢复历史版本、切换柔感硅胶或液态玻璃主题 |

## 可选的联网功能

- 在「我的空间 → 自动执行」创建采集计划。需要保持电脑处于运行状态，工作台可驻留系统托盘。彻底退出后停止执行，下次启动时每个过期计划最多补跑一次。
- 同步抖音和小红书默认收藏列表需要本机安装 ego-browser，并登录本人的平台账号。每次读取当前列表已加载的前 1 至 20 条，遇到登录或验证时暂停。页面布局变化可能影响采集。
- 收藏同步默认只在本地处理。选择标题分析后，新增标题会连同分析要求交给本机已登录的 Codex 桌面版，结果保存在执行记录里。公开选题调研会启用网页搜索。这两项功能使用当前 Codex 账号额度。
- 工作台不会代发内容、操作账号互动或下载收藏原片。需要手动交接时可使用 [eleven-collect](.agents/skills/eleven-collect/SKILL.md)。

## 数据与迁移

业务数据位于 `%LOCALAPPDATA%\ElevenDesk\Eleven.sqlite3`。演示和个人空间分开保存。数据库与导出文件未加密，请妥善保管。换机前在「数据与设置」导出 JSON，另行备份原始媒体文件。自动执行计划和执行记录保留在本机，不随空间 JSON 迁移。

## 从源码构建

在 Windows x64 上安装 Python、Pillow、Node.js 和 .NET Framework 4.8，使用 PowerShell 在仓库根目录运行。已测试 Python 3.13、Pillow 11.3、Node.js 22。

```powershell
python -m pip install Pillow
python eleven/build.py
```

构建脚本使用系统自带的 64 位 C# 编译器，把界面、采集脚本和结果格式嵌入 `Eleven·工作台/Eleven·工作台-1.3.exe`。运行时需保留同目录的 WebView2 组件。源码附带 Microsoft WebView2 1.0.4370.26 的三个依赖文件，详见 [组件许可](Eleven·工作台/WebView2-LICENSE.txt) 和 [第三方声明](Eleven·工作台/WebView2-NOTICE.txt)。

### 本地验证

使用 PowerShell 7 运行以下命令，验证程序使用独立的临时数据库。每轮测试请使用新的编号。

```powershell
python eleven/build.py --test
$id = [guid]::NewGuid().ToString("N")
.\eleven\verify.ps1 -Id $id -Case qa
.\eleven\verify.ps1 -Id $id -Case restart
.\eleven\verify.ps1 -Id "$id-home" -Case check-home
```

当前桌面程序源码位于 [eleven](eleven/)。[src](src/) 保留早期单文件原型，配套的[功能需求](功能需求.md)与[案例调研](案例调研.md)记录了最初的方案及取舍。当前版本功能以桌面程序和使用说明为准。

## 开源许可

本项目的原创软件采用 [GNU AGPL 第 3 版或任何后续版本](LICENSE)（`AGPL-3.0-or-later`），允许个人使用、修改和商用。分发程序时请遵守相应的源码提供义务。若修改后通过网络向用户提供交互服务，须按第 13 条向这些用户显著提供免费获取该版本对应源码的途径。

WebView2 组件、外部工具和历史背景素材有独立的授权边界。重新打包前请阅读[许可范围与分发说明](LICENSING.md)。
