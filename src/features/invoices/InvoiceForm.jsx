import { useId, useState } from "react";
import Button from "../../components/ui/Button";
import InvoiceItemRow from "./InvoiceItemRow";
import InvoiceTotals from "./InvoiceTotals";
import InvoicePreview from "./InvoicePreview";
import { newItem, previewTotal, todayISO, validateDraft } from "./invoicesUtils";
export default function InvoiceForm({
  initialInvoice = null,
  options,
  onSubmit,
  onCancel,
  isPending,
  error
}) {
  const id = useId();
  const [values, setValues] = useState(() => ({
    invoice_number: initialInvoice?.invoice_number ?? "",
    client_id: initialInvoice?.client_id ?? "",
    project_id: initialInvoice?.project_id ?? "",
    issue_date: initialInvoice?.issue_date ?? todayISO(),
    due_date: initialInvoice?.due_date ?? "",
    notes: initialInvoice?.notes ?? "",
    items: initialInvoice?.items.length ? initialInvoice.items.map(item => ({
      rowId: item.id,
      description: item.description,
      quantity: String(item.quantity),
      unit_price: String(item.unit_price)
    })) : [newItem()]
  }));
  const [validationError, setValidationError] = useState("");
  const selectedClient = options.clients.find(client => client.id === values.client_id);
  const clientProjects = options.projects.filter(project => project.client_id === values.client_id);
  const total = previewTotal(values.items);
  function handleChange(event) {
    const {
      name,
      value
    } = event.target;
    setValidationError("");
    setValues(previous => ({
      ...previous,
      [name]: value,
      ...(name === "client_id" ? {
        project_id: ""
      } : {})
    }));
  }
  function handleItemChange(rowId, field, value) {
    setValidationError("");
    setValues(previous => ({
      ...previous,
      items: previous.items.map(item => item.rowId === rowId ? {
        ...item,
        [field]: value
      } : item)
    }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (isPending) return;
    setValidationError("");
    try {
      validateDraft(values);
    } catch (validation) {
      setValidationError(validation.message);
      return;
    }
    await onSubmit(values);
  }
  const liveInvoice = {
    ...values,
    status: "draft",
    total,
    amount_paid: "0",
    balance_due: total,
    seller_name: options.profile.business_name,
    seller_address: options.profile.address,
    bill_to_name: selectedClient?.company || selectedClient?.name,
    bill_to_address: selectedClient?.address
  };
  return <div className="invoice-editor-content">
      <form className="invoice-form invoice-panel" onSubmit={handleSubmit}>
        <fieldset disabled={isPending}>
          <legend className="sr-only">
            Invoice details and line items
        </legend>
          <div className="invoice-form-grid">
            <div className="invoice-field">
                <label htmlFor={`${id}-number`}>
                    Invoice number (required)

                </label>
              <input 
              id={`${id}-number`} 
              name="invoice_number" 
              value={values.invoice_number} 
              onChange={handleChange} 
              required placeholder="INV-0011" 
              />
            </div>
            <div className="invoice-field">
                <label htmlFor={`${id}-client`}>
                    Client (required)
                </label>
              <select id={`${id}-client`}
               name="client_id" 
               value={values.client_id} 
               onChange={handleChange} 
               required
               >
                <option value="">
                    Choose a client
                </option>
                {initialInvoice && !options.clients.some
                (client => client.id === initialInvoice.client_id)
                 && 
                 <option value={initialInvoice.client_id} disabled>
                  {initialInvoice.bill_to_name} (archived)
                </option>}
                {options.clients.map(client => 
                <option key={client.id} 
                value={client.id}>
                    {client.company || client.name}
                </option>)}
              </select>
            </div>
            <div className="invoice-field">
                <label htmlFor={`${id}-project`}>
                    Project (optional)
                </label>
              <select id={`${id}-project`}
               name="project_id" 
               value={values.project_id} 
               onChange={handleChange} 
               disabled={!values.client_id}>
                <option value="">
                    No linked project
                </option>
                {clientProjects.map(project => 
                <option key={project.id} 
                value={project.id}>{project.title}
                </option>)}
              </select>
            </div>
            <div className="invoice-field">
                <label htmlFor={`${id}-issue`}>
                    Issue date (required)
                </label>
              <input 
              id={`${id}-issue`} 
              type="date" 
              name="issue_date" 
              value={values.issue_date} 
              onChange={handleChange} required />
            </div>
            <div className="invoice-field">
                <label htmlFor={`${id}-due`}>
                    Due date (required)
                </label>
              <input 
              id={`${id}-due`} 
              type="date" 
              name="due_date" 
              min={values.issue_date} 
              value={values.due_date} 
              onChange={handleChange} required 
              />
            </div>
          </div>
          <h2 className="invoice-items-heading">
            Line items
          </h2>
          <p className="invoice-help">
            Use up to three decimal places for quantities and KWD prices.
          </p>
          <div className="invoice-item-list">
            {values.items.map((item, index) => 
            <InvoiceItemRow 
            key={item.rowId} 
            item={item} 
            index={index} 
            onChange={handleItemChange} 
            canRemove={values.items.length > 1} 
            onRemove={rowId => setValues(previous => ({
            ...previous,
            items: previous.items.filter(row => row.rowId !== rowId)
            }))}
            />
            )}
           </div>
          <Button variant="secondary" onClick={() => setValues(previous => ({
          ...previous,
          items: [...previous.items, newItem()]
         }))}
        >
            Add item
        </Button>
          <InvoiceTotals total={total} isDraft />
          <div className="invoice-field">
            <label htmlFor={`${id}-notes`}>
                Notes (optional)
            </label>
            <textarea 
            id={`${id}-notes`} 
            name="notes" 
            value={values.notes} 
            onChange={handleChange} rows={3}
             />
          </div>
        </fieldset>
        {(validationError || error) && 
        <p className="invoice-error" role="alert">
            {validationError || error}
        </p>}
        <div className="invoice-form-actions">
          <Button 
          variant="secondary" 
          onClick={onCancel} 
          disabled={isPending}>
            Cancel
        </Button>
          <Button 
          type="submit" 
          disabled={isPending || !selectedClient}>
            {isPending ? "Saving…" : "Save draft"}
        </Button>
        </div>
        {!selectedClient && values.client_id && 
        <p className="invoice-help">
            Select an active client before saving this draft.
        </p>}
      </form>
      <InvoicePreview invoice={liveInvoice} isLive />
    </div>;
}
