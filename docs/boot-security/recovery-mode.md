---
title: 當車用電腦無法開機，如何恢復系統？
description: 從硬體與軟體的角度理解 Recovery Mode。
---
# 當車用電腦無法開機，如何恢復系統？

Understanding Recovery Mode: Hardware, Firmware, and System Recovery

假設我們有一台車用電腦，系統儲存裝置中的資料全部遭到清除，Bootloader、Linux Kernel 與 Root Filesystem 都不存在。

此時，這台電腦顯然**無法正常開機**。但在許多嵌入式系統中，我們仍然可以透過 USB 連接另一台電腦，讓處理器接收新的韌體，甚至重新建立整個儲存裝置的內容。

這背後的關鍵機制之一，就是 **Recovery Mode（復原模式）**。

## 什麼是 Recovery Mode？

Recovery Mode 是系統為了進行韌體安裝、更新、診斷或故障復原，而設計的一種替代啟動模式。

正常開機的目標是讓系統提供原本設計的功能，而 Recovery Mode 的目標則是建立一個可以維護及恢復系統的執行環境。

根據實作層級，可以大致分為：

| 類型 | 實作方式 |
|---|---|
| BootROM Recovery | 由晶片內建的啟動程式提供 |
| Bootloader Recovery | 由仍可正常執行的 Bootloader 提供 |
| OS Recovery | 由獨立或替代的作業系統環境提供 |

這三種模式最大的差異，在於它們依賴哪些系統資源，以及當系統損壞時，還能恢復到什麼程度。

本文主要以 BootROM Recovery 為例，介紹其硬體與軟體的運作原理。

## 為什麼儲存裝置是空的，處理器仍然可以執行程式？

以許多現代 SoC（System on Chip）為例，晶片在出廠時，內部就已經存在一段由晶片製造商設計好的啟動程式，稱為 **BootROM**。

不同於後續安裝的作業系統與韌體，BootROM 儲存在晶片內部的唯讀記憶體中，不會因為重新格式化或清除系統儲存裝置而消失。

當晶片上電並完成基本的硬體啟動程序後，BootROM 便可以開始執行。它的主要任務不是提供完整的系統功能，而是決定接下來應該從哪裡取得程式，以及如何啟動下一個階段。

在正常情況下，BootROM 會從指定的儲存裝置取得開機韌體；而在支援 ROM-based Recovery 的晶片中，BootROM 也可能透過 USB 等通訊介面，等待外部電腦提供新的程式。

```mermaid
flowchart TD
    A([Power On / Reset]) --> B["BootROM<br/>晶片內建的啟動程式"]
    B --> C{"Boot Mode<br/>選擇啟動模式"}

    C -->|Normal Boot| D["Storage<br/>從儲存裝置取得韌體"]
    C -->|Recovery Mode| E["Host PC<br/>從外部電腦接收程式"]

    D --> F["Bootloader"]
    E --> G["Recovery Firmware"]

    F --> H["Operating System<br/>正常啟動系統"]
    G --> I["Recovery Environment<br/>建立系統復原環境"]
```

*Figure 1. Normal Boot vs. ROM-based Recovery Mode.*

因此，即使系統儲存裝置完全沒有任何資料，只要必要的硬體仍能正常運作，且晶片支援對應的復原機制，系統便有機會透過另一條啟動路徑重新安裝韌體。

## 晶片如何知道自己應該進入哪一種開機模式？

如果曾經使用過 STM32 或 ESP32 開發板，可能會注意到板子上有一個標示為 BOOT 的按鈕，或是用來切換開機模式的 Jumper。

這些元件背後的設計，就是 **Boot Strapping（啟動配置機制）**。

### Boot Strap Pins

許多 MCU（Microcontroller Unit）與 SoC 都提供特定的硬體腳位，稱為 Boot Strap Pins。

晶片會在上電或特定的 Reset 階段讀取這些腳位的電位，並根據讀取結果決定接下來的啟動方式。

這就像在晶片開始執行系統韌體之前，先告訴它這次應該從哪裡取得程式。

根據不同的晶片設計，啟動方式可能包含：

- 從 eMMC、UFS 或 NOR Flash 啟動。
- 從 SD Card 啟動。
- 透過 USB 或 UART 接收外部程式。

為了讓晶片在一般情況下能夠正常開機，硬體工程師通常會透過 Pull-up（上拉）或 Pull-down（下拉）電阻，為這些腳位設定預設電位。

當需要改變啟動模式時，則可以透過按鈕、Jumper 或其他控制電路改變腳位的狀態。

### 常見的 Boot Strap Pin 設計

這種設計並不是車用 SoC 所獨有，在常見的微控制器中也廣泛存在。

| 晶片或平台 | 啟動配置腳位 | 替代啟動模式 |
|---|---|---|
| STM32F103 | BOOT0、BOOT1 | System Memory Boot |
| ESP32 | GPIO0、GPIO2 | Download Mode |
| NXP i.MX RT1050 | BOOT_MODE[1:0] | Serial Downloader |
| NVIDIA Jetson Orin | Force Recovery Pin | Force Recovery Mode |

不同晶片使用的腳位名稱、電位組合及通訊方式有所不同，部分晶片也會搭配內部配置或安全設定決定啟動方式。

### 以 STM32F103 為例

![STM32 BOOT0 Pin](../assets/images/boot-security/recovery-mode/STM32-Boot0-Pin.webp)

*Figure 2. STM32 BOOT0 Pin.*

*Source: [DeepBlue Embedded](https://deepbluembedded.com/stm32-boot-modes-stm32-boot0-boot1-pins/).*

STM32F103 提供 BOOT0 與 BOOT1 腳位，用來選擇處理器的啟動來源。

在正常情況下，BOOT0 維持低電位（Low），晶片會從內部 Flash Memory 啟動，執行使用者安裝的韌體。

當 BOOT0 設為高電位（High）、BOOT1 維持低電位，並重新啟動晶片時，處理器便會改為從 System Memory 啟動，執行由 STMicroelectronics 在晶片出廠前預先寫入的 Bootloader。

此時，工程師可以透過支援的通訊介面重新燒錄韌體，而不需要依賴原本儲存在 Flash 中的使用者程式。

| BOOT0 | BOOT1 | 啟動來源 | 用途 |
|---|---|---|---|
| Low | 任意 | Main Flash Memory | 正常執行使用者韌體 |
| High | Low | System Memory | 執行原廠 Bootloader |
| High | High | Embedded SRAM | 執行 SRAM 中的程式 |

上述配置以 STM32F103 為例，不一定適用於其他 STM32 系列。

### 為什麼按下 Recovery Button 後，還需要重新啟動？

Recovery Pin 本身並不具備修復系統或燒錄韌體的能力，它只是一個提供啟動配置的硬體訊號。

由於晶片通常只會在特定的啟動階段讀取 Boot Strap Pins，因此當作業系統正在運作時，單純改變腳位的電位，通常不會立即改變系統的執行狀態。

工程師需要先設定 Recovery Pin 的狀態，再透過適當的 Reset 或重新上電，讓晶片重新讀取啟動配置，並選擇對應的啟動路徑。

```mermaid
flowchart TD
    A["設定 Boot Strap Pin"] --> B["Power On / Reset"]
    B --> C["晶片讀取啟動配置"]
    C --> D{"Boot Mode"}
    D -->|Normal| E["正常開機"]
    D -->|Recovery| F["進入復原環境"]
```

*Figure 3. Boot Strap and Boot Mode Selection.*

從硬體與軟體的角度來看，Boot Strap Pins 提供啟動模式的選擇條件，而晶片內部的啟動邏輯與程式則負責執行對應的啟動流程。

這種設計的價值，在於工程師可以不依賴原本的使用者韌體，就能改變晶片的啟動方式。

## 進入 Recovery Mode 後，系統如何被修復？

進入 Recovery Mode 並不代表系統已經開始修復，而是代表系統進入了可以進行維護的執行環境。

以支援 USB ROM Recovery 的高階 SoC 為例，外部電腦（Host PC）可以透過晶片供應商提供的燒錄工具，將復原程式傳送至目標裝置（Target Device）。

由於 BootROM 的功能通常較為有限，部分平台會先將一段小型的 Recovery Firmware 載入記憶體中執行，再由這段程式初始化儲存裝置，並執行後續的韌體燒錄工作。

整個過程不需要原本儲存在系統中的作業系統正常運作。

```mermaid
sequenceDiagram
    participant Host as Host PC
    participant Target as Target Device
    participant Storage as Storage

    Note over Target: Enter Recovery Mode

    Host->>Target: Establish Communication
    Host->>Target: Download Recovery Firmware

    Note over Target: Execute Recovery Firmware
    Note over Target: Initialize Storage

    Host->>Target: Transfer Firmware Image
    Target->>Storage: Write Firmware
    Target->>Storage: Verify Written Data
    Target-->>Host: Flashing Result

    Note over Target: Reset and Normal Boot
```

*Figure 4. Simplified Recovery and Firmware Flashing Process.*

在這種架構下，Host PC 負責提供韌體與操作指令，而目標裝置上的 Recovery Firmware 則負責操作儲存裝置。

完成燒錄後，系統便可以解除復原條件並重新啟動，嘗試從重新建立的韌體進入正常開機流程。

## Recovery Mode 可以修復所有問題嗎？

Recovery Mode 主要提供的是系統維護與韌體復原能力，而不是修復所有硬體故障的能力。

| 故障情況 | Recovery Mode 的作用 |
|---|---|
| Bootloader 損壞 | 若具備獨立復原路徑，可能重新燒錄 |
| 作業系統損壞 | 可能重新安裝系統 |
| 儲存裝置資料遭到清除 | 若支援初始燒錄，可能重新建立內容 |
| 儲存晶片物理損壞 | 無法透過重新燒錄修復 |
| 晶片供電或時脈異常 | 可能無法進入復原模式 |

因此，能夠進入 Recovery Mode，並不代表整個硬體系統都正常。

此外，如果晶片已經啟用了 Secure Boot 等安全機制，復原過程仍可能受到韌體簽章驗證及存取權限的限制。

**Recovery Mode 提供的是另一條啟動路徑，而不是繞過系統安全機制的方式。**

## Recovery Mode 的設計價值

從系統架構的角度來看，Recovery Mode 的核心是降低系統對正常開機路徑的依賴。

如果修復系統的程式，本身也依賴已經損壞的系統才能執行，那麼系統便可能陷入無法恢復的狀態。

這也是為什麼工程師會利用 BootROM、替代啟動韌體或其他相對獨立的復原環境，讓系統在正常開機路徑失效時，仍然保有維護能力。NIST SP 800-193 將平台韌體的韌性（Firmware Resiliency）建立在三個重要能力之上：

- Protection：防止韌體遭到未授權修改。
- Detection：偵測韌體的異常或未授權變更。
- Recovery：將韌體恢復至可信任的狀態。

一個可靠的系統，不只需要知道如何正常開機，也需要在正常開機路徑失效時，保有重新建立系統的能力。

**這就是 Recovery Mode 在硬體與軟體設計上的重要價值。**

## References

1. [STMicroelectronics — RM0008 Reference Manual, Boot Configuration](https://www.st.com/resource/en/reference_manual/rm0008-.pdf)
2. [STMicroelectronics — AN2606: STM32 System Memory Boot Mode](https://www.st.com/resource/en/application_note/an2606-stm32microcontroller-system-memory-boot-mode-stmicroelectronics.pdf)
3. [Espressif — ESP32 Boot Mode Selection](https://docs.espressif.com/projects/esptool/en/latest/esp32/advanced-topics/boot-mode-selection.html)
4. [NXP — Run Serial Downloader on i.MX RT1050](https://community.nxp.com/t5/i-MX-RT-Crossover-MCUs/Run-Serial-Downloader-on-i-MX-RT-1050/td-p/1047084)
5. [NVIDIA — Jetson Orin Series Boot Flow](https://docs.nvidia.com/jetson/archives/r39.2/DeveloperGuide/AR/BootArchitecture/JetsonOrinSeriesBootFlow.html)
6. [NVIDIA — Advanced Flashing Features](https://docs.nvidia.com/jetson/archives/r39.2.2/DeveloperGuide/SD/FlashingSupport/AdvancedFlashing.html)
7. [NVIDIA — Secure Boot](https://docs.nvidia.com/jetson/archives/r36.4/DeveloperGuide/SD/Security/SecureBoot.html)
8. [U-Boot — Device Firmware Upgrade](https://docs.u-boot.org/en/latest/usage/dfu.html)
9. [Android Open Source Project — Recovery Images](https://source.android.com/docs/core/architecture/bootloader/recovery-images)
10. [NIST SP 800-193 — Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)

---

Automotive Bits — Understanding automotive technology, one concept at a time.
