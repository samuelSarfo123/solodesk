export function toThousandths(value) {
  const text = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,3})?$/.test(text)) {
    throw new Error("Use a positive number or zero, with at most three decimal places.");
  }
  const [whole, fraction = ""] = text.split(".");
  return BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, "0"));
}
export function fromThousandths(value) {
  const negative = value < 0n;
  const amount = negative ? -value : value;
  return `${negative ? "-" : ""}${amount / 1000n}.${String(amount % 1000n).padStart(3, "0")}`;
}
export function formatMoney(value = "0") {
  const text = String(value);
  const negative = text.startsWith("-");
  const amount = toThousandths(negative ? text.slice(1) : text);
  const whole = new Intl.NumberFormat("en-KW").format(amount / 1000n);
  return `${negative ? "-" : ""}KWD ${whole}.${String(amount % 1000n).padStart(3, "0")}`;
}
export function lineTotal(item) {
  const quantity = toThousandths(item.quantity);
  const price = toThousandths(item.unit_price);
  return fromThousandths((quantity * price + 500n) / 1000n);
}
export function draftTotal(items) {
  return fromThousandths(items.reduce((sum, item) => sum + toThousandths(lineTotal(item)), 0n));
}

// Empty/partially typed fields are valid while typing, but not on submission.
export function previewLineTotal(item) {
  try {
    return lineTotal(item);
  } catch {
    return "0.000";
  }
}
export function previewMoney(value) {
  try {
    return formatMoney(value || "0");
  } catch {
    return "KWD —";
  }
}
export function previewTotal(items) {
  return fromThousandths(items.reduce((sum, item) => sum + toThousandths(previewLineTotal(item)), 0n));
}
export function todayISO() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function formatDate(value) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium"
  }).format(new Date(`${value}T00:00:00`));
}
export function newItem() {
  return {
    rowId: crypto.randomUUID(),
    description: "",
    quantity: "1",
    unit_price: ""
  };
}
export function validateDraft(values) {
  if (!values.invoice_number.trim()) throw new Error("Enter an invoice number.");
  if (!values.client_id) throw new Error("Choose a client.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.issue_date) || !/^\d{4}-\d{2}-\d{2}$/.test(values.due_date)) {
    throw new Error("Enter an issue date and a due date.");
  }
  if (values.due_date < values.issue_date) throw new Error("The due date cannot be before the issue date.");
  if (!values.items.length) throw new Error("Add at least one invoice item.");
  values.items.forEach((item, index) => {
    if (!item.description.trim()) throw new Error(`Enter a description for item ${index + 1}.`);
    const quantity = toThousandths(item.quantity);
    const price = toThousandths(item.unit_price);
    if (quantity <= 0n || quantity > 9999999999n) throw new Error(`Check the quantity for item ${index + 1}.`);
    if (price > 999999999999n) throw new Error(`Check the unit price for item ${index + 1}.`);
    if (toThousandths(lineTotal(item)) > 9999999999999999n) throw new Error(`The total for item ${index + 1} is too large.`);
  });
}
