/**
 * هوية HAWIYA — جدول متابعة الطلبات (Google Apps Script)
 * 1) sheets.new  ->  Extensions > Apps Script  ->  الصق هذا الكود  ->  Save
 * 2) شغّل الدالة setup() مرة واحدة (Run) ووافق على الصلاحيات
 * 3) Deploy > New deployment > Web app > Execute as: Me | Access: Anyone  -> انسخ الرابط
 * 4) ضع الرابط في SHEET_URL داخل index.html
 */
const OWNER_EMAIL = 'chakernacer1985@gmail.com';
const SHEET_NAME  = 'الطلبات';
const DASH_NAME   = 'لوحة المتابعة';
const ROWS        = 3000;   // عدد الصفوف المهيّأة (تنسيق + قوائم)
const FIRST_DATA  = 3;      // الصف 1 = المجموعات، الصف 2 = العناوين

// ── الأعمدة ────────────────────────────────────────────────
const COLS = [
  // [العنوان, العرض, المجموعة]
  ['رقم الطلب',100,'c'], ['التاريخ',110,'c'], ['الاسم / المحل',170,'c'], ['الهاتف',120,'c'],
  ['الولاية',120,'c'], ['الدائرة',130,'c'], ['البلدية',120,'c'], ['العنوان',220,'c'],
  ['نوع الكيس',150,'o'], ['المقاس',90,'o'], ['لون الكيس',90,'o'], ['لون الطباعة',100,'o'],
  ['عدد ألوان الطباعة',120,'o'], ['الكمية',80,'o'], ['التصميم',130,'o'],
  ['سعر القطعة (دج)',100,'o'], ['سعر الأكياس (دج)',120,'o'], ['سعر التوصيل (دج)',110,'o'], ['المجموع الكلي (دج)',130,'o'],
  ['توصيل مجاني',90,'o'], ['شعار مرفوع',90,'o'], ['ملاحظات الزبون',220,'o'],
  ['تأكيد الطلبية',130,'t'], ['الرد على الهاتف',130,'t'], ['مرحلة الطلب',130,'t'], ['وصول الطلبية',130,'t'],
  ['شركة التوصيل / رقم التتبع',180,'t'], ['ملاحظات المتابعة',240,'t'], ['آخر تحديث',130,'t']
];
const C = {id:1,date:2,name:3,phone:4,wilaya:5,daira:6,commune:7,address:8,type:9,size:10,bag:11,ink:12,extra:13,qty:14,design:15,
           unit:16,sub:17,deliv:18,total:19,free:20,logo:21,note:22,
           confirm:23,phoneAns:24,stage:25,arrival:26,track:27,fnote:28,upd:29};
const L_ = k => String.fromCharCode(64 + C[k]);   // حرف العمود

const LISTS = {
  confirm:  { 'جديدة':'#fff2cc','مؤكدة':'#b6d7a8','غير مؤكدة':'#ffe599','مرفوضة':'#ea9999','ملغاة':'#e06666' },
  phoneAns: { 'لم يُتصل بعد':'#eeeeee','يرد':'#b6d7a8','لا يرد':'#f4cccc','مشغول':'#ffe599','رقم خاطئ':'#ea9999' },
  stage:    { 'جديدة':'#cfe2f3','في الطباعة':'#d9d2e9','جاهزة':'#fff2cc','تم الشحن':'#fce5cd','مرتجعة':'#f4cccc' },
  arrival:  { 'لم تصل بعد':'#ffe599','وصلت':'#6aa84f' }
};
const GROUP = { c:['بيانات الزبون','#1f4e79','#cfe2f3'], o:['تفاصيل الطلبية','#7f6000','#fff2cc'], t:['المتابعة','#274e13','#d9ead3'] };
const EXTRA_LABEL = {'0':'لون واحد','1':'لونان','2':'3 ألوان','3':'4 ألوان'};

// ── التهيئة (تُشغَّل مرة واحدة) ───────────────────────────
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  buildOrders_(sh);
  buildDashboard_(ss);
  ss.setActiveSheet(sh);
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('ورقة1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);
}

function buildOrders_(sh) {
  const n = COLS.length, last = FIRST_DATA + ROWS - 1;
  const oldFilter = sh.getFilter(); if (oldFilter) oldFilter.remove();
  sh.getRange(1, 1, 2, Math.max(sh.getMaxColumns(), COLS.length)).breakApart();
  sh.clear(); sh.clearConditionalFormatRules(); sh.getBandings().forEach(b => b.remove());
  sh.setRightToLeft(true);
  if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
  if (sh.getMaxRows() < last) sh.insertRowsAfter(sh.getMaxRows(), last - sh.getMaxRows());

  const all = sh.getRange(1, 1, last, n);
  all.setFontFamily('Cairo').setFontSize(10).setVerticalAlignment('middle').setHorizontalAlignment('center');

  // صف المجموعات (مدموج)
  let start = 1;
  COLS.forEach((c, i) => {
    const endOfGroup = (i === n - 1) || COLS[i + 1][2] !== c[2];
    if (endOfGroup) {
      const g = GROUP[c[2]];
      sh.getRange(1, start, 1, i - start + 2).merge().setValue(g[0])
        .setBackground(g[1]).setFontColor('#ffffff').setFontWeight('bold').setFontSize(13);
      start = i + 2;
    }
  });
  // صف العناوين
  COLS.forEach((c, i) => {
    const g = GROUP[c[2]];
    sh.getRange(2, i + 1).setValue(c[0]).setBackground(g[2]).setFontWeight('bold').setFontSize(11);
    sh.setColumnWidth(i + 1, c[1]);
  });
  sh.setRowHeight(1, 34); sh.setRowHeight(2, 40);
  sh.getRange(3, 1, ROWS, n).setBorder(true, true, true, true, true, true, '#d9d9d9', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(1, 1, 2, n).setBorder(true, true, true, true, true, true, '#999999', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(FIRST_DATA, 1, ROWS, 1).setNumberFormat('@');
  sh.getRange(FIRST_DATA, C.phone, ROWS, 1).setNumberFormat('@').setFontWeight('bold');
  sh.getRange(FIRST_DATA, C.date, ROWS, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  sh.getRange(FIRST_DATA, C.upd, ROWS, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  [C.unit, C.sub, C.deliv, C.total].forEach(c => sh.getRange(FIRST_DATA, c, ROWS, 1).setNumberFormat('#,##0'));
  sh.getRange(FIRST_DATA, C.total, ROWS, 1).setFontWeight('bold').setFontColor('#7f6000');
  sh.getRange(FIRST_DATA, C.qty, ROWS, 1).setNumberFormat('#,##0');
  [C.address, C.note, C.fnote].forEach(c => sh.getRange(FIRST_DATA, c, ROWS, 1).setWrap(true).setHorizontalAlignment('right'));
  sh.getRange(FIRST_DATA, C.name, ROWS, 1).setFontWeight('bold');

  // تلوين صفوف متناوب خفيف (أعمدة المعلومات فقط)
  sh.getRange(FIRST_DATA, 1, ROWS, C.note).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);

  // القوائم المنسدلة + التلوين حسب القيمة
  const rules = [];
  Object.keys(LISTS).forEach(key => {
    const col = C[key], rng = sh.getRange(FIRST_DATA, col, ROWS, 1);
    const names = Object.keys(LISTS[key]);
    rng.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).setAllowInvalid(false).build());
    names.forEach(v => {
      const dark = ['#e06666','#6aa84f','#ea9999'].indexOf(LISTS[key][v]) >= 0;
      rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(v)
        .setBackground(LISTS[key][v]).setFontColor(dark ? '#ffffff' : '#000000').setBold(true).setRanges([rng]).build());
    });
  });
  // السطر كاملًا بلون خفيف عند الإلغاء/الرفض
  const full = sh.getRange(FIRST_DATA, 1, ROWS, C.note);
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=OR($' + L_('confirm') + '3="ملغاة",$' + L_('confirm') + '3="مرفوضة")').setBackground('#f4e0e0').setFontColor('#7f7f7f').setRanges([full]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$' + L_('arrival') + '3="وصلت"').setBackground('#e2f0d9').setRanges([full]).build());
  sh.setConditionalFormatRules(rules);

  sh.setFrozenRows(2); sh.setFrozenColumns(4);
  sh.getRange(2, 1, ROWS + 1, n).createFilter();
  sh.setTabColor('#a67c1a');
}

function buildDashboard_(ss) {
  let d = ss.getSheetByName(DASH_NAME) || ss.insertSheet(DASH_NAME);
  d.clear(); d.setRightToLeft(true); d.setTabColor('#274e13');
  d.getRange('A1:I40').setFontFamily('Cairo').setHorizontalAlignment('center').setVerticalAlignment('middle');
  d.setColumnWidths(1, 9, 150);
  d.getRange('A1:I1').merge().setValue('لوحة متابعة طلبات هوية').setBackground('#a67c1a').setFontColor('#fff').setFontSize(18).setFontWeight('bold');
  d.setRowHeight(1, 48);
  const S = "'" + SHEET_NAME + "'!";
  const col = k => S + String.fromCharCode(64 + C[k]) + FIRST_DATA + ':' + String.fromCharCode(64 + C[k]);
  const cards = [
    ['كل الطلبات', '=COUNTA(' + col('name') + ')', '#1f4e79'],
    ['مجموع الكمية', '=SUM(' + col('qty') + ')', '#7f6000'],
    ['مجموع المبالغ (دج)', '=SUMIFS(' + col('total') + ',' + col('confirm') + ',"<>ملغاة",' + col('confirm') + ',"<>مرفوضة")', '#a67c1a'],
    ['مؤكدة', '=COUNTIF(' + col('confirm') + ',"مؤكدة")', '#38761d'],
    ['جديدة (لم تؤكَّد)', '=COUNTIF(' + col('confirm') + ',"جديدة")', '#bf9000'],
    ['ملغاة / مرفوضة', '=COUNTIF(' + col('confirm') + ',"ملغاة")+COUNTIF(' + col('confirm') + ',"مرفوضة")', '#990000'],
    ['لا يرد على الهاتف', '=COUNTIF(' + col('phoneAns') + ',"لا يرد")', '#cc0000'],
    ['وصلت', '=COUNTIF(' + col('arrival') + ',"وصلت")', '#38761d'],
    ['لم تصل بعد (المؤكدة)', '=COUNTIFS(' + col('arrival') + ',"لم تصل بعد",' + col('confirm') + ',"مؤكدة")', '#e69138']
  ];
  cards.forEach((c, i) => {
    d.getRange(3, i + 1).setValue(c[0]).setBackground(c[2]).setFontColor('#fff').setFontWeight('bold').setWrap(true);
    d.getRange(4, i + 1).setFormula(c[1]).setNumberFormat('#,##0').setFontSize(26).setFontWeight('bold').setFontColor(c[2]).setBackground('#f3f3f3');
  });
  d.setRowHeight(3, 40); d.setRowHeight(4, 64);
  // جدول حسب الولاية (أعلى 15)
  d.getRange('A7:D7').setValues([['الولاية','عدد الطلبات','مجموع الكمية','مجموع المبالغ']]).setBackground('#cfe2f3').setFontWeight('bold');
  d.getRange('A8').setFormula('=IFERROR(QUERY(' + S + 'E' + FIRST_DATA + ':' + L_('total') + ', "select E, count(E), sum(N), sum(' + L_('total') + ') where E is not null group by E order by count(E) desc limit 15 label E \'\', count(E) \'\', sum(N) \'\', sum(' + L_('total') + ') \'\'"),"")');
  d.getRange('F7:G7').setValues([['مرحلة الطلب','العدد']]).setBackground('#d9d2e9').setFontWeight('bold');
  Object.keys(LISTS.stage).forEach((s, i) => {
    d.getRange(8 + i, 6).setValue(s).setBackground(LISTS.stage[s]);
    d.getRange(8 + i, 7).setFormula('=COUNTIF(' + col('stage') + ',F' + (8 + i) + ')');
  });
}

// ── استقبال الطلبات من الموقع ─────────────────────────────
function doPost(e) {
  // تشغيلها من زر Run في المحرر ما يبعثش طلب: نحدّثو الجدول برك ونخرجو.
  if (!e || !e.postData) { upgradePrices(); Logger.log('doPost تخدم وحدها كي يجي طلب من الموقع. الجدول تحدّث.'); return ContentService.createTextOutput('ok'); }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }
    upgradePrices_(sh);
    // أول صف فارغ في عمود الاسم
    const names = sh.getRange(FIRST_DATA, C.name, ROWS, 1).getValues();
    let r = FIRST_DATA; while (r - FIRST_DATA < ROWS && names[r - FIRST_DATA][0] !== '') r++;
    const num = d.ref || ('HW-' + ('0000' + (r - FIRST_DATA + 1)).slice(-4));
    const row = new Array(COLS.length).fill('');
    row[C.id-1] = num; row[C.date-1] = new Date(d.at || Date.now());
    row[C.name-1] = d.name || ''; row[C.phone-1] = String(d.phone || '');
    row[C.wilaya-1] = d.wilaya || ''; row[C.daira-1] = d.daira || ''; row[C.commune-1] = d.commune || ''; row[C.address-1] = d.address || '';
    row[C.type-1] = d.type || ''; row[C.size-1] = d.size || ''; row[C.bag-1] = d.bag || ''; row[C.ink-1] = d.ink || '';
    row[C.extra-1] = EXTRA_LABEL[String(d.extra || 0)] || ''; row[C.qty-1] = Number(d.qty) || '';
    row[C.design-1] = d.design || ''; row[C.unit-1] = Number(d.unit) || ''; row[C.sub-1] = Number(d.sub) || '';
    row[C.deliv-1] = d.deliv === undefined ? '' : Number(d.deliv); row[C.total-1] = Number(d.total) || ''; row[C.free-1] = d.free ? 'نعم' : '';
    row[C.logo-1] = d.hasLogo ? 'نعم' : ''; row[C.note-1] = d.note || '';
    row[C.confirm-1] = 'جديدة'; row[C.phoneAns-1] = 'لم يُتصل بعد'; row[C.stage-1] = 'جديدة'; row[C.arrival-1] = 'لم تصل بعد';
    row[C.upd-1] = new Date();
    sh.getRange(r, 1, 1, COLS.length).setValues([row]);
    try {
      MailApp.sendEmail(OWNER_EMAIL, 'طلب جديد ' + num + ' — ' + (d.name || ''),
        'الاسم: ' + d.name + '\nالهاتف: ' + d.phone + '\nالولاية: ' + d.wilaya + ' - ' + d.daira + ' - ' + d.commune +
        '\nالعنوان: ' + d.address + '\nالنوع: ' + d.type + ' ' + d.size + '\nالكمية: ' + d.qty +
        '\nسعر الأكياس: ' + (d.sub || '') + ' دج\nالتوصيل: ' + (d.deliv ? d.deliv + ' دج' : 'مجاني') + '\nالمجموع الكلي: ' + (d.total || '') + ' دج');
    } catch (x) {}
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}
// ترقية جدول قديم (فيه «السعر التقريبي») بلا ما نمسحو الطلبات: نزيدو 3 أعمدة للأسعار.
// تتشغّل وحدها مع أول طلب جديد، ولا شغّلها يدويًا: upgradePrices
function upgradePrices() { upgradePrices_(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)); }
function upgradePrices_(sh) {
  if (!sh || String(sh.getRange(2, 16).getValue()).indexOf('السعر التقريبي') !== 0) return;
  sh.insertColumnsBefore(16, 3);
  ['سعر القطعة (دج)', 'سعر الأكياس (دج)', 'سعر التوصيل (دج)', 'المجموع الكلي (دج)'].forEach((h, i) => {
    sh.getRange(2, 16 + i).setValue(h).setBackground(GROUP.o[2]).setFontWeight('bold').setFontSize(11);
    sh.setColumnWidth(16 + i, [100, 120, 110, 130][i]);
    sh.getRange(FIRST_DATA, 16 + i, ROWS, 1).setNumberFormat('#,##0');
  });
  sh.getRange(FIRST_DATA, C.total, ROWS, 1).setFontWeight('bold').setFontColor('#7f6000');
  buildDashboard_(sh.getParent());
}
function doGet() { return ContentService.createTextOutput('ok'); }

// تحديث «آخر تحديث» تلقائيًا عند تعديل أعمدة المتابعة
function onEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== SHEET_NAME || e.range.getRow() < FIRST_DATA) return;
  if (e.range.getColumn() >= C.confirm && e.range.getColumn() < C.upd) sh.getRange(e.range.getRow(), C.upd).setValue(new Date());
}
