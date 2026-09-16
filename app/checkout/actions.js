"use server";

import { createClient } from "@/lib/supabase-server";
import { sendNewOrderEmail } from "@/lib/order-notifications";

function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(100 + Math.random() * 900);
  return `WIN-${stamp}${rand}`;
}

function buildOrderNotes(notes, items) {
  const customItems = (items || [])
    .filter((item) => item?.build)
    .map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      build: item.build,
    }));

  if (!customItems.length) return notes || null;

  const detailBlock = [
    "WINOTE_CUSTOMIZATION_DETAILS",
    JSON.stringify(customItems),
  ].join("\n");
  return [notes, detailBlock].filter(Boolean).join("\n\n");
}

export async function submitOrder(payload) {
  const {
    firstName,
    lastName,
    phone,
    instagram,
    wilaya,
    commune,
    address,
    deliveryType,
    deliveryPrice,
    notes,
    giftNotes,
    giftNoteText,
    items,
    subtotal,
    total,
  } = payload || {};

  if (!firstName || !lastName || !phone || !address || !wilaya || !commune) {
    return { error: "Missing required fields." };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Your cart is empty." };
  }

  const supabase = await createClient();
  const orderNumber = generateOrderNumber();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      first_name: firstName,
      last_name: lastName,
      phone,
      instagram: instagram || null,
      wilaya,
      commune,
      address,
      delivery_type: deliveryType,
      delivery_price: deliveryPrice || 0,
      subtotal: subtotal || 0,
      notes: buildOrderNotes(
        [
          notes,
          giftNotes
            ? ["GIFT_NOTE_REQUESTED (+50 DA)", giftNoteText?.trim() || ""]
                .filter(Boolean)
                .join("\n")
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
        items,
      ),
      total: total || 0,
      status: "pending",
    })
    .select("id, order_number")
    .single();

  if (orderError) {
    console.error("submitOrder: failed to insert order", orderError);
    return { error: orderError.message };
  }

  const itemRows = items.map((item) => ({
    order_id: order.id,
    name_en: item.name,
    name_ar: item.nameAr || null,
    quantity: item.quantity,
    price: item.price,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(itemRows);

  if (itemsError) {
    console.error("submitOrder: failed to insert order_items", itemsError);
    // Order row exists but items failed — surface this rather than pretending it worked.
    return { error: itemsError.message };
  }

  // Notify the shop owner by email. This never blocks or fails the order
  // itself — the order is already saved above regardless of whether the
  // email goes out.
  try {
    await sendNewOrderEmail({
      orderNumber: order.order_number,
      firstName,
      lastName,
      phone,
      instagram,
      address,
      commune,
      wilaya,
      deliveryType,
      deliveryPrice,
      subtotal,
      total,
      items: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
    });
  } catch (err) {
    console.error("submitOrder: sendNewOrderEmail failed", err);
  }

  return { orderNumber: order.order_number };
}
