# 按下汽車啟動鍵後，車用電腦發生了什麼事？

How an Automotive Computer Boots

當我們按下汽車啟動鍵，儀表板開始顯示資訊、中控螢幕亮起，輔助駕駛系統也陸續進入工作狀態。

但對車用電腦而言，接收到啟動訊號只是整個開機流程的起點。

處理器需要從最基本的硬體狀態開始，逐步建立電源、記憶體、程式執行環境及系統服務，才能真正提供車輛功能。

這個過程稱為 Boot Process（開機流程）。

本文以搭載 SoC 與作業系統的高階車用電腦 Cold Boot 為例。

## 1. 處理器是如何開始運作的？

車用電腦並不是直接將車輛電瓶的電壓提供給處理器。

現代 SoC（System on Chip）內部包含 CPU、GPU、記憶體控制器及其他硬體模組，這些模組可能需要不同的工作電壓。

PMIC（Power Management Integrated Circuit）等電源管理電路負責建立這些電壓，並依照硬體設計要求控制供電時序（Power Sequence）。

當必要的電源與時脈穩定，Reset 被解除後，處理器才開始執行指令。

但此時會面臨一個問題：作業系統尚未載入，外部 DRAM 也可能還沒有完成初始化，處理器要從哪裡取得第一條指令？

## 2. 第一個執行的程式從哪裡來？

許多 SoC 內部都有一段在晶片製造階段便已建立的程式，稱為 BootROM。

當處理器解除 Reset，會從架構定義的 Reset Vector 開始執行。在常見的 SoC 設計中，這會進入晶片內部的 BootROM。

BootROM 不需要等待作業系統啟動，便能利用晶片內部有限的硬體資源開始工作。

它通常負責：

- 執行必要的初始硬體設定。
- 根據開機配置選擇 Boot Device。
- 從儲存裝置載入下一階段的開機程式。
- 在啟用相關安全機制時，驗證即將執行的韌體。

由於 BootROM 的功能與資源有限，它通常不會直接啟動完整的作業系統，而是將控制權交給下一階段的 Bootloader。

## 3. 為什麼開機需要多個階段？

作業系統需要足夠的記憶體與可用的硬體環境才能正常執行，但這些條件在處理器剛啟動時並不存在。

例如，外部 DRAM 並不是供電後就一定能直接使用。記憶體控制器通常需要完成參數設定，部分平台還需要進行 DRAM Training，以建立可靠的資料傳輸條件。

因此，許多高階 SoC 採用 Multi-stage Bootloader 架構。

早期的 Bootloader 可以利用晶片內部的 SRAM 執行，完成 DRAM 等必要硬體的初始化。當外部記憶體可以使用後，才有足夠的資源載入更複雜的韌體、Bootloader 或作業系統。

這就形成了一個逐步建立執行環境的過程。

每個開機階段都利用上一階段建立的資源，為下一階段準備更多的硬體與軟體能力。

如果啟用了 Secure Boot，各階段還可能需要驗證下一階段的韌體，確保執行的程式符合系統的信任策略。

## 4. Linux 啟動就代表汽車可以使用了嗎？

當 Bootloader 將控制權交給 Linux Kernel，作業系統才開始建立自己的執行環境。

Kernel 需要初始化記憶體管理、排程機制及 Device Driver，並掛載 Root Filesystem，啟動 Userspace 中的系統服務。

然而，車輛功能通常不只依賴單一處理器。

以輔助駕駛系統為例，它可能需要等待攝影機初始化、感測器資料輸入、車載網路建立，以及其他 ECU 提供必要的車輛狀態。

因此，Kernel Ready、Application Ready 與 Vehicle Function Ready 是不同層次的狀態。

即使作業系統已經成功啟動，車輛功能仍可能因為其他相依條件尚未滿足，而無法立即使用。

這也是為什麼儀表板、中控系統與輔助駕駛功能，不一定會在同一時間完成啟動。

## Key Takeaway

車用電腦的開機，本質上是一個逐步建立系統資源、轉移程式控制權，以及滿足功能相依條件的過程。

從第一條 CPU 指令，到完整的車輛功能，每個階段都需要建立下一階段所依賴的運作環境。

實際的開機順序會因 SoC 架構、作業系統與車輛設計而有所不同。部分控制器也可能並行啟動，或直接從低功耗狀態恢復。

## References

- [U-Boot — Booting from TPL/SPL](https://docs.u-boot.org/en/latest/usage/spl_boot.html)
- [U-Boot — Memory Management](https://docs.u-boot.org/en/v2026.10/develop/memory.html)
- [Trusted Firmware-A — Firmware Design](https://tf-a.docs.trustedfirmware.org/en/stable/design/firmware-design.html)

---

Automotive Bits — Understanding automotive technology, one concept at a time.