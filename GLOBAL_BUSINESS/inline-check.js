

const keys=['products','orders','customers','expenses'];let db={products:[],orders:[],customers:[],expenses:[],accounts:[],disputes:[],withdrawals:[],swaps:[],seller:{name:'',country:'BI',currency:'BIF',pay:'',delivery:''},settings:{name:'AI GLOBAL BUSINESS',phone:'',address:''}};
function load(){try{let x=JSON.parse(localStorage.getItem('aigb_data'));if(x)db={...db,...x,accounts:x.accounts||[],disputes:x.disputes||[],withdrawals:x.withdrawals||[],swaps:x.swaps||[],seller:x.seller||{name:'',country:'BI',currency:'BIF',pay:'',delivery:'',...(x.seller||{})}}}catch(e){}}
function save(){localStorage.setItem('aigb_data',JSON.stringify(db));refresh();if(document.getElementById('admin')&&!document.getElementById('admin').classList.contains('hidden'))renderAdmin();if(document.getElementById('ownerWallet')&&!document.getElementById('ownerWallet').classList.contains('hidden'))renderOwnerWallet();if(document.getElementById('sellerEarnings')&&!document.getElementById('sellerEarnings').classList.contains('hidden'))renderSellerEarnings();queueCloudSave()}
function money(n,currency){const code=currency||db.seller.currency||'BIF';return (Number(n)||0).toLocaleString('en-US')+' '+code}
function moneyByCurrency(items,valueKey){const totals={};items.forEach(x=>{const c=x.currency||db.seller.currency||'BIF';totals[c]=(totals[c]||0)+(Number(x[valueKey])||0)});return Object.keys(totals).sort().map(c=>money(totals[c],c)).join(' · ')||money(0)}
function show(id,btn){
 const page=document.getElementById(id);
 if(!page){console.warn('GLOBAL BUSINESS page not found:',id);return;}
 document.querySelectorAll('#dashboard,main>section').forEach(x=>x.classList.add('hidden'));
 page.classList.remove('hidden');
 document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));
 if(btn)btn.classList.add('active');
 if(id==='products'){
  sellerName.value=db.seller.name||'';sellerPay.value=db.seller.pay||'';sellerDelivery.value=db.seller.delivery||'';
  sellerCountry.value=(db.seller.country||'BI')+'|'+(db.seller.currency||'BIF');sellerCurrency.value=db.seller.currency||'BIF';renderProducts();
 }
 const renderers={orders:renderOrders,customers:renderCustomers,expenses:renderExpenses,accounts:renderAccounts,disputes:renderDisputes,admin:renderAdmin,ownerWallet:renderOwnerWallet,sellerEarnings:renderSellerEarnings,swap:renderSwap};
 if(renderers[id])renderers[id]();
 if(id==='settings'){bizname.value=db.settings.name||'';bizphone.value=db.settings.phone||'';bizaddress.value=db.settings.address||'';}
 refresh();window.scrollTo({top:0,behavior:'smooth'});
}
function setCurrency(){let v=sellerCountry.value.split('|');sellerCurrency.value=v[1]||'USD';}
function saveSeller(){db.seller={name:sellerName.value.trim(),country:sellerCountry.value.split('|')[0],currency:sellerCurrency.value,pay:sellerPay.value.trim(),delivery:sellerDelivery.value.trim()};save();alert('Seller information saved.');}
let editingProductId=null;
function resetProductForm(){editingProductId=null;pname.value=pprice.value=pcost.value=pdesc.value='';pstock.value=0;document.getElementById('saveProductButton').textContent='+ Publish Listing';document.getElementById('cancelProductEdit').classList.add('hidden');}
function editProduct(id){const p=db.products.find(x=>String(x.id)===String(id));if(!p)return;editingProductId=p.id;ptype.value=p.type||'Product';pname.value=p.name||'';pdesc.value=p.desc||'';pprice.value=p.price||0;pcost.value=p.cost||0;pstock.value=p.stock||0;pcategory.value=p.category||'Other';document.getElementById('saveProductButton').textContent='Save Listing Changes';document.getElementById('cancelProductEdit').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});}
function cancelProductEdit(){resetProductForm();}
async function addProduct(){let name=pname.value.trim(),price=+pprice.value,cost=+pcost.value,stock=+pstock.value;if(!name||price<=0){alert('Enter a product or service name and selling price.');return}const values={name,price,cost,stock,type:ptype.value,desc:pdesc.value.trim(),category:pcategory.value,seller:db.seller.name||'Seller',country:db.seller.country||'BI',currency:db.seller.currency||'BIF',payment:db.seller.pay||'',delivery:db.seller.delivery||'',active:true};if(editingProductId!==null){const i=db.products.findIndex(x=>String(x.id)===String(editingProductId));if(i<0){alert('This listing is no longer available in your workspace.');resetProductForm();return;}db.products[i]={...db.products[i],...values};}else{db.products.push({id:Date.now(),...values});}resetProductForm();save();renderProducts();if(cloudUser&&cloudReady)await publishMyListings();}
function renderProducts(q=''){let query=(q||'').toLowerCase();productList.innerHTML=db.products.filter(p=>(p.name+' '+(p.desc||'')+' '+(p.category||'')+' '+(p.country||'')).toLowerCase().includes(query)).map(p=>`<div class="item"><div><b>${esc(p.name)}</b> <span class="tag">${esc(p.type||'Product')}</span><div class="small">${esc(p.category||'Other')} · ${esc(p.country||'BI')} · ${money(p.price,p.currency||'BIF')} · Stock: ${p.stock}</div><div class="small">Seller: ${esc(p.seller||'Seller')} · Delivery: ${esc(p.delivery||'Seller arranges delivery')}</div>${p.desc?`<div class="small">${esc(p.desc)}</div>`:''}<div class="small">Payment goes directly to the seller. Commission 5%: ${money(p.price*.05,p.currency||'BIF')} · Seller keeps: ${money(p.price*.95,p.currency||'BIF')}</div></div><div class="row"><button type="button" class="secondary" onclick="editProduct(${p.id})">Edit</button><button type="button" class="secondary" onclick="del('products',${p.id})">Delete</button></div></div>`).join('')||'<div class="empty">No products listed yet. Sellers can add their own listings.</div>';oprod.innerHTML=db.products.map(p=>`<option value="${p.id}">${esc(p.name)} — ${money(p.price,p.currency||'BIF')} (stock ${p.stock})</option>`).join('')||'<option value="">Add a product first</option>';let total=db.orders.filter(o=>o.paid==='Paid').reduce((a,o)=>a+(o.amount||0)*.05,0);commissionSummary.textContent='Confirmed commission so far: '+money(total)+' (5% of paid sales).';}
function addCustomer(){let name=cname.value.trim();if(!name)return alert('Enter a name.');db.customers.push({id:Date.now(),name,phone:cphone.value,note:cnote.value});cname.value=cphone.value=cnote.value='';save();renderCustomers()}
function renderCustomers(){customerList.innerHTML=db.customers.map(c=>`<div class="item"><div><b>${esc(c.name)}</b><div class="small">${esc(c.phone)} ${esc(c.note)}</div></div><button type="button" class="secondary" onclick="del('customers',${c.id})">Delete</button></div>`).join('')||'<div class="empty">No customers yet.</div>';ocustomer.innerHTML='<option value="">No customer selected</option>'+db.customers.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}
function addOrder(){let p=db.products.find(x=>x.id==oprod.value),qty=+oqty.value;if(!p||qty<1)return alert('Select a product and quantity.');if(p.stock<qty)return alert('Insufficient stock.');p.stock-=qty;db.orders.unshift({id:Date.now(),product:p.name,qty,amount:p.price*qty,cost:p.cost*qty,customer:(db.customers.find(c=>c.id==ocustomer.value)||{}).name||'No name',paid:opaid.value,date:new Date().toLocaleDateString(),commission:p.price*qty*.05,commissionStatus:'Pending',seller:p.seller||db.seller.name,currency:p.currency||db.seller.currency||'BIF'});save();renderOrders()}
function renderOrders(){orderList.innerHTML=db.orders.map(o=>`<div class="item"><div><b>${esc(o.product)} × ${o.qty}</b><div class="small">${esc(o.customer)} · ${o.date} · ${o.paid} · Commission 5%: ${money(o.amount*.05,o.currency||'BIF')} · ${esc(o.commissionStatus||"Pending")}</div>${o.paid!=="Paid"?`<button type="button" class="secondary" onclick="confirmPaid(${o.id})">Confirm payment</button>`:""}</div><b>${money(o.amount,o.currency||'BIF')}</b></div>`).join('')||'<div class="empty">No orders have been recorded yet.</div>';renderProducts()}
function addExpense(){let name=ename.value.trim(),amount=+eamount.value;if(!name||amount<=0)return alert('Enter an expense description and amount.');db.expenses.unshift({id:Date.now(),name,amount,date:new Date().toLocaleDateString()});ename.value=eamount.value='';save();renderExpenses()}
function renderExpenses(){expenseList.innerHTML=db.expenses.map(e=>`<div class="item"><div><b>${esc(e.name)}</b><div class="small">${e.date}</div></div><b>${money(e.amount)}</b></div>`).join('')||'<div class="empty">No expenses recorded yet.</div>'}
async function del(k,id){if(!confirm('Are you sure you want to delete this?'))return;const item=(db[k]||[]).find(x=>x.id===id);if(k==='products'&&item?.marketplace_id){if(!supabaseClient||!cloudUser){alert('Sign in to the seller account before deleting a published marketplace listing.');return;}const {error}=await supabaseClient.from('gb_marketplace_listings').delete().eq('id',item.marketplace_id);if(error){alert('Could not remove the public listing: '+error.message);return;}}db[k]=db[k].filter(x=>x.id!==id);save();if(k==='products')renderProducts();if(k==='customers')renderCustomers();if(k==='products')await loadPublicListings();}
function refresh(){let paid=db.orders.filter(o=>o.paid==='Paid');let salesBy={};let profitBy={};paid.forEach(o=>{let c=o.currency||db.seller.currency||'BIF';salesBy[c]=(salesBy[c]||0)+(Number(o.amount)||0);profitBy[c]=(profitBy[c]||0)+(Number(o.amount)||0)-(Number(o.cost)||0)});db.expenses.forEach(e=>{let c=e.currency||db.seller.currency||'BIF';profitBy[c]=(profitBy[c]||0)-(Number(e.amount)||0)});salesTotal.textContent=Object.keys(salesBy).sort().map(c=>money(salesBy[c],c)).join(' · ')||money(0);productCount.textContent=db.products.length;orderCount.textContent=db.orders.length;profitTotal.textContent=Object.keys(profitBy).sort().map(c=>money(profitBy[c],c)).join(' · ')||money(0);recent.textContent=db.orders.length?`Latest order: ${db.orders[0].product} — ${money(db.orders[0].amount,db.orders[0].currency||'BIF')} (${db.orders[0].paid}).`:'No orders have been recorded yet.'}
function makeAd(){adtext.value=`📣 ${mproduct.value} iraboneka!\\n💰 Price: ${mprice.value}\\n📞 Twandikire: ${mcontact.value}\\nWelcome to AI GLOBAL BUSINESS!`}
function copyAd(){adtext.select();document.execCommand('copy');alert('Message copied.')}
function askAssistant(){let q=question.value.toLowerCase(),ans='Tangira wandika neza amafaranga yinjira n’asohoka buri musi. Raba products bigurwa cane, ugumize stock ihagije, kandi wirinde amadeni menshi.';if(q.includes('stock'))ans='Genzura stock buri musi. Andika products bisigaye bike, wongere ubigure imbere y’uko bihera.';if(q.includes('inyungu')||q.includes('profit'))ans='Bara inyungu: amafaranga yagurishijwe − igiciro co kugura products − amafaranga asohoka. Ntuvange amafaranga y’ishirahamwe n’ayo gukoresha ku giti cawe.';if(q.includes('wamamaza'))ans='Koresha amafoto meza, vuga igiciro, akarusho k’product n’uburyo abakiriya bashobora kugushikira.';answer.textContent=ans;answer.classList.remove('hidden')}
function saveSettings(){db.settings={name:bizname.value,phone:bizphone.value,address:bizaddress.value};save();alert('Information saved.')}
function backup(){let b=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='AI_GLOBAL_BUSINESS_backup.json';a.click();URL.revokeObjectURL(a.href)}
function restoreBackup(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{db={...db,...JSON.parse(r.result)};save();alert('Backup restored successfully.')}catch(x){alert('This is not a valid JSON backup file.')}};r.readAsText(f)}
function exportCSV(){let rows=[['Product','Quantity','Money','Payment Status'],...db.orders.map(o=>[o.product,o.qty,o.amount,o.paid])];let csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='AI_GLOBAL_BUSINESS_orders.csv';a.click()}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function registerAccount(){
 let name=accountName.value.trim(),email=accountEmail.value.trim();
 if(!name||!email)return alert('Enter your name and email.');
 if(db.accounts.some(a=>a.email.toLowerCase()===email.toLowerCase()))return alert('This email is already registered in this demo.');
 db.accounts.push({id:Date.now(),role:accountRole.value,name,email,country:accountCountry.value.trim(),phone:accountPhone.value.trim(),address:accountAddress.value.trim(),payment:accountPayment.value,walletType:accountWalletType.value,walletAddress:accountWalletAddress.value.trim(),swap:accountSwap.value,status:'Pending verification',date:new Date().toLocaleDateString()});
 accountName.value=accountEmail.value=accountCountry.value=accountPhone.value=accountAddress.value=accountWalletAddress.value='';accountPayment.value='';accountWalletType.value='';accountSwap.value='';
 save();renderAccounts();alert('Demo account created.');
}
function renderAccounts(){accountList.innerHTML=db.accounts.map(a=>`<div class="item"><div><b>${esc(a.name)}</b> <span class="tag">${esc(a.role)}</span><div class="small">${esc(a.email)} · ${esc(a.country)} · ${esc(a.phone)} · ${esc(a.status)}<br>Address: ${esc(a.address||'Not provided')}<br>Payment: ${esc(a.payment||'Not selected')}<br>Wallet: ${esc(a.walletType||'None')} ${a.walletAddress?'· '+esc(a.walletAddress):''}<br>Swap preference: ${esc(a.swap||'None')}</div></div></div>`).join('')||'<div class="empty">No accounts registered yet.</div>';}
function addDispute(){
 let details=disputeDetails.value.trim();if(!details)return alert('Enter dispute details.');
 db.disputes.unshift({id:Date.now(),order:disputeOrder.value.trim(),person:disputePerson.value.trim(),type:disputeType.value,details,status:'New',date:new Date().toLocaleDateString()});
 disputeOrder.value=disputePerson.value=disputeDetails.value='';save();renderDisputes();alert('Dispute submitted.');
}
function renderDisputes(){disputeList.innerHTML=db.disputes.map(d=>`<div class="item"><div><b>${esc(d.type)}</b><div class="small">Commande: ${esc(d.order)} · ${esc(d.person)} · ${d.date} · ${esc(d.status)}</div><div class="small">${esc(d.details)}</div></div><button type="button" class="secondary" onclick="closeDispute(${d.id})">Close</button></div>`).join('')||'<div class="empty">No disputes found.</div>';}
function closeDispute(id){let d=db.disputes.find(x=>x.id===id);if(d){d.status='Closed';save();renderDisputes();}}
function confirmPaid(id){let o=db.orders.find(x=>x.id===id);if(!o)return;o.paid='Paid';o.commissionStatus='Commission calculated — awaiting payment';save();renderOrders();}
function renderAdmin(){
 let paid=db.orders.filter(o=>o.paid==='Paid'),total=paid.reduce((s,o)=>s+(o.amount||0)*.05,0),due=paid.filter(o=>o.commissionStatus!=='Paid').reduce((s,o)=>s+(o.amount||0)*.05,0);
 adminUsers.textContent=db.accounts.length;adminDisputes.textContent=db.disputes.filter(d=>d.status!=='Closed').length;adminCommission.textContent=money(total);adminDue.textContent=money(due);
 adminLedger.innerHTML=paid.map(o=>`<div class="item"><div><b>${esc(o.product)}</b><div class="small">${esc(o.seller||'Seller')} · ${o.date} · 5%: ${money(o.amount*.05,o.currency||'BIF')} · ${esc(o.commissionStatus||'Pending')}</div></div><button type="button" class="secondary" onclick="markCommissionPaid(${o.id})">Mark Received</button></div>`).join('')||'<div class="empty">No commission recorded yet.</div>';
 adminAccountList.innerHTML=db.accounts.map(a=>`<div class="item"><div><b>${esc(a.name)}</b><div class="small">${esc(a.role)} · ${esc(a.email)} · ${esc(a.status)}</div></div></div>`).join('')||'<div class="empty">No users found.</div>';
}

function renderSellerEarnings(){
 const sellerName=(db.seller.name||'').trim();
 const mine=db.orders.filter(o=>(o.seller||db.seller.name||'').trim()===sellerName);
 const paid=mine.filter(o=>o.paid==='Paid');
 const pending=mine.filter(o=>o.paid!=='Paid');
 const totals={};
 paid.forEach(o=>{const c=o.currency||db.seller.currency||'BIF';totals[c]=(totals[c]||0)+(Number(o.amount)||0)});
 const salesText=Object.keys(totals).sort().map(c=>money(totals[c],c)).join(' · ')||money(0);
 const netText=Object.keys(totals).sort().map(c=>money(totals[c]*.95,c)).join(' · ')||money(0);
 sellerSalesTotal.textContent=salesText;
 sellerNetTotal.textContent=netText;
 sellerOrderCount.textContent=mine.length;
 sellerPendingCount.textContent=pending.length;
 sellerPaymentDetails.textContent=(db.seller.pay||'Add your payment method under Products → Seller Information')+' · '+(db.seller.delivery||'Add delivery / fulfilment details');
 sellerSalesHistory.innerHTML=mine.map(o=>`<div class="item"><div><b>${esc(o.product)} × ${o.qty}</b><div class="small">${esc(o.customer||'Customer')} · ${esc(o.date||'')} · ${esc(o.paid||'Pending')} · ${esc(o.currency||db.seller.currency||'BIF')}</div></div><b>${money(o.amount,o.currency)}</b></div>`).join('')||'<div class="empty">No sales have been recorded for this seller yet.</div>';
 sellerCommissionInfo.textContent='Confirmed sales: '+salesText+' | Estimated platform commission (5%): '+(Object.keys(totals).sort().map(c=>money(totals[c]*.05,c)).join(' · ')||money(0))+' | Your estimated share (95%): '+netText;
}
function renderOwnerWallet(){
 const paid=db.orders.filter(o=>o.paid==='Paid');
 const totals={};
 paid.forEach(o=>{
  const c=o.currency||db.seller.currency||'BIF';
  if(!totals[c])totals[c]={sales:0,earned:0,received:0};
  totals[c].sales+=(Number(o.amount)||0);
  totals[c].earned+=(Number(o.amount)||0)*0.05;
  if(o.commissionStatus==='Paid')totals[c].received+=(Number(o.amount)||0)*0.05;
 });
 const currencies=Object.keys(totals).sort();
 // Show every currency supported by the marketplace, not only currencies with sales.
 const supported=[...new Set([...Array.from(document.getElementById('sellerCurrency').options).map(o=>o.value),...currencies])].sort();
 const display=(key)=>currencies.map(c=>money(totals[c][key],c)).join(' · ')||money(0,db.seller.currency||'BIF');
 walletSales.textContent=display('sales');
 walletEarned.textContent=display('earned');
 walletReceived.textContent=display('received');
 const reserved={};
 (db.withdrawals||[]).filter(w=>['Requested','Processing'].includes(w.status)).forEach(w=>{
  reserved[w.currency]=(reserved[w.currency]||0)+(Number(w.amount)||0);
 });
 const available={};
 currencies.forEach(c=>available[c]=Math.max(0,totals[c].received-(reserved[c]||0)));
 walletAvailable.textContent=currencies.map(c=>money(available[c],c)).join(' · ')||money(0,db.seller.currency||'BIF');
 walletCurrencies.innerHTML=currencies.map(c=>
  `<div class="item"><b>${esc(c)}</b><span>Sales ${money(totals[c].sales,c)} · Earned ${money(totals[c].earned,c)} · Received ${money(totals[c].received,c)} · Available ${money(available[c],c)}</span></div>`
 ).join('')||'<div class="empty">No commission yet.</div>';
 withdrawCurrency.innerHTML=supported.map(c=>`<option value="${esc(c)}">${esc(c)} — ${money(available[c]||0,c)} available</option>`).join('');
 updateWithdrawalHint();
 withdrawalHistory.innerHTML=(db.withdrawals||[]).map(w=>
  `<div class="item"><div><b>${money(w.amount,w.currency)}</b><div class="small">${esc(w.method)} · ${esc(w.date)} · ${esc(w.status)}</div></div></div>`
 ).join('')||'<div class="empty">No withdrawal requests yet.</div>';
 walletLedger.innerHTML=paid.map(o=>
  `<div class="item"><div><b>${esc(o.product||'Sale')} × ${o.qty||1}</b><div class="small">${esc(o.date||'')} · Sales ${money(o.amount,o.currency||'BIF')} · 5% ${money((Number(o.amount)||0)*0.05,o.currency||'BIF')} · ${esc(o.commissionStatus||'Pending')}</div></div></div>`
 ).join('')||'<div class="empty">No confirmed sales yet.</div>';
}
function updateWithdrawalHint(){
 const currency=withdrawCurrency.value;
 if(!currency)return;
 const received=db.orders.filter(o=>o.paid==='Paid'&&(o.currency||db.seller.currency||'BIF')===currency&&o.commissionStatus==='Paid').reduce((s,o)=>s+(Number(o.amount)||0)*0.05,0);
 const reserved=(db.withdrawals||[]).filter(w=>w.currency===currency&&['Requested','Processing'].includes(w.status)).reduce((s,w)=>s+(Number(w.amount)||0),0);
 const available=Math.max(0,received-reserved);
 withdrawalHint.textContent='Available commission in '+currency+': '+money(available,currency)+(available>0?' — you can request up to this amount.':' — no withdrawable commission in this currency yet.');
}
function requestOwnerWithdrawal(){
 const currency=withdrawCurrency.value;
 const amount=Number(withdrawAmount.value);
 const method=withdrawMethod.value.trim();
 if(!Number.isFinite(amount)||amount<=0||!method)return alert('Enter a valid amount and receiving method.');
 const received=db.orders.filter(o=>o.paid==='Paid'&&(o.currency||db.seller.currency||'BIF')===currency&&o.commissionStatus==='Paid')
  .reduce((s,o)=>s+(Number(o.amount)||0)*0.05,0);
 const reserved=(db.withdrawals||[]).filter(w=>w.currency===currency&&['Requested','Processing'].includes(w.status))
  .reduce((s,w)=>s+(Number(w.amount)||0),0);
 const available=Math.max(0,received-reserved);
 if(amount>available)return alert('Insufficient available commission. Available: '+money(available,currency));
 db.withdrawals=db.withdrawals||[];
 db.withdrawals.unshift({id:Date.now(),amount,currency,method,status:'Requested',date:new Date().toLocaleString()});
 withdrawAmount.value='';
 save();
 renderOwnerWallet();
 alert('Withdrawal request saved. Admin must process it manually.');
}


const swapCurrencies=['BIF','KES','UGX','TZS','RWF','CDF','USD','EUR','GBP','CAD','NGN','ZAR','AED','INR','AUD','CHF','USDT'];
function renderSwap(){
 const opts=swapCurrencies.map(c=>`<option value="${c}">${c}</option>`).join('');
 swapFrom.innerHTML=opts;swapTo.innerHTML=opts;
 swapFrom.value='BIF';swapTo.value='USD';swapRate.value='';swapAmount.value='';swapAccount.value='';
 previewSwap();
 swapHistory.innerHTML=(db.swaps||[]).map(x=>`<div class="item"><div><b>${money(x.amount,x.from)} → ${money(x.result,x.to)}</b><div class="small">Rate: 1 ${esc(x.from)} = ${esc(String(x.rate))} ${esc(x.to)} · ${esc(x.account)} · ${esc(x.date)} · <b>${esc(x.status)}</b></div></div></div>`).join('')||'<div class="empty">No swap requests yet.</div>';
}
function previewSwap(){
 if(!document.getElementById('swapPreview'))return;
 const from=swapFrom.value,to=swapTo.value,amount=Number(swapAmount.value),rate=Number(swapRate.value);
 if(from===to){swapPreview.textContent='Choose two different currencies';swapRateInfo.textContent='Source and destination currencies must be different.';return;}
 if(amount>0&&rate>0){swapPreview.textContent=money(amount*rate,to);swapRateInfo.textContent='Calculation: '+money(amount,from)+' × '+rate+' = '+money(amount*rate,to)+'. Estimate only.';}
 else{swapPreview.textContent='—';swapRateInfo.textContent='Enter an amount and approved exchange rate.';}
}
function submitSwap(){
 const from=swapFrom.value,to=swapTo.value,amount=Number(swapAmount.value),rate=Number(swapRate.value),account=swapAccount.value.trim();
 if(from===to)return alert('Choose two different currencies.');
 if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(rate)||rate<=0||!account)return alert('Enter a valid amount, approved exchange rate, and receiving account.');
 db.swaps=db.swaps||[];db.swaps.unshift({id:Date.now(),from,to,amount,rate,result:amount*rate,account,status:'Pending Admin Approval',date:new Date().toLocaleString()});
 save();renderSwap();alert('Swap request recorded. It is pending admin approval; no money has been transferred.');
}

function markCommissionPaid(id){let o=db.orders.find(x=>x.id===id);if(o){o.commissionStatus='Paid';save();renderAdmin();}}


// Supabase connection: only the publishable key is used in browser code. Never put a secret/service-role key here.
const SUPABASE_URL='https://qjpxbgeltxzykvrfbkvj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_Xrjk0htiNDdFciBPda5hLA_CAO5KK7e';
let supabaseClient=null, cloudUser=null, cloudSaveTimer=null, cloudReady=false;
try{ if(window.supabase?.createClient) supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY); }catch(e){console.error(e)}
function cloudMessage(t){const el=document.getElementById('cloudStatus');if(el)el.textContent=t;}
async function cloudSignUp(){if(!supabaseClient)return cloudMessage('Supabase library could not load. Check internet connection.');const email=cloudEmail.value.trim(),password=cloudPassword.value;if(!email||password.length<8)return alert('Andika email na password ifise nibura inyuguti 8.');const {data,error}=await supabaseClient.auth.signUp({email,password});if(error)return alert(error.message);if(data.session){cloudUser=data.user;await loadCloudData();cloudMessage('Konti yawe yarafunguwe kandi ihujwe na Supabase.');}else cloudMessage('Reba email yawe wemeze konti, hanyuma winjire.');}
async function cloudSignIn(){if(!supabaseClient)return cloudMessage('Supabase ntiyashoboye gufunguka. Raba internet.');const email=cloudEmail.value.trim(),password=cloudPassword.value;if(!email||!password)return alert('Andika email na password.');const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});if(error)return alert(error.message);cloudUser=data.user;await loadCloudData();cloudMessage('Winjiye: '+cloudUser.email+' · amakuru yawe ari kuri cloud.');}
async function cloudSignOut(){if(!supabaseClient)return;const {error}=await supabaseClient.auth.signOut();if(error)return alert(error.message);cloudUser=null;cloudReady=false;cloudMessage('Wasohotse. Amakuru yo kuri telefone aguma muri browser gusa.');}
async function loadCloudData(){if(!cloudUser)return;cloudMessage('Turiko turazana amakuru yawe kuri Supabase…');const {data,error}=await supabaseClient.from('gb_workspaces').select('payload').eq('user_id',cloudUser.id).maybeSingle();if(error){cloudMessage('Supabase error: '+error.message+' — banza ukoreshe SQL setup.');return;}if(data?.payload){db={...db,...data.payload};localStorage.setItem('aigb_data',JSON.stringify(db));refresh();renderProducts();renderOrders();renderCustomers();renderExpenses();renderAccounts();renderDisputes();}else{await pushCloudData();}cloudReady=true;cloudMessage('Huza neza na Supabase: '+cloudUser.email);}
function queueCloudSave(){if(!cloudUser||!cloudReady)return;clearTimeout(cloudSaveTimer);cloudSaveTimer=setTimeout(pushCloudData,900);}
async function pushCloudData(){if(!cloudUser||!supabaseClient)return;const {error}=await supabaseClient.from('gb_workspaces').upsert({user_id:cloudUser.id,payload:db,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)cloudMessage('Ntivyashobotse kubika kuri cloud: '+error.message);else cloudMessage('Byabitswe kuri Supabase · '+cloudUser.email);}
async function loadPublicListings(){
 const box=document.getElementById('publicMarketplaceList'),status=document.getElementById('marketStatus');
 if(!box||!supabaseClient)return;
 box.innerHTML='<div class="empty">Loading worldwide listings…</div>';
 const {data,error}=await supabaseClient.from('gb_marketplace_listings').select('id,name,description,category,item_type,price,currency,stock,country,seller_name,delivery_method,created_at').eq('is_active',true).order('created_at',{ascending:false}).limit(100);
 if(error){box.innerHTML='<div class="empty">Marketplace could not load. '+esc(error.message)+'</div>';if(status)status.textContent='Shared marketplace setup is required.';return;}
 box.innerHTML=(data||[]).map(p=>`<div class="item"><div><b>${esc(p.name)}</b> <span class="tag">${esc(p.item_type||'Product')}</span><div class="small">${esc(p.category||'Other')} · ${esc(p.country||'')} · ${money(p.price,p.currency)}</div><div class="small">Seller: ${esc(p.seller_name||'Independent seller')} · ${esc(p.delivery_method||'Seller arranges delivery')}</div>${p.description?`<div class="small">${esc(p.description)}</div>`:''}<div class="small">Pay the seller directly. Platform commission tracking: 5% on completed sales.</div></div></div>`).join('')||'<div class="empty">No public listings yet. Sellers can publish the first products.</div>';
 if(status)status.textContent=`Showing ${(data||[]).length} active public listings.`;
}
async function publishMyListings(){
 const status=document.getElementById('marketStatus');
 if(!supabaseClient||!cloudUser){if(status)status.textContent='Sign in first to publish your listings.';return;}
 if(!cloudReady){if(status)status.textContent='Wait until your account finishes synchronizing.';return;}
 if(!db.products.length){if(status)status.textContent='Add products or services before publishing.';return;}
 if(status)status.textContent='Publishing your listings…';
 let published=0;
 for(const p of db.products){
  const row={...(p.marketplace_id?{id:p.marketplace_id}:{}),seller_id:cloudUser.id,name:String(p.name||'').slice(0,180),description:String(p.desc||'').slice(0,3000),category:String(p.category||'Other').slice(0,100),item_type:String(p.type||'Product').slice(0,30),price:Number(p.price)||0,currency:String(p.currency||db.seller.currency||'BIF').slice(0,3),stock:Math.max(0,Number(p.stock)||0),country:String(p.country||db.seller.country||'BI').slice(0,3),seller_name:String(p.seller||db.seller.name||'Seller').slice(0,160),delivery_method:String(p.delivery||db.seller.delivery||'Seller arranges delivery').slice(0,300),is_active:p.active!==false,updated_at:new Date().toISOString()};
  const {data,error}=await supabaseClient.from('gb_marketplace_listings').upsert(row,{onConflict:'id'}).select('id').single();
  if(error){if(status)status.textContent=`Published ${published} listings; the next listing failed: ${error.message}`;await loadPublicListings();return;}
  p.marketplace_id=data.id;published++;
 }
 localStorage.setItem('aigb_data',JSON.stringify(db));
 await pushCloudData();
 if(status)status.textContent=`Published ${published} listings to the worldwide marketplace.`;
 await loadPublicListings();
}
async function initCloud(){if(!supabaseClient){cloudMessage('Supabase SDK ntiyafunguye. Reba internet yawe.');return;}const {data,error}=await supabaseClient.auth.getSession();if(error){cloudMessage(error.message);await loadPublicListings();return;}if(data.session){cloudUser=data.session.user;await loadCloudData();}else cloudMessage('Nta konti winjiyemwo. Kora konti canke winjire kugira amakuru abikwe online.');await loadPublicListings();supabaseClient.auth.onAuthStateChange((_event,session)=>{if(session?.user){cloudUser=session.user;setTimeout(async()=>{await loadCloudData();await loadPublicListings();},0);}else{cloudUser=null;cloudReady=false;setTimeout(loadPublicListings,0);}});}

load();db.withdrawals=db.withdrawals||[];db.swaps=db.swaps||[];today.textContent=new Date().toLocaleDateString();refresh();renderProducts();if(document.getElementById('ownerWallet'))renderOwnerWallet();initCloud();
