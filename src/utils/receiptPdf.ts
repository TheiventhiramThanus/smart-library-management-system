import QRCode from 'qrcode';

export interface PrintableReceiptData {
  title: string;
  receiptNumber: string;
  transactionId?: string;
  memberName: string;
  memberId: string;
  itemLabel: string;
  amount?: string;
  gateway?: string;
  status: string;
  dateStr: string;
  extraNotes?: string;
}

export async function openPrintablePdfReceipt(data: PrintableReceiptData) {
  const qrPayload = `SLM-RECEIPT:${data.receiptNumber}:${data.memberId}`;
  let qrDataUrl = '';
  try {
    qrDataUrl = await QRCode.toDataURL(qrPayload, { width: 140, margin: 1 });
  } catch {
    qrDataUrl = '';
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${data.title} - ${data.receiptNumber}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #000; }
    .card { max-width: 560px; margin: 0 auto; border: 2px solid #000; border-radius: 16px; padding: 24px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 16px; }
    .brand { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 20px; margin: 4px 0; }
    .mono { font-family: monospace; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0; background: #f8fafc; padding: 14px; border: 1.5px solid #000; border-radius: 10px; }
    .lbl { font-size: 10px; text-transform: uppercase; color: #475569; font-weight: 700; display: block; }
    .val { font-size: 13px; font-weight: 800; }
    .footer { border-top: 2px solid #000; padding-top: 12px; margin-top: 16px; font-size: 11px; color: #334155; display: flex; justify-content: space-between; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="head">
      <div>
        <div class="brand">Smart Library Management System</div>
        <h1>${data.title}</h1>
        <div class="mono">Receipt #: ${data.receiptNumber}</div>
        ${data.transactionId ? `<div class="mono">Transaction: ${data.transactionId}</div>` : ''}
      </div>
      ${qrDataUrl ? `<img src="${qrDataUrl}" width="76" height="76" style="border:1px solid #000;border-radius:8px;" />` : ''}
    </div>
    <div class="grid">
      <div><span class="lbl">Member Name</span><span class="val">${data.memberName}</span></div>
      <div><span class="lbl">Membership ID</span><span class="val mono">${data.memberId}</span></div>
      <div><span class="lbl">Item / Reason</span><span class="val">${data.itemLabel}</span></div>
      <div><span class="lbl">Status</span><span class="val">${data.status}</span></div>
      ${data.amount ? `<div><span class="lbl">Amount Paid</span><span class="val">${data.amount}</span></div>` : ''}
      ${data.gateway ? `<div><span class="lbl">Payment Gateway</span><span class="val">${data.gateway}</span></div>` : ''}
      <div><span class="lbl">Timestamp</span><span class="val">${data.dateStr}</span></div>
    </div>
    ${data.extraNotes ? `<p style="font-size:12px;"><strong>Notes:</strong> ${data.extraNotes}</p>` : ''}
    <div class="footer">
      <span>Verified Digital Circulation Record</span>
      <button class="no-print" onclick="window.print()" style="padding:6px 12px;background:#000;color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer;">Save / Print PDF</button>
    </div>
  </div>
  <script>setTimeout(() => { try { window.print(); } catch(e) {} }, 300);</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=680,height=760');
  if (win) {
    win.document.write(html);
    win.document.close();
  } else {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.receiptNumber}.html`;
    a.click();
  }
}
