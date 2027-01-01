const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;

const itemRows = (order) =>
  (order.items || [])
    .map(
      (it) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee;">${esc(it.name)}<br><span style="color:#777;font-size:13px;">Qty ${esc(it.quantity)}</span></td>
        <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;vertical-align:top;">${money(it.price * it.quantity)}</td>
      </tr>`
    )
    .join("");

const summary = (order) => `
  <h3 style="font-size:15px;margin:24px 0 4px;">Order summary</h3>
  <table style="width:100%;border-collapse:collapse;font-size:14px;">
    ${itemRows(order)}
    <tr><td style="padding:10px 0 2px;">Subtotal</td><td style="padding:10px 0 2px;text-align:right;">${money(order.subtotal)}</td></tr>
    <tr><td style="padding:2px 0;">Shipping</td><td style="padding:2px 0;text-align:right;">${order.shipping ? money(order.shipping) : "Free"}</td></tr>
    <tr><td style="padding:6px 0;font-weight:700;">Total</td><td style="padding:6px 0;text-align:right;font-weight:700;">${money(order.total)}</td></tr>
  </table>
  <h3 style="font-size:15px;margin:24px 0 4px;">Shipping details</h3>
  <p style="font-size:14px;line-height:1.6;margin:0;">
    ${esc(order.customer_name)}<br>
    ${esc(order.shipping_address || "No address provided")}
    ${order.customer_phone ? `<br>Phone: ${esc(order.customer_phone)}` : ""}
    ${order.tracking_number ? `<br>Tracking number: <strong>${esc(order.tracking_number)}</strong>` : ""}
  </p>`;

const wrap = (content) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#111;">
    <h2 style="font-size:20px;margin:0 0 16px;">USA Wishlist</h2>${content}</div>`;

export const customerOrderHtml = (order) =>
  wrap(`<p>Hi ${esc(order.customer_name || "there")},</p>
    <p>Thank you for your order. Your payment is confirmed and we're preparing your items for shipment.</p>
    <p>Order number: <strong>${esc(order.order_number)}</strong></p>
    ${summary(order)}
    <p style="margin-top:24px;">We'll email you again when your order ships.</p>`);

export const adminOrderHtml = (order) =>
  wrap(`<p><strong>New order ${esc(order.order_number)}</strong></p>
    <p>Customer email: ${esc(order.customer_email)}</p>
    ${summary(order)}`);