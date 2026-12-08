import { FiAlertCircle } from "react-icons/fi";
import Button from "./Button";
export default function ErrorState({ 
     title="Something went wrong", 
     message = "We couldn’t load this information. Please try again.",
     onRetry,
     isRetrying = false,
 }) {

    return (
        <div className="error-state">
            <span className="error-state-icon" aria-hidden="true" >
                <FiAlertCircle />
            </span>

            <div role="alert">
                <h2 className="error-state-title">{title}</h2>
                <p className="error-state-message">{message}</p>
            </div>

              {onRetry && (
                <Button
                variant="secondary"
                onClick={onRetry}
                disabled={isRetrying}
                >
                {isRetrying ? "Trying again…" : "Try again"}
                </Button>
            )}
        </div>
    )

}