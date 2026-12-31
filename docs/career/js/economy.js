// All monetary amounts are in fictional NT$10,000.
export function loan(price){
 const r=.024/12, debt=price*.8
 return {down:price*.2,debt,monthly:debt*r/(1-(1+r)**-360)}
}
export function settle(f,expense,invest){
 const before=f.cash
 const rate=[-.14,-.05,.03,.07,.12,.19][Math.floor(Math.random()*6)]
 f.fund*=1+rate
 for(let m=0;m<12;m++){
  const due=f.debt*1.002, paid=Math.min(f.monthly,due)
  f.debt=Math.max(0,due-paid)
  if(f.debt<1e-7)f.debt=f.monthly=0
  f.cash+=f.pay*.94+f.side-expense-paid
  f.pension+=f.pay*.06
 }
 const buy=invest?Math.max(0,f.cash)*.2:0
 f.cash-=buy;f.fund+=buy
 f.year++;f.pay*=1.019
 return {delta:f.cash-before,rate,buy}
}
