import "./ui.css"
export default function Button({ children, variant="primary", type="button", disabled=false, className="", ...props }) {
return(
    <button 
    {...props}
    type={type}
    disabled={disabled}
    className={`button button--${variant} ${className}`}>
        {children}
    </button>
)
}