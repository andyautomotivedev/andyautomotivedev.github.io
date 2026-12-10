# Automotive Bits — Technical Writing Guidelines

| 項目 | 內容 |
|---|---|
| Version | 1.0 |
| Status | Draft |
| Scope | Automotive Bits |
| Core Principle | One Article, One Question |
| Target Reading Time | Within 3 Minutes |

## 1. Writing Philosophy｜寫作哲學

**One Question. One Concept. Three Minutes.**

Automotive Bits 的目標是將複雜的車用電子與嵌入式系統知識，轉化為容易理解、獨立閱讀且可持續維護的知識單元。

文章的價值不在於資訊量，而在於讀者能否有效理解並運用其中的知識。

- 一篇文章只解決一個核心問題。
- 使用最少但足夠的資訊解釋技術。
- 降低理解門檻，但不犧牲技術正確性。
- 優先建立知識之間的關聯，而非增加單篇文章的篇幅。
- 不為了展現技術深度而增加不必要的複雜性。

## 2. Target Audience｜目標讀者

主要讀者包含：

- Automotive Software Engineers
- Embedded Software Engineers
- BSP / Firmware Engineers
- System Integration Engineers
- Validation / Test Engineers
- 對車用電子技術有興趣的讀者

假設讀者具備基本的電腦與工程知識，但不一定熟悉文章所討論的特定技術。

不應假設所有讀者都具有特定平台、晶片或供應商的開發經驗。

## 3. Content Classification｜文章分類

依照讀者的需求，將內容分為三種主要類型。

| 類型 | 目的 | 建議閱讀時間 |
|---|---|---|
| Knowledge Base | 理解技術概念與運作原理 | 1–3 分鐘 |
| Engineering Lab | 解決實際工程問題 | 5–15 分鐘 |
| Perspectives | 探討設計哲學與技術取捨 | 3–8 分鐘 |

三種文章類型可以互相引用，但不應混淆各自的寫作目的。

三分鐘閱讀限制主要適用於 Knowledge Base。

## 4. Single Responsibility Principle｜單一職責原則

每篇文章必須具有唯一且明確的核心問題。

撰寫前，應能夠用一句話說明：

「讀者閱讀完這篇文章後，能夠理解什麼？」

### Recommended

- BootROM 是什麼？
- 為什麼需要 Bootloader？
- Secure Boot 如何驗證 Firmware？
- 為什麼 Fuse 後不能任意修改 Image？

### Avoid

- 完整介紹車用電腦的所有開機與安全機制
- 從硬體到軟體全面解析 Embedded System
- Bootloader、Secure Boot、Firmware Update 與 Recovery Mode 完整指南

如果一篇文章包含多個可以獨立回答的問題，應將其拆分為不同文章。

## 5. Reading Time & Content Length｜閱讀時間與篇幅

Knowledge Base 應遵循以下規範：

| 項目 | 建議值 |
|---|---|
| 閱讀時間 | 1–3 分鐘 |
| 中文正文 | 400–650 字 |
| 中文正文上限 | 原則上 800 字 |
| 核心問題 | 1 個 |
| 主要章節 | 2–4 個 |
| 架構圖或流程圖 | 0–2 張 |
| 工程案例 | 0–1 個 |
| Related Articles | 2–4 篇 |

閱讀時間應考量技術名詞、程式碼、公式與架構圖的理解成本，而非僅依據字數計算。

當內容超過三分鐘時，應優先考慮：

1. 移除與核心問題無關的內容。
2. 刪除重複或不必要的解釋。
3. 將延伸知識拆分為獨立文章。
4. 透過 Related Articles 提供延伸閱讀。

不得為了符合字數限制而省略必要的技術條件或限制。

## 6. Article Structure｜文章結構

Knowledge Base 建議採用以下結構。

### 6.1 Title

使用明確、可搜尋且具有單一焦點的標題。

優先使用問題導向的標題，例如：

- What：這項技術是什麼？
- Why：為什麼需要這項技術？
- How：這項技術如何運作？

Reference 類型文章則可以使用描述性標題，不必強制使用問句。

### 6.2 Direct Answer

文章第一段應直接回答標題的問題。

讀者不需要閱讀完整篇文章，就能初步理解核心答案。

避免在第一段加入過多歷史背景、個人經驗或無關的技術介紹。

### 6.3 Core Concept

解釋讀者理解核心問題所需要的基本概念。

只介紹必要的背景知識。

### 6.4 Mechanism

解釋技術的運作原理、因果關係或處理流程。

視需求使用：

- Architecture Diagram
- Flowchart
- Sequence Diagram
- Comparison Table
- Code Snippet

### 6.5 Engineering Example（Optional）

使用簡短的工程案例，協助讀者將抽象概念連結至實際系統。

案例應服務於核心問題，而非形成另一個獨立主題。

### 6.6 Key Takeaway

以一至兩句話總結讀者應該記住的核心觀念。

不應在結語引入新的技術概念。

### 6.7 Related Articles

提供與本文直接相關的延伸文章。

### 6.8 References

提供支持文章技術內容的可靠來源。

## 7. Writing Style｜文字風格

### 7.1 Clarity First

優先考慮清楚，而不是華麗。

- 使用直接、具體的描述。
- 一個句子以一個主要觀念為原則。
- 一個段落只討論一個主題。
- 避免過長的句子與大段文字。
- 優先說明因果關係，而非單純列出資訊。

### 7.2 Answer Before Explanation

採用 Inverted Pyramid（倒金字塔）結構：

1. 核心答案
2. 必要的技術解釋
3. 工程案例或補充資訊
4. 延伸閱讀

最重要的資訊應該最先出現。

### 7.3 Explain Why, Not Just What

除了說明技術是什麼，也應視核心問題補充其存在的原因。

例如，不應只說明 Bootloader 負責載入 Kernel，也應在相關文章中解釋為什麼處理器需要 Bootloader。

### 7.4 Avoid Redundancy

避免不同章節以不同文字重複解釋相同概念。

若一句話已經足以說明，不需要再使用一個段落重複描述。

### 7.5 Professional and Neutral

維持客觀、專業且易於理解的工程語氣。

避免：

- 過度主觀的技術評價
- 行銷式描述
- 未經驗證的推測
- 不必要的形容詞
- 缺乏資訊價值的 AI 制式用語

## 8. Terminology｜技術名詞

### 8.1 Language

正文以繁體中文撰寫，保留業界常用的英文技術名詞。

例如：

- BootROM
- Bootloader
- Secure Boot
- Firmware
- Power Sequence
- Root of Trust
- Suspend / Resume

避免為了中文化而使用不常見或容易造成誤解的翻譯。

### 8.2 Abbreviations

縮寫第一次出現時，應視讀者需求提供完整名稱。

例如：

- Electronic Control Unit (ECU)
- System on Chip (SoC)
- Board Support Package (BSP)
- One-Time Programmable (OTP)

後續內容使用縮寫即可。

### 8.3 Consistency

同一個技術概念應維持一致的名稱、大小寫及拼寫方式。

不同技術名詞即使具有相似用途，也不應任意混用。

例如：

- Secure Boot ≠ Firmware Encryption
- Cold Boot ≠ Warm Reset
- Suspend ≠ Shutdown
- Authentication ≠ Authorization

## 9. Technical Accuracy｜技術正確性

技術正確性優先於文章長度、可讀性與視覺效果。

### 9.1 Define the Scope

文章應明確區分：

- 通用技術原理
- 特定架構的實作
- 特定 SoC 或平台的行為
- 實際工程觀察結果

不得將單一平台的實作方式描述為所有系統都必須遵循的標準。

### 9.2 Avoid Absolute Statements

避免缺乏必要條件的絕對性描述。

**Incorrect:**

Fuse 後就無法修改 Firmware。

**Recommended:**

當 Secure Boot 啟用並強制執行簽章驗證後，修改過的 Firmware 必須符合平台的信任與驗證策略，才能被接受及執行。

### 9.3 Separate Facts from Hypotheses

明確區分：

- Fact：已確認的技術事實。
- Observation：實驗或系統觀察結果。
- Hypothesis：尚未驗證的推測。
- Conclusion：根據證據得出的結論。

不得將可能原因直接描述為已確認的 Root Cause。

### 9.4 Explain Exceptions When Necessary

若技術行為可能因硬體架構、韌體版本、系統設定或安全策略而不同，應提供必要的適用條件。

但不需要列出所有與核心問題無關的例外情況。

## 10. Visual Communication｜圖像與架構圖

圖像的目的是降低理解成本，而非裝飾文章。

### 10.1 When to Use Diagrams

以下情況優先考慮使用圖表：

| 技術內容 | 建議圖表 |
|---|---|
| 系統組成 | Block Diagram |
| 開機流程 | Flowchart |
| 通訊流程 | Sequence Diagram |
| 電源狀態 | State Diagram |
| 安全驗證 | Chain of Trust Diagram |
| 記憶體配置 | Memory Map |
| 訊號變化 | Timing Diagram |
| 技術差異 | Comparison Table |

### 10.2 Diagram Principles

- 一張圖應聚焦於一個主要概念。
- 只顯示與文章問題相關的元件。
- 明確標示資料流、控制流或執行順序。
- 使用一致的圖示、顏色及技術名詞。
- 圖表應具有明確的閱讀方向。
- 圖表必須在手機等小尺寸螢幕上維持可讀性。

### 10.3 Maintainability

優先使用可版本控制的圖表格式，例如 Mermaid、SVG 或其他文字式圖表。

若使用 AI 生成技術圖片，必須人工確認技術內容、標示及流程的正確性。

## 11. Code and Commands｜程式碼與指令

程式碼應用來解釋技術或解決特定問題，而不是展示完整的專案實作。

提供程式碼時：

- 保留必要的程式片段。
- 標示程式語言。
- 說明執行環境及適用條件。
- 說明預期的輸入與輸出。
- 區分示意程式碼與實際驗證過的程式碼。
- 對可能修改系統狀態的指令提供必要警告。

不得將未驗證的指令或程式碼描述為已測試成功。

## 12. Knowledge Modularity｜知識模組化

將每篇文章視為獨立且可維護的知識模組。

| Software Engineering | Technical Writing |
|---|---|
| Single Responsibility | 一篇文章解決一個問題 |
| High Cohesion | 內容緊扣核心主題 |
| Loose Coupling | 文章可獨立閱讀 |
| DRY | 避免重複解釋相同知識 |
| Interface | 透過超連結建立關聯 |
| Refactoring | 持續改善既有文章 |

### 12.1 Single Source of Truth

每個核心技術概念應盡可能有一篇主要文章。

其他文章只提供必要的簡短說明，再引用主要文章。

### 12.2 Progressive Disclosure

依照讀者需求逐步提供更深入的知識。

例如：

- 車用電腦是如何開機的？
  - BootROM 是什麼？
  - Bootloader 是什麼？
  - Secure Boot 如何驗證 Firmware？
    - Root of Trust 是什麼？
    - Digital Signature 如何運作？

讀者可以根據自己的需求選擇閱讀深度。

### 12.3 Independent Readability

即使文章引用其他知識，也應提供足夠的上下文，使讀者不需要按照固定順序閱讀才能理解核心答案。

## 13. References and Sources｜參考資料

優先使用以下資料來源：

1. 官方技術規格與標準。
2. 晶片供應商官方文件。
3. 官方軟體文件與原始碼。
4. 學術論文及技術出版品。
5. 具有可靠技術內容的工程文章。

例如：

- Arm Developer Documentation
- NVIDIA Developer Documentation
- Linux Kernel Documentation
- U-Boot Documentation
- Trusted Firmware Documentation
- JEDEC
- AUTOSAR
- ISO / SAE

應遵守以下原則：

- 引用與文章內容直接相關的資料。
- 不得捏造 References。
- 不得將 AI 生成內容視為原始技術證據。
- 涉及特定版本行為時，應標示版本資訊。
- 優先引用能夠直接支持技術論述的來源。

## 14. Confidentiality｜資訊保密

Automotive Bits 是公開技術知識庫。

所有文章、圖表、程式碼及工程案例均不得包含未經授權公開的資訊。

包括：

- 公司內部文件
- 客戶或專案名稱
- 未公開的硬體架構
- Proprietary Source Code
- Internal Bug ID
- Internal Test Logs
- Serial Number、ECID 或其他識別資訊
- Private Keys、Credentials 或安全設定

工程案例應在保留技術價值的前提下進行去識別化及抽象化。

若無法確認資料是否可以公開，則不應發布。

## 15. AI-Assisted Writing｜AI 輔助寫作

AI 可以協助：

- 規劃文章結構
- 拆分過長的文章
- 改善文字可讀性
- 統一技術名詞
- 建立 Mermaid Diagram
- 檢查知識重複性
- 建立 Related Articles
- 協助技術內容審查

AI 不得：

- 捏造技術規格。
- 捏造實驗結果。
- 捏造參考資料。
- 任意擴張文章範圍。
- 將未確認的推測描述為事實。
- 未經授權使用公司內部資訊。

AI 產生的文章必須遵循本文件，並經過人工技術審查後才能發布。

## 16. Definition of Done｜文章完成標準

文章發布前，必須確認以下項目。

### Content

- [ ] 文章只回答一個核心問題。
- [ ] 第一段直接回答標題的問題。
- [ ] 所有章節均與核心問題相關。
- [ ] 沒有不必要的重複內容。
- [ ] 結語具有明確的核心觀念。

### Readability

- [ ] Knowledge Base 預計閱讀時間不超過三分鐘。
- [ ] 技術名詞使用一致。
- [ ] 段落簡短且容易閱讀。
- [ ] 圖表具有實際解釋價值。

### Technical Review

- [ ] 技術內容正確。
- [ ] 通用原理與平台特定行為已明確區分。
- [ ] 事實、觀察與推測已明確區分。
- [ ] References 真實且相關。
- [ ] 不包含未經授權公開的資訊。

### Maintainability

- [ ] Related Articles 與本文相關。
- [ ] 所有超連結有效。
- [ ] 沒有不必要的知識重複。
- [ ] 既有文章 URL 未被任意修改。
- [ ] Markdown 與圖表可正常渲染。

## 17. Final Principle｜最終原則

如果一段內容無法幫助讀者回答文章的核心問題，就不應該出現在這篇文章中。

**Write less. Explain clearly. Connect knowledge.**

Automotive Bits — Understanding automotive technology, one concept at a time.