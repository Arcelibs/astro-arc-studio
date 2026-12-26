// 修改站名、作者、首頁內容與社群連結，儲存後重新啟動開發伺服器。
/** @type {import('./src/lib/config').SiteConfig} */
export default {
  url: 'https://example.com/',
  brand: 'ARC // STUDIO',
  title: '工作室筆記',
  description: 'Alex 的工作室筆記，記錄寫作、靜態網站實驗與工具開發',
  author: 'Alex',
  location: 'Taipei, TW',
  timezone: 'Asia/Taipei',
  defaultMode: 'light',
  intro: [
    '喜歡做小工具，也喜歡把解決問題的過程寫下來',
    '這裡放著我的開發筆記、網站實驗和幾篇隨筆',
  ],
  about: [
    '我住在台北，平常寫程式，週末喜歡逛二手書店和修理老電腦',
    '這個部落格是我的工作筆記，記錄那些很可能會再碰上一次的問題，以及當時用過的解法',
  ],
  socials: [],
  computer: { light: '/art/studio.webp', dark: '/art/studio-night.webp', alt: '帶著像素笑臉的復古電腦' },
  homePosts: 5,
  projects: [
    {
      title: 'Arc Studio',
      type: 'Astro Theme',
      description: '為繁體中文寫作設計的部落格主題，從一台會隨日夜換色的笑臉電腦開始',
      post: 'studio-light',
    },
  ],
};
