素季學習 v6 — 本機離線套件（./vendor/）說明
===========================================

本版預設在有網路時自動從 CDN 載入以下 4 項資源，離線或載入失敗時皆會自動退回原本的純文字／Base64 JSON／SM-2 模式，不影響資料與日常使用。

若你希望放到 GitHub Pages 或「完全斷網」環境也能啟用進階排版、ZIP 壓縮與 FSRS 排程，請自行下載以下檔案放入此資料夾（vendor/），並取消對應 HTML 檔案 <head> 內註解掉的標籤：

1. KaTeX（建議 0.19.1 以上）
   - 下載：katex.min.css、katex.min.js 與整個 fonts/ 資料夾
   - 放置位置：./vendor/katex/katex.min.css、./vendor/katex/katex.min.js、./vendor/katex/fonts/...
   - 啟用方式：取消 suji-matha-v1.html <head> 內的 katex 註解標籤
   - 安全建議：如改用 CDN，建議至 katex.org/docs/browser 補上官方 SRI integrity 雜湊

2. fflate（務必使用 0.8.4 或更新版本）
   - 原因：0.8.3（含）以下在 unzip／unzipSync 存在阻斷服務漏洞（CVE-2026-142183）
   - 下載：fflate 0.8.4+ 的 umd/index.min.js，重新命名為 fflate.min.js
   - 放置位置：./vendor/fflate.min.js
   - 啟用方式：取消 suji-matha-v1.html <head> 內的 fflate 註解標籤

3. ts-fsrs（6.0.1 以上）
   - 下載：ts-fsrs UMD 瀏覽器單檔（確認暴露 window.FSRS）
   - 放置位置：./vendor/ts-fsrs.umd.js
   - 啟用方式：取消 vocab-offline-v2.2.html <head> 內的 ts-fsrs 註解標籤
   - 提醒：若 CDN 路徑在該版本有所調整而顯示「SM-2 相容模式」，請改用官方 release／npm dist 的實際 UMD 檔放入 ./vendor/ts-fsrs.umd.js

4. Huninn 與 LXGW WenKai TC 字體
   - 目前透過 Google Fonts 動態載入；若需完全離線，可自行下載對應 woff2 並以 @font-face 引入，或直接依賴系統內建圓體／楷體退回。
