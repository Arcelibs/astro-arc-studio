---
title: "從一篇草稿開始，寫下第一則筆記"
pubDatetime: "2026-04-18T10:00:00+08:00"
description: "用一行指令建立 Markdown 文章，預覽、加上標籤，再發布到靜態網站"
draft: false
category: "寫作"
tags: ["Markdown", "Astro"]
---

第一次寫部落格，我會先記一個今天剛解掉的問題

把當時看到的錯誤訊息抄下來，留一句後來怎麼修的

下次碰到相同的錯誤，就有關鍵字可以找了

## 留一個好找的網址

開啟專案資料夾，在終端機輸入以下指令

```sh
pnpm run new keyboard-notes "我的鍵盤筆記"
```

打開 `src/data/blog/keyboard-notes.md`，在第二條分隔線下面開始寫

檔名決定網址，往後再改標題，也可以沿用原來的連結

## 預覽與發布

1. 用 `pnpm dev` 預覽，看看標題在手機上怎麼換行
2. 在檔案開頭填入摘要、日期和幾個你下次會用來搜尋的標籤
3. 把 `draft` 改成 `false`，執行 `pnpm test` 產生網站

試著開啟右上角的放大鏡，輸入「鍵盤」

即使標題沒有這個詞，搜尋也會找到這篇文章

## 加入參考資料

把 Markdown 連結獨立放在一段，前後各空一行，文章就會列出標題和來源

[Astro 文件｜Markdown 與 MDX](https://docs.astro.build/en/guides/markdown-content/)
