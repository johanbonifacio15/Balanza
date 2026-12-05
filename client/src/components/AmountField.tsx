import { handleAmountChange } from "../lib/amount";
import { TextField } from "./TextField";

type AmountFieldProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
};

// Campo de monto
export function AmountField({
    label,
    value,
    onChange,
    error,
}: AmountFieldProps) {
    return (
        <TextField
            label={label}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={value}
            onChange={(e) => handleAmountChange(e, onChange)}
            error={error}
        />
    );
}