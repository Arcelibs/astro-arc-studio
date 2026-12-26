<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/art/studio-night.webp">
    <img src="public/art/studio.webp" width="200" alt="Arc Studio 的復古笑臉電腦">
  </picture>
</p>

<h1 align="center">Arc Studio</h1>

<p align="center">
  為繁體中文寫作設計的 Astro 部落格模板<br>
  <a href="https://blog.arcelibs.com/">瀏覽實際網站</a> ·
  <a href="https://github.com/Arcelibs/astro-arc-studio/generate">使用此模板</a>
</p>

以 [Astro 7](https://astro.build/)、TypeScript 和原生 CSS 建置。文章使用 Markdown 撰寫，由 Astro Content Collections 驗證欄位，建置後可直接部署到靜態主機。

- **首頁**　日夜插圖、當地時鐘、最新文章與專案展示
- **閱讀**　文章目錄、閱讀進度、圖片放大、程式碼複製與外連來源標示
- **探索**　按月份或標籤瀏覽，按 `Ctrl + K` 或 `⌘ + K` 開啟全文搜尋
- **發布**　建置時產生 RSS、網站地圖及 Open Graph 分享資訊

## 快速開始

建議使用 Node.js 24 和 pnpm 11。可用 [Astro CLI](https://docs.astro.build/en/install-and-setup/#use-a-theme-or-starter-template) 建立專案。

```sh
pnpm create astro@latest my-blog --template Arcelibs/astro-arc-studio --no-install
cd my-blog
pnpm install
pnpm dev
```

也可以在 GitHub 選擇 **Use this template**，將新專案複製到本機後，進入專案目錄執行 `pnpm install` 和 `pnpm dev`。

## 設定網站

編輯 [site.config.mjs](site.config.mjs) 後重新啟動開發伺服器。發布前請把 `url` 換成正式網址，若部署在子目錄，請包含完整路徑，例如 `https://example.com/blog/`。

| 設定 | 用途 |
| --- | --- |
| `brand`、`title`、`description` | 站名、頁面標題與網站簡介 |
| `author`、`intro`、`about`、`socials` | 作者、首頁介紹、關於頁與社群連結 |
| `location`、`timezone` | 顯示地點與時鐘時區 |
| `defaultMode`、`computer` | 預設配色（`light`、`dark` 或 `system`）及兩張插圖 |
| `homePosts`、`projects` | 首頁文章數量與專案列表 |

## 撰寫文章

```sh
pnpm run new my-first-post "我的第一篇文章"
```

開啟 `src/data/blog/my-first-post.md`，填寫摘要、標籤與內文。草稿可在開發模式預覽，發布前確認 `pubDatetime` 並將 `draft` 改為 `false`。日期用於排序，不會延後發布。

參考[三篇範例](src/data/blog)了解圖片、程式碼和外連的寫法。單獨一段的 HTTPS 網址會在建置時嘗試讀取網頁標題。使用 `[標題](網址)` 即可自訂標題並略過請求。

## 建置與部署

執行 `pnpm check` 檢查型別，`pnpm test` 測試外連、建置網站並驗證站內連結、RSS、搜尋索引與網站地圖。用 `pnpm preview` 預覽建置結果。

靜態主機的建置指令為 `pnpm build`，輸出目錄為 `dist/`。若要在部署時一併檢查網站，可改用 `pnpm test`。

## 授權

程式碼、範例文章與兩張電腦插圖採用 [MIT](LICENSE) 授權。隨附字型採用 SIL OFL 1.1，詳見[素材來源](CREDITS.md)。
