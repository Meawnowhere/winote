import { createClient } from "@/lib/supabase-server";
import OrderConfirmedClient from "@/components/OrderConfirmedClient";

export default async function OrderConfirmedPage({ searchParams }) {
  const { order: orderNumber } = await searchParams;

  let order = null;
  let items = [];

  if (orderNumber) {
    const supabase = await createClient();
    const { data: orderRow } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .single();

    if (orderRow) {
      order = orderRow;
      const { data: itemRows } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", orderRow.id);
      items = itemRows || [];
    }
  }

  const subtotal =
    order?.subtotal ?? items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryPrice = order?.delivery_price ?? 0;
  const total = order?.total ?? subtotal + deliveryPrice;

  return (
    <OrderConfirmedClient
      orderNumber={orderNumber}
      items={items}
      subtotal={subtotal}
      deliveryPrice={deliveryPrice}
      total={total}
    />
  );
}
