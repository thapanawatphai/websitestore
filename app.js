/* ===== ระบบกลางของร้านครัวข้าวหอม: ฐานข้อมูล (localStorage) + เมนู + สมาชิก ===== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const baht=n=>'฿'+Number(n).toLocaleString('th-TH',{maximumFractionDigits:2});
const DB={
  get(k,d){try{const v=localStorage.getItem('kk_'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){localStorage.setItem('kk_'+k,JSON.stringify(v))}
};
const LOGO=(s=48)=>`<svg width="${s}" height="${s}" viewBox="0 0 120 120" role="img" aria-label="โลโก้ครัวข้าวหอม"><circle cx="60" cy="60" r="58" fill="#1E4D3A"/><circle cx="60" cy="60" r="52" fill="none" stroke="#E9A820" stroke-width="2" stroke-dasharray="3 4"/><path d="M34 70Q60 38 86 70Z" fill="#fff"/><path d="M26 68H94A34 34 0 0 1 26 68Z" fill="#C73E2B"/><path d="M26 68H94" stroke="#E9A820" stroke-width="4"/><path d="M48 36q-7-9 0-17M60 32q-7-9 0-17M72 36q-7-9 0-17" fill="none" stroke="#E9A820" stroke-width="4" stroke-linecap="round"/></svg>`;

/* เมนู + สูตร (วัตถุดิบที่ใช้ต่อ 1 จาน ตัดจากคลังสินค้าตอนสั่ง) */
const MENU=[
 {id:'m1',emoji:'🌶️',name:'ผัดกะเพราหมูสับไข่ดาว',price:60,desc:'กะเพราสด พริกขี้หนูตำ ไข่ดาวกรอบขอบ',rec:[['ข้าวสาร',.2],['หมูสับ',.1],['ไข่ไก่',1]]},
 {id:'m2',emoji:'🍲',name:'ต้มยำกุ้งน้ำข้น',price:120,desc:'กุ้งแม่น้ำตัวโต หอมข่า ตะไคร้ ใบมะกรูด',rec:[['กุ้ง',.15],['ข้าวสาร',.2]]},
 {id:'m3',emoji:'🥗',name:'ส้มตำไทย',price:50,desc:'เปรี้ยว เผ็ด หวาน ใส่ถั่วลิสงคั่วใหม่',rec:[['มะละกอ',.2]]},
 {id:'m4',emoji:'🍗',name:'ข้าวมันไก่',price:55,desc:'ไก่ต้มนุ่ม ข้าวมันหอม น้ำจิ้มเต้าเจี้ยวสูตรร้าน',rec:[['ข้าวสาร',.2],['ไก่',.2]]},
 {id:'m5',emoji:'🍛',name:'แกงเขียวหวานไก่',price:70,desc:'น้ำแกงเข้มข้น มะเขือพวง โหระพาสด',rec:[['ไก่',.15],['ข้าวสาร',.2]]},
 {id:'m6',emoji:'🍜',name:'ผัดไทยกุ้งสด',price:80,desc:'เส้นจันท์เหนียวนุ่ม เต้าหู้ ถั่วงอก กุ้งสด',rec:[['เส้นผัดไทย',.15],['กุ้ง',.1],['ไข่ไก่',1]]},
 {id:'m7',emoji:'🥭',name:'ข้าวเหนียวมะม่วง',price:70,desc:'ข้าวเหนียวมูนกะทิ มะม่วงสุกหวานฉ่ำ',rec:[['ข้าวเหนียว',.15],['มะม่วง',1]]},
 {id:'m8',emoji:'🧋',name:'ชาไทยเย็น',price:35,desc:'ชาเข้ม นมข้นหวาน ใส่น้ำแข็งเต็มแก้ว',rec:[['ใบชาไทย',.02]]}
];
const SEED_INV=[
 {id:'i1',name:'ข้าวสาร',qty:30,unit:'กก.',min:5,cost:40},{id:'i2',name:'หมูสับ',qty:6,unit:'กก.',min:2,cost:150},
 {id:'i3',name:'ไข่ไก่',qty:90,unit:'ฟอง',min:20,cost:4},{id:'i4',name:'กุ้ง',qty:8,unit:'กก.',min:2,cost:280},
 {id:'i5',name:'ไก่',qty:12,unit:'กก.',min:3,cost:75},{id:'i6',name:'มะละกอ',qty:6,unit:'กก.',min:2,cost:30},
 {id:'i7',name:'เส้นผัดไทย',qty:5,unit:'กก.',min:1,cost:55},{id:'i8',name:'ข้าวเหนียว',qty:8,unit:'กก.',min:2,cost:50},
 {id:'i9',name:'มะม่วง',qty:30,unit:'ลูก',min:6,cost:15},{id:'i10',name:'ใบชาไทย',qty:1,unit:'กก.',min:.2,cost:300}
];
const inv=()=>{let v=DB.get('inv');if(!v){v=SEED_INV;DB.set('inv',v)}return v};
const canMake=(m,I,n=1)=>m.rec.every(([nm,q])=>{const x=I.find(i=>i.name===nm);return x&&x.qty+1e-9>=q*n});
const members=()=>DB.get('members',[]);
const orders=()=>DB.get('orders',[]);
const me=()=>{const p=DB.get('session',null);return p?members().find(m=>m.phone===p)||null:null};
async function sha(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'p:'+btoa(unescape(encodeURIComponent(s)))}}
const dayKey=t=>new Date(t).toLocaleDateString('en-CA');

function toast(msg,type){
  const t=document.createElement('div');t.className='toast '+(type||'');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),2200);
}
function renderTop(active){
  const nav=[['index.html','เมนูอาหาร'],['orders.html','สั่งซื้อ / รับของ'],['members.html','สมาชิก'],['inventory.html','คลังสินค้า'],['report.html','รายงานผู้จัดการ']];
  const m=me();
  $('#top').innerHTML=`<header class="bar"><a class="brand" href="index.html">${LOGO(44)}<span>ครัวข้าวหอม</span></a>
  <nav>${nav.map(([h,t])=>`<a href="${h}"${h===active?' class="on"':''}>${t}</a>`).join('')}</nav>
  <div class="who">${m?`<span class="ava" title="${esc(m.name)}">${m.icon}</span><span>${esc(m.name)}</span><button class="btn ghost" id="lo">ออกจากระบบ</button>`:`<a class="btn" href="members.html">เข้าสู่ระบบ / สมัครสมาชิก</a>`}</div></header>`;
  const lo=$('#lo');
  if(lo)lo.onclick=()=>{DB.set('session',null);toast('ออกจากระบบแล้ว');setTimeout(()=>location.href='index.html',600)};
}
