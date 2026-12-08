import { useId } from "react";
import Button from "../../components/ui/Button";
import { formatMoney, previewLineTotal } from "./invoicesUtils";
export default function InvoiceItemRow({
  item,
  index,
  onChange,
  onRemove,
  canRemove
}) {
  const id = useId();
  return <div className="invoice-item-row">
      <div className="invoice-field invoice-item-description">
        <label htmlFor={`${id}-description`}>
            Item {index + 1} description
        </label>
        <input 
        id={`${id}-description`} 
        value={item.description} 
        required onChange={event => 
        onChange(item.rowId, "description", event.target.value)} 
        />
      </div>
      <div className="invoice-field">
        <label htmlFor={`${id}-quantity`}>
            Quantity
        </label>
        <input 
        id={`${id}-quantity`} 
        type="number" 
        min="0.001" 
        max="9999999.999" 
        step="0.001" 
        value={item.quantity} 
        required onChange={event => 
        onChange(item.rowId, "quantity", event.target.value)} 
        />
      </div>
      <div className="invoice-field">
        <label htmlFor={`${id}-price`}>
            Unit price (KWD)
        </label>
        <input 
        id={`${id}-price`} 
        type="number" 
        min="0" 
        max="999999999.999"
        step="0.001" 
        value={item.unit_price} 
        required onChange={event => 
        onChange(item.rowId, "unit_price", event.target.value)}
        />
      </div>
      <div className="invoice-item-total">
        <span>
            Line total
        </span>
        <strong>
            {formatMoney(previewLineTotal(item))}
        </strong>
        </div>
      <Button 
      variant="secondary" 
      onClick={() => 
      onRemove(item.rowId)} 
      disabled={!canRemove} 
      aria-label={`Remove invoice item ${index + 1}`}>
        Remove
     </Button>
    </div>;
}
