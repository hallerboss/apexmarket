import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { secrets } from "base44:runtime";
import { adminOrderHtml, customerOrderHtml } from "../../shared/orderEmails.ts";

function hexToArrayBuffer(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes.buffer;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.text();
    const signature = req.headers.get("stripe-signature") || "";
    // Signing secret of the live "USA Wishlist order confirmations" endpoint
    const secret = secrets.get("STRIPE_WEBHOOK_SECRET_LIVE");
    if (!secret) {
      return Response.json({ error: "Webhook secret not configured" }, { status: 500 });
    }
    const parts = {};
    signature.split(",").forEach((p) => {
      const [k, v] = p.split("=");
      parts[k] = v;
    });
    if (!parts.t || !parts.v1) {
      return Response.json({ error: "Invalid signature header" }, { status: 400 });
    }
    const signedPayload = `${parts.t}.${body}`;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, hexToArrayBuffer(parts.v1), enc.encode(signedPayload));
    if (!valid) {
      return Response.json({ error: "Signature verification failed" }, { status: 400 });
    }
    const event = JSON.parse(body);
    const session = event.data?.object;
    const isPaidCheckout =
      ["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type) &&
      session.payment_status === "paid" &&
      session.metadata?.base44_test_checkout !== "true";
    if (isPaidCheckout) {
      const orderId = session.metadata?.order_id;
      const email = session.customer_details?.email || session.customer_email || "";
      const existing = orderId
        ? await base44.asServiceRole.entities.Order.get(orderId).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
        : null;
      // payment_method is only set here, so it marks orders already handled (Stripe can resend events)
      if (existing && existing.payment_method !== "Stripe") {
        await base44.asServiceRole.entities.Order.update(orderId, {
          status: "processing",
          payment_method: "Stripe",
          ...(email ? { customer_email: email } : {}),
        });
        try {
          const order = { ...existing, customer_email: email || existing.customer_email };
          // Customer confirmation
          if (order.customer_email) {
            try {
              await base44.asServiceRole.integrations.Core.SendEmail({
                to: order.customer_email,
                subject: `Your USA Wishlist order ${order.order_number || ""} is confirmed`,
                html: customerOrderHtml(order),
              });
            } catch (custErr) {
              console.error("Customer confirmation email failed:", custErr?.message || custErr);
            }
          }

          // Admin notification — new order alert
          try {
            const admins = await base44.asServiceRole.entities.User.filter({ role: "admin" }, "-created_date", 10);
            for (const a of admins) {
              if (a.email) {
                await base44.asServiceRole.integrations.Core.SendEmail({
                  to: a.email,
                  subject: `New Order — ${order.order_number || orderId}`,
                  html: adminOrderHtml(order),
                });
              }
            }
          } catch (adminErr) {
            console.error("Admin notification email failed:", adminErr?.message || adminErr);
          }

          // Increment total_sales for ordered products
          try {
            for (const item of (order.items || [])) {
              if (item.product_id) {
                const p = await base44.asServiceRole.entities.Product.get(item.product_id).catch(() => null);
                if (p) {
                  await base44.asServiceRole.entities.Product.update(item.product_id, {
                    total_sales: (p.total_sales || 0) + (item.quantity || 1)
                  });
                }
              }
            }
          } catch (salesErr) {
            console.error("Failed to update total_sales:", salesErr?.message || salesErr);
          }
        } catch (mailErr) {
          console.error("Order email notification failed:", mailErr?.message || mailErr);
        }
      }
    }
    return Response.json({ received: true });
  } catch (error) {
    console.error("stripeWebhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}