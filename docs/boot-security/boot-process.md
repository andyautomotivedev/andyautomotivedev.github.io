# 按下汽車啟動鍵後，車用電腦發生了什麼事？

*What Happens Inside an Automotive Computer When You Start a Car?*

## 1. 前言 Introduction

對於大部分駕駛而言，啟動汽車是一個非常簡單的動作。

轉動鑰匙或按下 Start Button，儀表板亮起、引擎發動、中控螢幕開始運作，車輛便準備出發。

然而，在這短短的幾秒鐘內，車輛內部的電子控制單元（Electronic Control Unit, ECU）可能正在執行大量的硬體初始化、韌體驗證、作業系統啟動及通訊程序。

隨著汽車逐漸電子化，車用電腦已經不只是負責控制引擎，也參與了許多重要功能：

- 動力系統控制
- 煞車與轉向系統
- 先進駕駛輔助系統（ADAS）
- 車載資訊娛樂系統（IVI）
- 車輛網路與診斷
- 電源與能源管理

一台現代汽車，本質上可以被視為由多個嵌入式系統所組成的分散式運算系統。

本篇文章將從 Embedded System 的角度，介紹一台典型的高階車用電腦如何從上電逐步進入正常運作狀態。

## 2. 車用電腦的基本組成

在了解開機流程之前，我們需要先理解車用電腦內部有哪些元件。

一台具備高階運算能力的 ECU，通常可能包含以下硬體：

| Component | Description |
| --- | --- |
| MCU | 微控制器，負責即時控制、監控或電源管理 |
| SoC | 系統單晶片，負責較複雜的運算與應用程式 |
| PMIC | 電源管理積體電路 |
| DDR | 系統運作時使用的揮發性記憶體 |
| NOR Flash | 儲存開機韌體或其他程式資料 |
| eMMC / UFS | 儲存作業系統、應用程式及資料 |
| CAN Transceiver | 提供 CAN Bus 的實體層通訊 |
| Ethernet PHY | 提供 Ethernet 的實體層通訊 |

以下是一個簡化的車用電腦硬體架構：

```mermaid
flowchart TD
    BAT[Vehicle Battery] --> PMIC[Power Management]
    PMIC --> MCU[MCU]
    PMIC --> SOC[SoC]

    MCU <-->|Communication| SOC
    MCU <--> CAN[CAN Transceiver]

    SOC <--> DDR[DDR Memory]
    SOC <--> NOR[NOR Flash]
    SOC <--> STORAGE[eMMC / UFS]
    SOC <--> ETH[Ethernet PHY]

    CAN <--> NETWORK[Vehicle Network]
    ETH <--> NETWORK
```

*Figure 1. Simplified Automotive Computer Architecture*

實際的 ECU 架構會依照功能、晶片平台、成本與功能安全需求而有所不同。

例如，簡單的車身控制器可能只需要一顆 MCU，而高階 ADAS Domain Controller 則可能包含多顆處理器及獨立的安全控制單元。

## 3. 車用電腦的開機流程 Boot Sequence

一般而言，具備作業系統的高階車用電腦，其冷開機（Cold Boot）流程可以簡化為以下階段：

```mermaid
flowchart TD
    A[Vehicle Start Request] --> B[Power Management]
    B --> C[Power Sequence]
    C --> D[BootROM]
    D --> E[Early Bootloader]
    E --> F[Hardware Initialization]
    F --> G[OS Loader]
    G --> H[Operating System]
    H --> I[System Services]
    I --> J[Vehicle Application]
    J --> K[System Ready]
```

*Figure 2. Typical Automotive Computer Cold Boot Sequence*

每個階段都有不同的責任，也存在不同的失敗原因。

### 3.1 電源管理 Power Management

汽車電瓶通常不會直接將電壓供應給所有處理器。

車用電腦必須透過電源管理電路，將車輛電源轉換成不同硬體元件所需要的工作電壓。

例如：

- CPU Core Voltage
- SoC Voltage
- DDR Voltage
- I/O Voltage
- Peripheral Voltage

這些電壓可能具有特定的啟動順序，稱為 Power Sequence。

在某些車用電腦架構中，低功耗 MCU 會先接收到車輛的 Wake-up Request，再控制主 SoC 的電源與 Reset 訊號。

```mermaid
sequenceDiagram
    participant V as Vehicle
    participant M as MCU
    participant P as PMIC
    participant S as SoC

    V->>M: Wake-up Request
    M->>P: Enable Power
    P->>S: Supply Power Rails
    P-->>M: Power Good
    M->>S: Release Reset
    S->>S: Execute BootROM
```

*Figure 3. Example Power-on Sequence*

如果電源電壓、時序或 Reset 訊號不符合要求，處理器可能連第一行程式碼都無法正常執行。

因此，車用電腦無法開機，不一定代表軟體出了問題。

### 3.2 BootROM：處理器的第一個啟動程式

當處理器解除 Reset 後，通常會從晶片內部預先定義的啟動位置開始執行程式。

許多 SoC 會使用內建的 BootROM 作為初始啟動程式。

BootROM 通常由晶片廠商提供，並具有不可任意修改的特性。

其主要工作可能包含：

- 初始化必要的硬體資源。
- 確認 Boot Device。
- 讀取硬體啟動設定。
- 載入下一階段 Bootloader。
- 執行初始韌體驗證。
- 判斷是否進入 Recovery Mode。

這個階段的資源通常相當有限，因此 BootROM 不會負責所有硬體初始化，而是將更複雜的工作交給後續 Bootloader。

### 3.3 Bootloader：建立系統運作環境

Bootloader 可以理解為作業系統啟動前的準備程式。

在高階 SoC 平台上，Bootloader 通常不是單一程式，而是由多個 Boot Stage 所組成。

不同階段可能負責：

- Clock Initialization
- DDR Initialization
- Storage Initialization
- Security Configuration
- Device Configuration
- Kernel Loading

以 U-Boot 為例，可以依照平台需求將開機流程拆分為 SPL、U-Boot Proper 等不同階段。

為什麼需要這麼多階段？

因為處理器剛上電時，外部 DDR 可能尚未完成初始化，早期程式只能使用容量較小的內部記憶體。

必須先建立基本硬體環境，才能執行更大型的韌體及作業系統。

## 4. Secure Boot：為什麼不是任何韌體都能執行？

車用電腦除了必須正常開機，也需要確認正在執行的韌體是可信任的。

假設任何人都可以任意修改車用電腦的韌體，便可能影響車輛的控制功能及系統安全。

因此，許多車用運算平台會導入 Secure Boot 機制。

Secure Boot 的核心概念，是建立一條信任鏈（Chain of Trust）。

由初始可信任的程式驗證下一階段韌體，後續階段再依照系統安全設計繼續驗證。

```mermaid
flowchart TD
    A[Hardware Root of Trust] --> B[BootROM]
    B --> C{Verify Bootloader}
    C -->|PASS| D[Execute Bootloader]
    C -->|FAIL| X[Reject Image]
    D --> E{Verify Next Stage}
    E -->|PASS| F[Execute Next Stage]
    E -->|FAIL| X
    F --> G[Trusted Boot Environment]
```

*Figure 4. Simplified Secure Boot Chain of Trust*

韌體驗證可能使用以下技術：

- Cryptographic Hash
- Digital Signature
- Public Key Cryptography
- Hardware Root of Trust
- Fuse / OTP Memory

在某些晶片平台中，Fuse 或 OTP Memory 可以用來儲存金鑰雜湊值、安全啟動設定或其他安全資訊。

這也是為什麼部分車用電腦完成安全設定後，不能像一般開發板一樣任意修改及燒錄韌體。

值得注意的是，Secure Boot 的目的主要是驗證韌體的完整性與授權來源，並不代表韌體內容一定經過加密，也不代表韌體本身不存在程式錯誤。

Secure Boot 與 Firmware Encryption 是不同的概念。

## 5. 作業系統啟動 Operating System

當 Bootloader 完成必要的硬體初始化後，系統便可以開始載入作業系統。

常見的車用軟體執行環境包括：

| Environment | Application |
| --- | --- |
| Bare-metal | 簡單且直接的硬體控制 |
| RTOS | 具有即時性需求的控制系統 |
| Embedded Linux | 複雜的車載服務與運算應用 |
| QNX | 車載嵌入式與即時系統 |
| Hypervisor | 隔離並管理多個作業系統 |

並不是每一台 ECU 都需要 Linux，也不是每一台車用電腦都需要 Hypervisor。

作業系統的選擇取決於 ECU 的功能、安全需求、運算能力及即時性要求。

在某些高階車用電腦中，可以透過 Hypervisor 在同一顆 SoC 上執行多個彼此隔離的作業系統。

```mermaid
flowchart TD
    HW[SoC Hardware] --> HV[Hypervisor]

    HV --> OS1[Guest OS A]
    HV --> OS2[Guest OS B]
    HV --> OS3[Guest OS C]

    OS1 --> APP1[Vehicle Services]
    OS2 --> APP2[ADAS Application]
    OS3 --> APP3[Other Applications]
```

*Figure 5. Example Virtualized Automotive Computing Architecture*

透過適當的虛擬化及資源隔離設計，系統可以降低不同軟體功能之間互相干擾的風險。

## 6. 車載服務與通訊初始化

作業系統成功啟動，不代表車用電腦已經可以提供完整功能。

系統仍可能需要完成：

- Device Driver Initialization
- CAN Communication
- Ethernet Communication
- Diagnostic Services
- Inter-processor Communication
- Application Initialization
- System Health Monitoring

由於汽車是由多個 ECU 組成的系統，因此單一 ECU 的正常開機，並不代表整台車已經準備完成。

不同控制單元之間可能需要交換狀態資訊、確認通訊是否建立，以及等待相關功能進入 Ready State。

這也是車用電腦與一般個人電腦在系統整合上的重要差異之一。

## 7. 車用電腦每次啟動都需要重新開機嗎？

答案是不一定。

為了降低啟動時間及能源消耗，部分車用電腦會支援不同的 Power State。

例如：

| Power State | Description |
| --- | --- |
| Cold Boot | 從關機狀態重新初始化系統 |
| Warm Reset | 在未完全斷電的情況下重新啟動 |
| Suspend | 進入低功耗狀態 |
| Resume | 從低功耗狀態恢復運作 |

```mermaid
stateDiagram-v2
    [*] --> Off

    Off --> Booting: Power On
    Booting --> Running: Boot Complete

    Running --> Suspend: Sleep Request
    Suspend --> Running: Wake-up

    Running --> Booting: Warm Reset
    Running --> Off: Shutdown
```

*Figure 6. Simplified Automotive Computer Power State*

Suspend / Resume 與 Cold Boot 的差別，在於系統可能保留部分記憶體內容及硬體狀態，因此不需要重新執行完整的開機流程。

不過，這也增加了電源管理、硬體狀態恢復及系統驗證的複雜度。

一台可以正常 Cold Boot 的車用電腦，不一定能夠正常完成 Suspend / Resume。

## 8. 如果車用電腦無法開機，可能是哪裡出了問題？

從工程師的角度來看，Boot Failure 並不是一個足夠明確的問題描述。

首先需要確認系統在哪一個 Boot Stage 停止運作。

| Boot Stage | Possible Failure |
| --- | --- |
| Power Management | 電壓異常、Power Sequence 錯誤 |
| BootROM | Boot Device 無法讀取、啟動設定異常 |
| Secure Boot | Signature Verification Failure |
| Bootloader | DDR Initialization Failure |
| Storage | Flash Memory Read Error |
| Kernel | Kernel Panic、Driver Initialization Failure |
| User Space | Service Initialization Failure |
| Vehicle Communication | CAN 或 Ethernet 通訊異常 |

工程師可能會透過不同工具取得系統資訊：

- UART Console
- Oscilloscope
- Power Supply Current Measurement
- JTAG Debugger
- System Log
- CAN / Ethernet Analyzer

一般的問題分析流程可以簡化如下：

```mermaid
flowchart TD
    A[ECU Boot Failure] --> B{Power Sequence Normal?}

    B -->|No| C[Check Power and Reset]
    B -->|Yes| D{Early Boot Evidence?}

    D -->|No| E[Check Clock, Reset and Boot Device]
    D -->|Yes| F{Firmware Verification Passed?}

    F -->|No| G[Check Firmware and Security Configuration]
    F -->|Yes| H{Operating System Started?}

    H -->|No| I[Check Bootloader, Kernel and Storage]
    H -->|Yes| J{Application Ready?}

    J -->|No| K[Check Services and Communication]
    J -->|Yes| L[Check System-level Integration]
```

*Figure 7. Simplified ECU Boot Failure Analysis*

這張流程圖是一種通用的問題分析思路，而不是適用於所有 ECU 的固定除錯順序。實際分析仍需要考量硬體架構、可用的 Debug Interface 及系統設計。

工程除錯的重點，不只是找到哪一個功能沒有正常運作，而是找出系統從哪一個階段開始偏離預期行為。

## 9. 為什麼車用電腦的開機設計如此複雜？

除了運算效能之外，車用電腦還需要考量許多系統需求：

- Reliability — 可靠度
- Availability — 可用性
- Functional Safety — 功能安全
- Cybersecurity — 網路與資訊安全
- Real-time Performance — 即時性
- Power Consumption — 電力消耗
- Maintainability — 維護性

這些需求之間並不總是互相一致。

增加韌體驗證可能帶來額外的開機時間；增加低功耗模式可能提高系統驗證的複雜度；增加備援機制則可能需要更多儲存空間與硬體資源。

因此，車用電腦的設計並不是單純追求最高效能，而是在安全、可靠度、成本、功耗及系統複雜度之間取得平衡。

## 10. 結語 Conclusion

下一次按下汽車啟動鍵時，可以試著從另一個角度理解這個動作。

在儀表板亮起、中控螢幕顯示及車輛準備行駛之前，背後可能已經完成了許多電源管理、韌體驗證、硬體初始化及軟體通訊程序。

現代汽車不再只是由引擎、變速箱與底盤所組成的機械產品。

它也是一套結合機械工程、電子工程及嵌入式軟體的複雜系統。理解車用電腦如何開機，是理解現代汽車電子技術的重要起點。

---

## References

1. [Arm Automotive Reference Software Stack — Boot Process](https://arm-auto-solutions.docs.arm.com/en/v1.0/design/boot_process.html)
2. [U-Boot Documentation — Booting from TPL/SPL](https://docs.u-boot.org/en/latest/usage/spl_boot.html)
3. [Trusted Firmware-A — Trusted Board Boot](https://tf-a.docs.trustedfirmware.org/en/lts-v2.8.51/design/trusted-board-boot.html)
4. [Linux Kernel Documentation — System Suspend and Device Interrupts](https://www.kernel.org/doc/html/latest/power/suspend-and-interrupts.html)

---

*Automotive Bits — Understanding the technology behind modern vehicles.*

*本文以公開技術資料及通用工程原理為基礎，所有架構圖均為簡化示意，不代表任何特定車廠或產品的實際設計。*
