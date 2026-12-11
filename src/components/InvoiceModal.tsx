import React, { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { OrderReceipt, PAYMENT_METHOD_LABELS } from '../types/store';
import { formatCurrencyAmount, resolveOrderCurrency } from '../lib/currency';

interface InvoiceModalProps {
  order: OrderReceipt | null;
  onClose: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function paymentLabel(method: OrderReceipt['paymentMethod']): string {
  return PAYMENT_METHOD_LABELS[method] || 'UPI / Card';
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, onClose]);

  if (!order) return null;

  const orderCurrency = resolveOrderCurrency(order.currency, order.total);
  const fmt = (amount: number) => formatCurrencyAmount(amount, orderCurrency, true);
  const taxableValue = Math.max(0, Number((order.subtotal - order.discount).toFixed(2)));
  const taxRatePct = order.taxRatePct ?? 5;
  const cgst =
    typeof order.cgstAmount === 'number'
      ? order.cgstAmount
      : Number((order.taxAmount / 2).toFixed(2));
  const sgst =
    typeof order.sgstAmount === 'number'
      ? order.sgstAmount
      : Number((order.taxAmount - cgst).toFixed(2));
  const halfRate = (taxRatePct / 2).toFixed(1).replace(/\.0$/, '');

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const rowsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #ead6df;">${escapeHtml(item.name)}<br><small style="color:#6b4a5b;">${escapeHtml(item.variantLabel)}</small></td>
          <td style="padding:10px 8px;border-bottom:1px solid #ead6df;color:#543746;">9619</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ead6df;text-align:right;">${item.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ead6df;text-align:right;">${escapeHtml(fmt(item.price))}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ead6df;text-align:right;">${escapeHtml(fmt(item.price * item.quantity))}</td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(order.invoiceNumber)} - MEVIQUE GST Tax Invoice</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;color:#1a1a3a;max-width:780px;margin:32px auto;padding:24px;background:#fff;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #8e1742;padding-bottom:16px;">
    <div>
      <h1 style="margin:0;color:#16225b;font-size:28px;">MEVIQUE</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#6b4a5b;">Inspired by Quality · Sanitary &amp; Botanical Care<br/>Website: https://meviqueindia.shop · @meviqueindia</p>
    </div>
    <div style="text-align:right;">
      <p style="margin:0;font-size:18px;font-weight:700;color:#8e1742;">GST TAX INVOICE</p>
      <p style="margin:4px 0 0;font-size:12px;">Invoice: <strong>${escapeHtml(order.invoiceNumber)}</strong><br/>Order: ${escapeHtml(order.orderNumber)}<br/>Date: ${escapeHtml(order.createdAtLabel)} · Currency: ${escapeHtml(orderCurrency)}</p>
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;margin-top:20px;gap:24px;font-size:13px;">
    <div>
      <p style="margin:0 0 4px;font-weight:700;color:#16225b;">Billed &amp; Shipped To</p>
      <p style="margin:0;">${escapeHtml(order.customerName)}<br/>${escapeHtml(order.address)}<br/>${escapeHtml(order.city)}, ${escapeHtml(order.postalCode)}<br/>Phone: ${escapeHtml(order.phone)}<br/>Email: ${escapeHtml(order.email)}</p>
    </div>
    <div style="text-align:right;">
      <p style="margin:0 0 4px;font-weight:700;color:#16225b;">Fulfillment &amp; Payment</p>
      <p style="margin:0;">Shipping: ${escapeHtml(order.shippingMethodName)} (${escapeHtml(order.shippingEta)})<br/>Status: ${escapeHtml(order.status.toUpperCase())}${order.trackingNumber ? `<br/>Tracking: ${escapeHtml(order.trackingNumber)}` : ''}<br/>Payment: ${escapeHtml(paymentLabel(order.paymentMethod))}${order.paymentReference ? ` (${escapeHtml(order.paymentReference)})` : ''}<br/>Payment Status: ${escapeHtml(order.paymentStatus.toUpperCase())}</p>
    </div>
  </div>
  <table style="width:100%;border-collapse:collapse;margin-top:24px;font-size:13px;">
    <thead>
      <tr style="background:#f8ecf1;color:#16225b;">
        <th style="padding:10px 8px;text-align:left;">Product Description</th>
        <th style="padding:10px 8px;text-align:left;">HSN</th>
        <th style="padding:10px 8px;text-align:right;">Qty</th>
        <th style="padding:10px 8px;text-align:right;">Unit</th>
        <th style="padding:10px 8px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div style="margin-top:20px;margin-left:auto;max-width:320px;font-size:13px;">
    <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Gross Subtotal</span><span>${escapeHtml(fmt(order.subtotal))}</span></div>
    ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#2c6b49;"><span>Promo (${escapeHtml(order.promoCode || '')})</span><span>-${escapeHtml(fmt(order.discount))}</span></div>` : ''}
    <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Taxable Value</span><span>${escapeHtml(fmt(taxableValue))}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>CGST (${halfRate}%)</span><span>${escapeHtml(fmt(cgst))}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>SGST (${halfRate}%)</span><span>${escapeHtml(fmt(sgst))}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Total GST (${taxRatePct}%)</span><span>${escapeHtml(fmt(order.taxAmount))}</span></div>
    <div style="display:flex;justify-content:space-between;padding:4px 0;color:#2c6b49;"><span>Shipping (${escapeHtml(order.shippingMethodName)})</span><span>${order.shippingCost === 0 ? 'FREE' : escapeHtml(fmt(order.shippingCost))}</span></div>
    <div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:2px solid #16225b;font-weight:700;font-size:15px;"><span>Grand Total (${escapeHtml(orderCurrency)})</span><span>${escapeHtml(fmt(order.total))}</span></div>
  </div>
  <p style="margin-top:32px;font-size:11px;color:#6b4a5b;border-top:1px solid #ead6df;padding-top:12px;">Thank you for shopping with MEVIQUE. Free Shipping included · 24-Hour Free Cancellation available in Track / Cancel Order.</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${order.invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`GST Tax Invoice ${order.invoiceNumber}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16225B]/50 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        id="mevique-printable-invoice"
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#EAD6DF] bg-white p-6 shadow-2xl md:p-8 print:max-h-none print:border-none print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden during print) */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAD6DF] pb-4 print:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
            Official GST Tax Invoice · {order.invoiceNumber}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3.5 py-1.5 text-xs font-medium text-[#16225B] hover:border-[#8E1742] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Invoice</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#8E1742] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#701033] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5CED8] text-[#543746] hover:bg-[#F8ECF1] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Invoice Document Body */}
        <div className="flex flex-col justify-between gap-6 border-b-2 border-[#8E1742] pb-6 sm:flex-row">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#16225B]">
              MEVIQUE
            </h2>
            <p className="mt-1 text-xs text-[#6B4A5B]">
              Inspired by Quality · Sanitary &amp; Botanical Care
              <br />
              https://meviqueindia.shop · @meviqueindia
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm font-bold uppercase tracking-wider text-[#8E1742]">
              GST Tax Invoice
            </p>
            <p className="mt-1 text-xs text-[#1A1A3A] tabular-nums">
              Invoice #: <span className="font-semibold">{order.invoiceNumber}</span>
              <br />
              Order #: <span className="font-semibold">{order.orderNumber}</span>
              <br />
              Issued: {order.createdAtLabel} · {orderCurrency}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-wider text-[#16225B]">
              Billing &amp; Shipping Address
            </p>
            <p className="mt-2 leading-relaxed text-[#4E3543]">
              <span className="font-semibold text-[#1A1A3A]">{order.customerName}</span>
              <br />
              {order.address}
              <br />
              {order.city}, {order.postalCode}
              <br />
              Phone: {order.phone}
              <br />
              Email: {order.email}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="font-semibold uppercase tracking-wider text-[#16225B]">
              Shipping &amp; Payment
            </p>
            <p className="mt-2 leading-relaxed text-[#4E3543]">
              Shipping: <span className="font-medium text-[#1A1A3A]">{order.shippingMethodName}</span> ({order.shippingEta})
              <br />
              Order Status: <span className="font-semibold uppercase text-[#8E1742]">{order.status}</span>
              {order.trackingNumber && (
                <>
                  <br />
                  Tracking #: <span className="font-mono font-semibold text-[#16225B]">{order.trackingNumber}</span>
                </>
              )}
              <br />
              Payment: <span className="font-medium text-[#1A1A3A]">{paymentLabel(order.paymentMethod)}</span>
              {order.paymentReference && (
                <>
                  <br />
                  Ref: <span className="font-mono text-[#16225B]">{order.paymentReference}</span>
                </>
              )}
              <br />
              Payment Status: <span className="font-semibold uppercase">{order.paymentStatus}</span>
            </p>
          </div>
        </div>

        {/* Itemized Table with HSN */}
        <div className="mt-7 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-[#EAD6DF] bg-[#F8ECF1] text-[#16225B]">
                <th className="px-3 py-2.5 font-semibold">Item Description</th>
                <th className="px-3 py-2.5 font-semibold">HSN</th>
                <th className="px-3 py-2.5 text-right font-semibold">Qty</th>
                <th className="px-3 py-2.5 text-right font-semibold">Unit Price</th>
                <th className="px-3 py-2.5 text-right font-semibold">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4E6EC]">
              {order.items.map((item) => (
                <tr key={`${item.productId}-${item.variantId}`}>
                  <td className="px-3 py-3">
                    <p className="font-medium text-[#16225B]">{item.name}</p>
                    <p className="text-[11px] text-[#6B4A5B]">{item.variantLabel}</p>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-[#543746]">
                    9619
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-[#1A1A3A]">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-[#1A1A3A]">
                    {fmt(item.price)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-[#16225B]">
                    {fmt(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* GST Tax & Totals Block */}
        <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="space-y-2 text-xs text-[#6B4A5B]">
            {order.giftNote && (
              <p className="max-w-sm rounded-lg border border-[#EAD6DF] bg-[#FDF7F9] p-3 italic text-[#4E3543]">
                Care Card Note: “{order.giftNote}”
              </p>
            )}
            <p className="max-w-sm text-[11px] text-[#6B4A5B]">
              Tax Breakdown: {taxRatePct}% GST split equally into {halfRate}% CGST + {halfRate}% SGST on taxable value. Shipping is Free on all orders.
            </p>
          </div>

          <div className="w-full max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-[#543746]">
              <span>Gross Subtotal</span>
              <span className="tabular-nums">{fmt(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#2C6B49]">
                <span>Promo Discount ({order.promoCode})</span>
                <span className="tabular-nums">-{fmt(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#543746]">
              <span>Taxable Value</span>
              <span className="tabular-nums">{fmt(taxableValue)}</span>
            </div>
            <div className="flex justify-between text-[#543746]">
              <span>CGST ({halfRate}%)</span>
              <span className="tabular-nums">{fmt(cgst)}</span>
            </div>
            <div className="flex justify-between text-[#543746]">
              <span>SGST ({halfRate}%)</span>
              <span className="tabular-nums">{fmt(sgst)}</span>
            </div>
            <div className="flex justify-between font-medium text-[#16225B]">
              <span>Total GST ({taxRatePct}%)</span>
              <span className="tabular-nums">{fmt(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-[#2C6B49]">
              <span>Shipping ({order.shippingMethodName})</span>
              <span className="font-semibold tabular-nums">
                {order.shippingCost === 0 ? 'FREE' : fmt(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between border-t-2 border-[#16225B] pt-2.5 text-sm font-bold text-[#16225B]">
              <span>Grand Total ({orderCurrency})</span>
              <span className="tabular-nums">{fmt(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="mt-8 border-t border-[#EAD6DF] pt-4 text-[11px] text-[#876576]">
          Thank you for choosing MEVIQUE. Discreetly packed with Free Shipping · 24-Hour Free Cancellation available in Track / Cancel Order.
        </p>
      </div>
    </div>
  );
};
