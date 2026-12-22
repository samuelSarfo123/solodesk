import { supabase } from "../../lib/Supabase.js";

export async function getInvoiceNotifications() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error("Please sign in to view notifications.");
  }

  const { data, count, error } = await supabase
    .from("freelancer_invoice_summary")
    .select(
      "id, invoice_number, bill_to_name, due_date, balance_due",
      { count: "exact" }
    )
    .eq("owner_id", user.id)
    .eq("status", "issued")
    .eq("display_status", "overdue")
    .gt("balance_due", 0)
    .order("due_date", { ascending: true })
    .order("id")
    .limit(5);

  if (error) throw error;

  return {
    ownerId: user.id,
    items: data ?? [],
    count: count ?? 0,
  };
}