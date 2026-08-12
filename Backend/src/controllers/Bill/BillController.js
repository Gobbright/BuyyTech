import Bill from '../../models/Bill/Bill.js'
import { sendMail } from '../../config/mailer.js'

const BILL_PREFIX = 'B-'
const BILL_START  = 1001

const getNextBillId = async () => {
  const bills = await Bill.find({ billId: new RegExp(`^${BILL_PREFIX}\\d+$`) }).select('billId')
  const max = bills.reduce((m, b) => {
    const n = Number(b.billId.replace(BILL_PREFIX, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, BILL_START - 1)
  let next = `${BILL_PREFIX}${max + 1}`
  while (await Bill.exists({ billId: next })) {
    next = `${BILL_PREFIX}${Number(next.replace(BILL_PREFIX, '')) + 1}`
  }
  return next
}

const calcTotals = (items, taxPercent = 0, discount = 0) => {
  const subtotal  = items.reduce((s, i) => s + Number(i.total || 0), 0)
  const taxAmount = Math.round(subtotal * Number(taxPercent) / 100)
  const total     = Math.max(0, subtotal + taxAmount - Number(discount))
  return { subtotal, taxAmount, total }
}

const buildBillHtml = (bill) => {
  const rows = bill.items.map(i => `
    <tr style="border-bottom:1px solid #e2e8f0">
      <td style="padding:10px 14px">${i.name}</td>
      <td style="padding:10px 14px;text-align:center">${i.qty}</td>
      <td style="padding:10px 14px;text-align:right">₹${Number(i.price).toLocaleString('en-IN')}</td>
      <td style="padding:10px 14px;text-align:right;font-weight:600">₹${Number(i.total).toLocaleString('en-IN')}</td>
    </tr>`).join('')

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:system-ui,-apple-system,sans-serif">
<div style="max-width:640px;margin:32px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10)">
  <!-- Header -->
  <div style="background:linear-gradient(135deg,#1e3a8a,#3730a3);padding:28px 32px">
    <h1 style="margin:0;color:#fff;font-size:22px;font-weight:900;letter-spacing:-0.5px">BuyyTech</h1>
    <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:13px">Tax Invoice</p>
  </div>
  <!-- Bill meta -->
  <div style="padding:24px 32px;display:flex;justify-content:space-between;background:#f8fafc;border-bottom:1px solid #e2e8f0">
    <div>
      <p style="margin:0;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Bill ID</p>
      <p style="margin:4px 0 0;font-size:15px;font-weight:800;color:#1e293b">${bill.billId}</p>
    </div>
    <div style="text-align:right">
      <p style="margin:0;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Date</p>
      <p style="margin:4px 0 0;font-size:14px;color:#475569">${new Date(bill.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p>
    </div>
  </div>
  <!-- Customer -->
  <div style="padding:24px 32px;border-bottom:1px solid #e2e8f0">
    <p style="margin:0 0 8px;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Billed To</p>
    <p style="margin:0;font-size:16px;font-weight:700;color:#1e293b">${bill.customerName}</p>
    <p style="margin:4px 0 0;font-size:13px;color:#64748b">${bill.customerEmail}</p>
    ${bill.customerPhone ? `<p style="margin:2px 0 0;font-size:13px;color:#64748b">${bill.customerPhone}</p>` : ''}
    ${bill.customerAddress ? `<p style="margin:2px 0 0;font-size:13px;color:#64748b">${bill.customerAddress}</p>` : ''}
  </div>
  <!-- Items table -->
  <div style="padding:24px 32px">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="background:#f8fafc">
          <th style="padding:10px 14px;text-align:left;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Item</th>
          <th style="padding:10px 14px;text-align:center;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Qty</th>
          <th style="padding:10px 14px;text-align:right;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Price</th>
          <th style="padding:10px 14px;text-align:right;font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <!-- Totals -->
  <div style="padding:0 32px 24px;border-top:1px solid #e2e8f0">
    <table style="width:100%;max-width:280px;margin-left:auto">
      <tr><td style="padding:6px 0;color:#64748b;font-size:13px">Subtotal</td><td style="padding:6px 0;text-align:right;font-size:13px;color:#1e293b">₹${bill.subtotal.toLocaleString('en-IN')}</td></tr>
      ${bill.taxPercent > 0 ? `<tr><td style="padding:6px 0;color:#64748b;font-size:13px">Tax (${bill.taxPercent}%)</td><td style="padding:6px 0;text-align:right;font-size:13px;color:#1e293b">₹${bill.taxAmount.toLocaleString('en-IN')}</td></tr>` : ''}
      ${bill.discount > 0   ? `<tr><td style="padding:6px 0;color:#64748b;font-size:13px">Discount</td><td style="padding:6px 0;text-align:right;font-size:13px;color:#e11d48">-₹${bill.discount.toLocaleString('en-IN')}</td></tr>` : ''}
      <tr style="border-top:2px solid #1e3a8a">
        <td style="padding:12px 0;font-size:16px;font-weight:800;color:#1e3a8a">Total</td>
        <td style="padding:12px 0;text-align:right;font-size:18px;font-weight:900;color:#1e3a8a">₹${bill.total.toLocaleString('en-IN')}</td>
      </tr>
    </table>
  </div>
  ${bill.note ? `<div style="margin:0 32px 24px;background:#fef3c7;border-radius:12px;padding:14px 18px"><p style="margin:0;font-size:13px;color:#92400e"><strong>Note:</strong> ${bill.note}</p></div>` : ''}
  <!-- Footer -->
  <div style="background:#1e293b;padding:18px 32px;text-align:center">
    <p style="margin:0;font-size:12px;color:#64748b">Thank you for shopping with <strong style="color:#93c5fd">BuyyTech</strong></p>
  </div>
</div>
</body></html>`
}

/* ── controllers ── */

export const getAll = async (req, res, next) => {
  try { res.json(await Bill.find().sort({ createdAt: -1 })) }
  catch (e) { next(e) }
}

export const getById = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
    if (!bill) { res.status(404); throw new Error('Bill not found') }
    res.json(bill)
  } catch (e) { next(e) }
}

export const create = async (req, res, next) => {
  try {
    const { customerName, customerEmail, customerPhone, customerAddress, items, taxPercent, discount, note } = req.body
    if (!customerName || !customerEmail) { res.status(400); throw new Error('Name and email required') }
    if (!items?.length) { res.status(400); throw new Error('At least one item required') }

    const { subtotal, taxAmount, total } = calcTotals(items, taxPercent, discount)
    const billId = await getNextBillId()

    const bill = await Bill.create({
      billId, customerName, customerEmail,
      customerPhone: customerPhone || '',
      customerAddress: customerAddress || '',
      items, subtotal, taxPercent: Number(taxPercent || 0), taxAmount,
      discount: Number(discount || 0), total, note: note || '',
    })
    res.status(201).json(bill)
  } catch (e) { next(e) }
}

export const update = async (req, res, next) => {
  try {
    const { items, taxPercent, discount, ...rest } = req.body
    const { subtotal, taxAmount, total } = calcTotals(items || [], taxPercent, discount)
    const bill = await Bill.findByIdAndUpdate(req.params.id, { ...rest, items, subtotal, taxPercent, taxAmount, discount, total }, { new: true, runValidators: true })
    if (!bill) { res.status(404); throw new Error('Bill not found') }
    res.json(bill)
  } catch (e) { next(e) }
}

export const remove = async (req, res, next) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id)
    if (!bill) { res.status(404); throw new Error('Bill not found') }
    res.json({ message: 'Bill deleted' })
  } catch (e) { next(e) }
}

export const sendBillEmail = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
    if (!bill) { res.status(404); throw new Error('Bill not found') }

    await sendMail({
      from:    `"BuyyTech Billing" <${process.env.MAIL_USER}>`,
      to:      bill.customerEmail,
      subject: `Your BuyyTech Invoice — ${bill.billId}`,
      html:    buildBillHtml(bill),
    })

    await Bill.findByIdAndUpdate(req.params.id, { status: 'sent' })
    res.json({ message: `Bill sent to ${bill.customerEmail}` })
  } catch (e) { next(e) }
}
