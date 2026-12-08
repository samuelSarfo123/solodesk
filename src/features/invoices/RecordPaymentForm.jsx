import { useId, useState } from "react";
import Button from "../../components/ui/Button";
import { formatMoney, todayISO, toThousandths } from "./invoicesUtils";
export default function RecordPaymentForm({
  invoice,
  onSubmit,
  onCancel,
  isPending,
  error
}) {
  const id = useId();
  const [values, setValues] = useState(() => ({
    amount: "",
    payment_date: todayISO(),
    reference: `PAY-${crypto.randomUUID()}`
  }));
  const maximum = toThousandths(invoice.balance_due) > 999999999999n ? "999999999.999" : invoice.balance_due;
  function handleChange(event) {
    const {
      name,
      value
    } = event.target;
    setValues(previous => ({
      ...previous,
      [name]: value
    }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (!isPending) await onSubmit(values);
  }
  return <form className="record-payment-form" onSubmit={handleSubmit}>
      <p className="invoice-help">
        Record money you have already received. This form does not charge a card or transfer money.
      </p>
      <p>
        Remaining balance:
        <strong>
        {formatMoney(invoice.balance_due)}
        </strong>
      </p>
      <fieldset disabled={isPending}>
        <legend className="sr-only">
            Payment details
        </legend>
        <div className="invoice-field">
            <label htmlFor={`${id}-amount`}>
                Amount (KWD)
            </label>
          <input 
          id={`${id}-amount`} 
          type="number" 
          name="amount" 
          value={values.amount} 
          min="0.001" max={maximum} 
          step="0.001" 
          onChange={handleChange} required 
          />
        </div>
        <div className="invoice-field">
            <label htmlFor={`${id}-date`}>
                Payment date
            </label>
          <input 
          id={`${id}-date`} 
          type="date" 
          name="payment_date" 
          value={values.payment_date}
           min={invoice.issue_date} 
           max={todayISO()} 
           onChange={handleChange} required 
           />
        </div>
        <div className="invoice-field">
            <label htmlFor={`${id}-reference`}>
                Unique reference
            </label>
          <input 
          id={`${id}-reference`} 
          name="reference" 
          value={values.reference} 
          onChange={handleChange} 
          required aria-describedby={`${id}-reference-help`} 
          />
          <p 
          id={`${id}-reference-help`} 
          className="invoice-help">
            Keep the generated reference, or use the unique bank transaction reference.
        </p>
        </div>
      </fieldset>
      {error && 
      <p className="invoice-error" role="alert">
        {error}
      </p>}
      <div className="invoice-form-actions">
        <Button 
        variant="secondary" 
        onClick={onCancel} 
        disabled={isPending}
        >
         Cancel
        </Button>
            <Button 
                type="submit" 
                disabled={isPending}>
                {isPending ? "Recording…" : "Record payment"}
         </Button>
        </div>
    </form>;
}
