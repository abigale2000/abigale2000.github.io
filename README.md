# 視覺設計作品集網站

個人作品集網站，使用純 HTML / CSS / JavaScript，放在 GitHub Pages。內容透過 [Pages CMS](https://app.pagescms.org) 的表單編輯，存檔後會寫回這個 repository，最多約 10 分鐘後更新到網站上。

## 更新內容

登入 Pages CMS，打開這個專案，左側有這些項目：

| 項目 | 可以改什麼 |
| --- | --- |
| 作品 | 新增、修改、排序作品，上傳圖片，選擇要放在首頁最上方的作品 |
| 關於與聯絡 | 姓名、首頁大標、照片、自我介紹、學經歷、Email、社群連結 |
| 服務項目 | 服務內容與合作流程 |
| 分類與工具 | 篩選分類、使用工具與圖示 |

作品的尺寸請寫成「寬 × 高 + 單位」，例如 `1920 × 600 px` 或 `21 × 29.7 cm`，網站會依此畫出尺寸標線。

首頁開場的大字會自動使用「英文姓名」，並依長度調整大小。沒有填英文姓名時，會改用中文姓名。

以下兩項不在後台，要直接在 GitHub 修改：

- **網站標題和分享文字**：在 `index.html` 最上方，從 `<title>` 到 `og:image`。
- **分享預覽圖**：用同樣的檔名取代 `images/share.jpg`，尺寸 1200 × 630 px。

這個 repository 是公開的，設成「先不要顯示在網站上」的作品，別人仍可能在這裡看到。不能公開的內容請不要上傳。

## 檔案說明

| 檔案 | 用途 |
| --- | --- |
| `content/` | 後台編輯的內容：作品、個人資料、服務、分類、工具 |
| `images/works/` | 作品圖片 |
| `images/profile/` | 個人照片 |
| `images/tools/` | 工具示意圖示，`official/` 放官方圖示 |
| `images/icons/` | 服務項目的線條圖示 |
| `images/share.jpg` | 分享預覽圖 |
| `.pages.yml` | 後台設定檔，決定後台有哪些欄位 |
| `pages-config.txt` | 後台設定檔的備份，內容和 `.pages.yml` 相同 |
| `index.html`、`work.html` | 首頁，以及所有作品共用的作品頁 |
| `css/style.css` | 版面樣式 |
| `js/` | 程式 |

## 在電腦上預覽

直接點兩下 `index.html` 看不到內容。請在這個資料夾打開終端機，執行：

```
python3 -m http.server
```

Windows 如果找不到 `python3`，改成執行 `python -m http.server`。接著用瀏覽器打開 `http://localhost:8000`。

## 調整外觀

- **顏色和字型**：在 `css/style.css` 最上方的 `:root`，每一行都有註解。開場區和聯絡區是深底白字，換色時 `--deep`、`--deep-2`、`--night`、`--night-deep` 要夠深，字才看得清楚。
- **作品一次顯示幾件**：在 `js/home.js` 最上方的 `PER_PAGE`。目前電腦是 9 件，平板和手機是 8 件，其餘按「顯示更多」展開。
- **服務項目的圖示**：依「相關作品分類」自動選擇。新增的分類會使用 `images/icons/default.svg`。

## 更新網站程式

要換成新版的網站檔案時，只上傳有更新的檔案，通常是 `css/`、`js/` 和 `work.html`。

**不要上傳 `content/`、`images/works/` 和 `images/profile/`**，否則後台編輯的內容會被蓋掉。`index.html` 裡有自訂的網站標題和分享文字，取代後要重新填寫。

## 換成官方圖示

內附的工具圖示是自製的示意圖示，不是官方 Logo。要換成官方圖示，在後台打開「分類與工具 → 使用工具」，把圖檔上傳到「官方圖示」欄位。圖檔請保持原樣，不要改色、裁切或變形。

各品牌的規定（2026 年 12 月查詢，請以官網為準）：

| 工具 | 規定 | 來源 |
| --- | --- | --- |
| Illustrator、Photoshop | 沒有 Adobe 合作夥伴協議，不能使用產品圖示。建議維持示意圖示加上工具名稱 | [Adobe](https://www.adobe.com/legal/permissions/icons-web-logos.html) |
| ChatGPT | 要遵守 OpenAI 的使用條款或另外取得同意，不可改動，也不能讓人以為有合作關係 | [OpenAI](https://openai.com/brand/) |
| Freepik | 2026 年 4 月 28 日改名為 Magnific，新 Logo 可以在官方媒體頁下載，使用時要遵守品牌規範 | [Magnific](https://magnific.com/press) |

## 分享特定頁面

- **某一類作品**：在網址後面加上分類代號，例如 `#web`、`#social`、`#large`、`#print`。
- **某件作品**：打開該作品，複製網址列的網址。

## 遇到問題

- **存檔後網站沒變**：等 10 分鐘再重新整理。
- **網站上方出現黃色提示**：有內容檔讀不到或格式有錯，提示會寫出檔名。在 GitHub 打開那個檔案，按 **History** 找到上一個正常的版本，把內容複製回來。
- **出現「找不到圖片」**：圖片被刪除或移動了，到後台重新選圖。
