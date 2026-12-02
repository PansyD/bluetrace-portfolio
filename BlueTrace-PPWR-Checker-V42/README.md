# BlueTrace PPWR Checker · V42 独立源代码工程

本工程来自蓝迹已发布的 V42，对应 Git 提交 `9043f701aab48e5048a95e1d340dfbb043936378`。首页、识别器及结果页、法规时间线和联系页均可独立运行。结果页与问卷共用 `/checker/`。

**开始使用**　解压 ZIP，在能看到 `package.json` 的目录打开终端。安装 Node.js 后运行以下命令，再用浏览器打开 `http://127.0.0.1:4173/`。

```bash
npm ci --no-audit --no-fund
npm start
```

`npm start` 会先构建再启动本机服务。维护页面时可用 `npm run dev` 直接预览 `site/`；修改已有文件后刷新浏览器，新增文件后重启本机服务。端口被占用时使用 `npm start -- --port 4174`。双击 HTML 文件会受浏览器本地模块加载限制，请使用上述网址。

## 工程目录

| 路径 | 内容与用途 |
| --- | --- |
| `site/index.html` | 首页入口，含五个主题、角色卡片和 FAQ |
| `site/checker/index.html` | 问卷和结果入口，支持返回改答、续答、中英文切换、行动计划和 PDF |
| `site/timeline/index.html`、`site/contact/index.html` | 独立时间线与联系页面 |
| `site/assets/` | V42 全部网页模块、样式、图片和图标。浏览器原生加载 ES Modules |
| `site/assets/pdf/` | 随站提供的 PDF 程序、中文字体模板、字宽数据和第三方许可 |
| `tests/` | V42 原有的 13 个测试文件，共 102 项测试 |
| `scripts/` | 静态构建、本地 HTTP 服务、线上版本比对、HTTP 检查，以及可选的 PDF 字体维护脚本 |
| `tools/font/` | 可选字体维护所用的 Noto 原始字体、许可、Python 依赖锁。这个目录仅用于开发 |
| `schema/beta_applications.sql` | 内测申请表设计草案，保留供后续开发。当前前端没有入库操作 |
| `verification/` | 发布版本的逐文件 SHA-256 清单和源仓库文件清单 |
| `docs/VERIFICATION.md` | 版本来源、独立运行检查、测试结果和仍需云端验证的项目 |
| `package.json`、`package-lock.json`、`.nvmrc` | 命令、npm 依赖锁和目标 Node 版本 |
| `edgeone.json` | EdgeOne Pages 的构建、输出目录和 JavaScript 响应类型配置 |
| `.gitignore`、`.gitattributes` | 排除临时文件、生成文件和常见凭据，保留网页原始字节 |
| `dist/` | 构建生成的部署目录，仅包含可公开提供的网页与资源 |

## 问卷与法规逻辑在哪里

| 需要维护的内容 | 查看 `site/assets/` 下的文件 |
| --- | --- |
| 首页、导航、联系信息、语言切换 | `app.mjs`、`icons.mjs` |
| FAQ 与时间线 | 当前页面从 `content.mjs` 读取 FAQ 和时间线事件。源仓库的 `timeline.mjs` 也完整保留 |
| 题目、选项、显示条件、互斥关系、历史答案迁移 | `questionnaire.mjs`、`branch-copy.mjs` |
| 当前题、上一步／下一步、改答、草稿恢复及结果入口 | `checker-app.mjs` |
| 条款匹配、日期、例外与专项判断 | `assessment.mjs`、`screening.mjs`、`branch-results.mjs`、`unpack-results.mjs`。源仓库里的 `engine.mjs` 同样保留 |
| 角色、文件工作与按业务环节安排的行动 | `role-summary.mjs`、`document-preparation.mjs`、`business-agenda.mjs` |
| 结果页、结果明细、PDF | `result-view.mjs`、`report-details.mjs`、`result-pdf.mjs`、`pdf/` |
| 内测申请弹窗、剪贴板和手动复制 | `beta-application.mjs`、`beta-application.css` |

一次答题的实际顺序由所选业务、包装和用途决定。问卷先筛出当前应显示的问题，生成结果时再将答案整理为可供判断的业务事实。角色、行动计划与 PDF 共用这次识别的结果。中英文文字和条款链接保留在各自模块内。

## 本地构建和验证

```bash
npm run build
npm test
npm run verify:release
npm run check:http
```

- `build` 清理并重建 `dist/`，逐文件复制网页源文件。四个页面在域名根路径运行。
- `test` 自动先构建，再用 Node 内置测试框架运行原站测试，包括判断边界、题目跳转、角色归属和中英文 PDF。
- `verify:release` 对 `site/` 和 `dist/` 的文件列表与内容逐一对照 V42 基线。以后主动修改网页时，该命令会列出版本差异；日常构建可独立运行。
- `check:http` 用临时本机端口从 `dist/` 请求四个入口和所有静态资源，核对状态、响应类型和字节内容，完成后自动退出。

## 上传到 GitHub 私有仓库

1. 登录 GitHub，新建名为 `bluetrace-ppwr-checker` 的空仓库，将可见性设为 **Private**。README、许可证和 .gitignore 的初始化选项留空，使用本工程中的文件。
2. 在解压后的工程根目录执行以下命令。先检查暂存清单，确认含 `site/`、`tests/`、`tools/` 和部署配置。Git 需要本机已设置提交人姓名和邮箱。

```bash
git init -b main
git add .
git status --short
git commit -m "Import BlueTrace PPWR Checker V42 standalone source"
```

3. 从 GitHub 复制空仓库的 HTTPS 地址。将下例中的 `YOUR_ACCOUNT` 换成自己的账号或组织名，然后推送。

```bash
git remote add origin https://github.com/YOUR_ACCOUNT/bluetrace-ppwr-checker.git
git push -u origin main
```

4. 打开 GitHub 仓库首页，确认显示 **Private**，并能在顶层看到 `package.json`、`edgeone.json` 和 `site/`。上传对象是解压后的工程文件。ZIP、`dist/`、`node_modules/` 不需要提交。

也可在 GitHub Desktop 中添加已初始化的本地仓库，并在发布时选中 **Keep this code private**。[GitHub 官方导入指南](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

## 部署到腾讯云 EdgeOne Pages

在 EdgeOne Pages 控制台创建项目，选择 **导入 Git 仓库**，连接 GitHub，仅授权所需的私有仓库。选择生产分支 `main` 后核对下表。随包的 `edgeone.json` 已声明安装命令、构建命令、输出目录、Node 版本以及 .mjs 的响应类型。

| 配置项 | 值 |
| --- | --- |
| 框架 | 静态站点／Other，按控制台可用名称选择 |
| 根目录 | 仓库根目录 `./`，即 `package.json` 所在目录 |
| 安装命令 | `npm ci --no-audit --no-fund` |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| Node.js | `22.11.0`，与 `.nvmrc`、`edgeone.json` 一致 |
| 环境变量、数据库绑定、Functions | 均无需配置 |

点击部署后，先用平台生成的 HTTPS 地址验收。依次直接打开 `/`、`/checker/`、`/timeline/`、`/contact/` 并刷新；完成一份问卷，返回改答，切换语言并下载 PDF。在浏览器开发者工具的网络面板核对 `app.mjs` 返回 JavaScript，`font-template.pdf` 和 `font-metrics.json` 返回 200。通过后再绑定正式域名。测试报告记录了本次已完成的本地验证范围。

源站的私有访问由原托管平台管理。新站的访问范围在腾讯云侧单独设置；GitHub 的 **Private** 只控制源码仓库的访问。网页的 `/assets/` 路径从域名根开始，部署时请选择独立域名或子域名根路径。

[EdgeOne 导入 Git 仓库](https://edgeone.ai/document/171937194371002368) · [构建指南](https://edgeone.cloud.tencent.com/pages/document/162936788693114880) · [edgeone.json 配置](https://edgeone.cloud.tencent.com/pages/document/162936771610066944)

## 后端、数据与第三方依赖

| 功能 | V42 实际行为 |
| --- | --- |
| 识别器、角色和行动计划 | 浏览器本地计算，规则随源码提供；日常运行无需 API、密钥、数据库或 ChatGPT 登录 |
| 语言与问卷草稿 | 语言使用浏览器 localStorage，答案使用 sessionStorage。原域名下的草稿不会随源码迁移到新域名 |
| PDF | 浏览器读取本站的字体模板和字宽数据，使用随站提供的 pdf-lib 1.17.1 生成并下载 |
| 内测申请 | 提交后复制申请内容，剪贴板不可用时可手动复制。没有发送到蓝迹后台、数据库或邮箱 |
| 法规原文和联系方式 | 法规链接打开欧盟网站；邮件链接调用用户自己的邮件应用。使用这些外部入口时才需要相应服务 |
| 测试辅助 | 测试代码支持可选的 `BLUETRACE_QA_EXPORT` 输出调试数据，部署与正常运行均可留空 |

npm 锁文件使用 v3 格式。默认安装和构建均不下载第三方包。已随站打包的第三方程序和字体资源以 `verification/v42-web.json` 内的精确哈希锁定，并保留原许可。私有访问控制、域名、DNS 和托管缓存策略属于部署环境配置。

## 仅在扩充 PDF 字库时使用

原版本的字体模板与字宽数据已经包含在网页中。后续若增加当前 PDF 字库未覆盖的文字，可在虚拟环境中安装 `tools/font/requirements.lock` 并运行维护脚本。脚本默认使用随包的 Noto Sans CJK SC 2.004 字体集合，输出到 `site/assets/pdf/`。

```bash
python -m venv .venv
# macOS / Linux
source .venv/bin/activate
# Windows PowerShell 可使用 .venv\Scripts\Activate.ps1
python -m pip install -r tools/font/requirements.lock
python scripts/build-report-font.py
npm test
```

重新生成的字体属于后续版本变更。原始发布的字体资源、字体许可和三方库许可均已保留。
