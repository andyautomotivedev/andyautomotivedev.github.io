(function(root){
const sources=['OEM / Software Integration','Factory / Production Engineering','Factory / MTP','System Integration','DVT / Reliability'];
const criteria=['正常冷開機；Linux 可用','20 次讀取皆成功；0 timeout','eth0 UP；測試站可連通','5 次休眠喚醒皆完成','10 次冷開機皆通過；基本功能正常'];
const docs=[
{title:'AB-1000 Platform Overview',tags:'architecture SoC MCU PMIC UFS QSPI',body:'AB-1000 為虛構 ADAS 電腦，包含 Safety MCU、Application SoC、LPDDR、UFS、QSPI 與 Ethernet PHY。開機路徑：輸入電源 → PMIC → BootROM → Bootloader → Hypervisor → Linux。Linux 尚未啟動時應先分析 UART。'},
{title:'PSU & Board Bring-up Specification',tags:'power voltage current UVLO 12V',body:'本教學模型標稱 12 V；驗收設定 11.5–14.5 V，電流上限至少 3 A。低於 9 V 或限流低於 2.5 A 模擬啟動失敗。變更電壓、限流及 Boot Chain 前關閉輸出。規格僅適用虛擬 ECU。'},
{title:'Boot Chain & Firmware Recovery',tags:'boot A B flash checksum',body:'A/B Chain 可分別保存開機映像。切換前關閉 DUT，利用備援 Chain 驗證是否為單一映像問題。Firmware Flash Tool 支援指定 Chain 並校驗映像，需先關機。修復後回到原目標 Chain 執行完整測試。'},
{title:'Storage I/O Validation',tags:'ufs storage retry dmesg lsblk storage-test',body:'lsblk 顯示裝置枚舉，dmesg 查詢核心事件，storage-test 執行 20 次模擬讀取。單次成功不能排除 intermittent timeout。保存原始失敗紀錄，更新維護版後重跑測試比對。'},
{title:'Ethernet Connectivity Guide',tags:'eth0 ip link ip addr ethtool net-config ping',body:'先查 ip link、ip addr 與 ethtool eth0，再 ping 192.168.10.1。若介面被管理設定停用，net-config enable 可啟用且保存設定；重新開機驗證持久性。這些命令只操作虛擬 DUT。'},
{title:'Suspend / Resume Validation',tags:'power management sleep wake suspend resume',body:'Linux 正常開機後執行 suspend、resume，對照 UART 的 PM 事件與服務狀態。若恢復失敗，保留 Log，透過 Power Cycle 恢復控制，再比較維護版與原版本。'},
{title:'Production Test & RCA SOP',tags:'MTP RD Log test plan regression evidence',body:'收到 Issue → 重現 → 保存資料 → 比較正常板 → 提出假設 → 修復 → Regression → RCA。提交前確認故障證據、修復狀態、驗收 Test Plan 及至少一筆比較紀錄。不要把暫時 PASS 等同根因確認。'}
];
function meta(s){return s.work||(s.work={snapshots:[],notes:[],reviews:[]})}
function rd(s,E){return ['AB-1000 / '+E.cases[s.i].id,'Chain='+s.chain+' FW='+s.images[s.chain]+' Phase='+s.phase,...E.tests.map(t=>t+' : '+(s.results[t]===true?'PASS':s.results[t]===false?'FAIL':'NOT RUN'))]}
function capture(s,E,name){return {name,time:new Date().toISOString(),uart:[...s.uart],terminal:[...s.terminal],rd:rd(s,E),chain:s.chain,fw:s.images[s.chain],phase:s.phase,cycles:s.cycles}}
function reference(s,E){const n=E.fresh(s.i);n.voltage=12;n.limit=3;n.images.A='1.1.0';n.net=true;E.power(n);const cmd=['bootctl status','dmesg','storage-test','ip link','suspend'][s.i];E.cmd(n,cmd);if(s.i===4)E.cmd(n,'resume');E.runTests(n);return capture(n,E,'Golden Board · 模擬參考')}
function compare(a,b,filter='',only=false){const norm=x=>x.replace(/--- Cycle \d+ \/ Chain /,'--- Cycle # / Chain ').trim();const A=new Set(a.map(norm)),B=new Set(b.map(norm));const f=filter.toLowerCase();const make=(lines,other)=>lines.map((text,i)=>({text,line:i+1,different:!other.has(norm(text))})).filter(x=>(!only||x.different)&&x.text.toLowerCase().includes(f));return {left:make(a,B),right:make(b,A),leftOnly:a.filter(x=>!B.has(norm(x))).length,rightOnly:b.filter(x=>!A.has(norm(x))).length,errors:b.filter(x=>/ERROR|FAIL|TIMEOUT|unreachable/i.test(x)).length}}
function workflow(s,E){const m=meta(s);return [{name:'Received',ok:true},{name:'Reproduced',ok:s.evidence.includes('fault')},{name:'Evidence',ok:m.snapshots.length>0&&m.reviews.length>0},{name:'Repaired',ok:E.checks(s).slice(-2)[0].ok},{name:'Validated',ok:s.validated},{name:'Closed',ok:s.completed}]}
function report(s,E){const m=meta(s),c=E.cases[s.i];return ['# '+c.id+' '+c.title,'','Status: '+(s.completed?'CLOSED':'OPEN'),'Source: '+sources[s.i],'Priority: '+c.priority,'Root Cause: '+E.causes[s.chosen],'','## 客戶／工廠描述',c.desc,'','## Investigation',...m.notes.map(x=>'- '+x.time+' '+x.text),'','## Evidence',...m.snapshots.map(x=>'- '+x.name+' | '+x.time+' | Chain '+x.chain+' | '+x.phase),'','## Comparison',...m.reviews.map(x=>'- '+x.time+' '+x.text),'','## Validation',...rd(s,E),'','Fictional teaching model; no real customer data.'].join('\n')}
const api={sources,criteria,docs,meta,rd,capture,reference,compare,workflow,report};if(typeof module!=='undefined')module.exports=api;else root.W=api;
})(typeof window!=='undefined'?window:globalThis);
