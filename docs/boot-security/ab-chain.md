# 如果汽車 OTA 更新到一半突然斷電，會怎樣？

以前，汽車要更新軟體，通常得回到原廠，讓技師透過診斷設備進行更新。現在，有了 OTA（Over-the-Air），汽車也能像手機一樣，直接透過網路取得新的軟體。

想像一下，車子停在家裡進行更新，進度才跑到一半，12V 電瓶就突然沒電了。等到電源恢復後，車子還能正常啟動嗎？

## 為什麼韌體更新怕斷電？

車用電腦（ECU，Electronic Control Unit）的韌體通常儲存在 NOR Flash、eMMC 或 UFS 等非揮發性記憶體中。更新時，系統可能需要先清除舊內容，再寫入新韌體。

假設只有一份可開機的韌體，而且更新時直接覆蓋它，一旦寫到一半突然斷電，就可能連原本能正常運作的版本也失去了。這時 ECU 可能無法開機，需要透過救援機制重新燒錄。

```mermaid
flowchart TD
    A["原本的韌體 v1.0"] --> B["清除原有韌體"]
    B --> C["寫入新韌體 v2.0"]
    C --> D{"寫入是否完成？"}
    D -->|完成並驗證成功| E["嘗試以 v2.0 開機"]
    D -->|中途斷電| F["韌體可能不完整"]
    F --> G["可能無法正常開機，需要救援"]
```

*Figure 1：單一韌體映像直接覆寫時的斷電風險。*

## 如果保留兩份韌體呢？

一種常見的解法是 A/B Update。以雙 Slot（儲存區域）架構為例，更新時先保留目前可用的韌體，將新版本寫到另一個 Slot，等寫入與驗證完成後再切換開機目標。

假設一台車載娛樂系統正在使用 Slot A 的 v1.0，準備透過 OTA 升級到 v2.0：

| 更新階段 | Slot A | Slot B | 此時斷電的可能結果 |
| --- | --- | --- | --- |
| 下載更新檔 | v1.0（使用中） | 未更新 | 仍以 v1.0 開機 |
| 寫入新韌體 | v1.0（使用中） | v2.0（未寫完） | 仍以 v1.0 開機 |
| 寫入及驗證完成 | v1.0（使用中） | v2.0（待切換） | 可保留 v1.0 或繼續更新 |
| 切換後試開機 | v1.0（備援） | v2.0（試用） | 依開機狀態重試或回退 |
| 健康檢查成功 | v1.0（舊版本） | v2.0（已確認） | 正常以 v2.0 開機 |

以上是假設開機資訊可抵抗斷電、舊版本仍可使用的簡化案例，並非特定車款的實測結果。

```mermaid
flowchart TD
    A["Slot A：v1.0 正常運作"] --> B["下載 v2.0 並寫入 Slot B"]
    B --> C{"寫入與驗證成功？"}
    C -->|否／寫入中斷| R["保留 Slot A：v1.0"]
    C -->|是| D["記錄待確認狀態，切換至 Slot B"]
    D --> E["重新開機，試用 v2.0"]
    E --> F{"啟動與健康檢查成功？"}
    F -->|是| G["確認 Slot B：v2.0"]
    F -->|否，重試耗盡或判定失敗| H["Fallback：切回 Slot A"]
    H --> R
    R --> I["恢復 v1.0，後續可重新更新"]
```

*Figure 2：具備試開機及回退機制的 A/B Update 示意流程。*

## 實際案例：Nissan 如何進行 OTA 更新？

Nissan 在 2024 年發布的《Nissan Technical Review No.90》中提到，ARIYA 有 33 個支援 OTA 更新的 ECU，SERENA（C28）則有 22 個，涵蓋車載娛樂、駕駛輔助、底盤、車身電裝與動力系統。

Nissan 採用 Dual-bank Memory（雙 Bank 記憶體）架構，讓 ECU 一邊執行原本的軟體，一邊將新版本寫入另一個記憶體區域。這樣一來，車輛在行駛時也能準備更新，不必等到停車才開始處理所有資料。
真正需要停車的是啟用新版本（Activation）的階段，因為切換軟體需要重新啟動目標 ECU，相關功能可能暫時無法使用。

![Nissan Ariya](../assets/images/boot-security/ab-chain/nissan_ariya.jpg)
*Figure 3. Nissan Ariya*
*Source: [Car Stuff](https://www.carstuff.com.tw/car-news/item/32124-nissan-ariya-suv.html).*

新版本首次啟動時，Gateway ECU（閘道控制器）與目標 ECU 會確認版本是否正確。如果版本驗證失敗，系統便重新啟用先前保留的軟體，也就是 Rollback（版本回復）。

換句話說，雙 Bank 設計除了提供回復舊版本的機會，也能縮短車輛因更新而無法使用的時間。

以上為 Nissan 公開的雙 Bank 更新機制，並不代表整條 Boot Chain 都有 A/B 備援，也不代表任何斷電情境都能成功回復。

## 有了 A/B 機制就不怕斷電了嗎？

不一定。除了多一份韌體所需的儲存空間，系統還得*可靠地記錄開機目標、判斷新版本是否正常*，並在必要時回退。如果共用的 Bootloader 或儲存裝置損壞，兩份韌體仍可能都無法啟動。
汽車還有多台 ECU，單一 ECU 能回退，不代表整車的軟體版本一定相容。實際上也有不採用 A/B、而是透過獨立救援環境重新更新的設計。因此，車主仍應遵循車廠的更新及供電要求。

## Key Takeaway

OTA 更新的可靠性，不只在於能不能成功寫入新韌體，更在於更新失敗後，系統是否還有一條可以恢復運作的路。

## References

1. [Nissan Technical Review No.90 (2024) — Software update](https://www.nissan-global.com/EN/TECHNICALREVIEW/PDF/NISSAN_TECHINICAL_REVIEW_90_En_ALL.pdf#page=95)：印刷頁碼 91–96，包含 Dual-bank Memory、Activation 與 Rollback 的量產案例。
2. [Android Open Source Project — A/B (seamless) system updates](https://source.android.com/docs/core/ota/ab)：傳統 A/B Slot 更新與開機狀態管理。
3. [MCUboot — Bootloader Design](https://docs.mcuboot.com/design.html)：微控制器的韌體映像管理、試開機與回退設計。
