import { redirect } from "next/navigation";

/** /orders (linked from WhatsApp messages): the order list lives on My purchases. */
export default function OrdersPage() {
  redirect("/account/purchases");
}
