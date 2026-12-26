---
title: "把桌上的電腦留給夜晚"
pubDatetime: "2026-03-24T20:15:00+08:00"
description: "為同一台電腦準備兩種光線，讓日間與夜間的首頁有各自的氣氛"
category: "設計"
tags: ["Astro", "深色模式"]
---

試著按一下右上角的月亮或太陽

留意鍵盤右側的光，還有螢幕裡那張橘色的臉

## 同一台電腦，兩種光線

白天的機殼是米白色，夜裡則變成石墨灰

兩張圖的視角和大小很接近，橘色的笑臉剛好成為切換時的視覺焦點

<figure class="studio-demo">
  <div class="in-light"><img src="/art/studio.webp" alt="米白色機殼和橘色鍵帽，螢幕上有一張笑臉" width="900" height="900" /></div>
  <div class="in-dark"><img src="/art/studio-night.webp" alt="石墨灰的機殼，螢幕上的笑臉亮起橘光" width="900" height="900" /></div>
  <figcaption>這台電腦會跟著網站切換明暗模式</figcaption>
</figure>

## 換上自己的作品

把兩張構圖相近的方形圖放進 `public/art/`，再修改 `site.config.mjs` 的 `computer` 設定

淺色圖適合用白底，深色圖適合用黑底

| 欄位 | 用途 |
| --- | --- |
| `light` | 淺色模式的插圖 |
| `dark` | 深色模式的插圖 |
| `alt` | 兩張圖共用的文字說明 |

如果想讓初次到訪的讀者沿用裝置配色，把 `defaultMode` 設為 `'system'`

讀者手動選過配色後，網站會記住那次選擇
