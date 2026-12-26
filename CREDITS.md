# 素材與授權

Arc Studio 由 Arcelibs 規劃，使用 OpenAI Codex 協助設計與實作。範例作者 Alex 為虛構人物。

## 主題與插圖

程式碼、文件、範例內容、SVG 圖示與日夜插圖均採用 [MIT](LICENSE) 授權。

- [日間插圖](public/art/studio.webp) 由 OpenAI 圖像生成工具依文字提示製作
- [夜間插圖](public/art/studio-night.webp) 以日間插圖為基礎生成，兩張圖均轉為 WebP
- 介面圖示見 [Icon.astro](src/components/Icon.astro)，網站圖示見 [mark.svg](public/mark.svg)

## 字型

兩款拉丁字型由本站提供，中文使用讀者裝置的系統字型。字型檔沿用各自的 SIL Open Font License 1.1。

| 字型 | 作者 | 來源與授權 |
| --- | --- | --- |
| Space Grotesk | The Space Grotesk Project Authors | [Fontsource](https://fontsource.org/fonts/space-grotesk) · [OFL](public/fonts/space-grotesk-LICENSE.txt) |
| IBM Plex Mono | IBM Corp. | [Fontsource](https://fontsource.org/fonts/ibm-plex-mono) · [OFL](public/fonts/ibm-plex-mono-LICENSE.txt) |

第三方套件依各自授權條款使用，版本見 [pnpm-lock.yaml](pnpm-lock.yaml)。
