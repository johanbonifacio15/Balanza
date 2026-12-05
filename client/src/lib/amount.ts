import type { ChangeEvent } from "react";

const MAX_INTEGER_DIGITS = 10;
const MAX_DECIMALS = 2;


export function cleanAmount(raw: string) {
    // Todo lo que no sea dígito o punto se descarta
    const onlyNumbers = raw.replace(/[^\d.]/g, "");

    const [integer, ...rest] = onlyNumbers.split(".");

    const whole = integer.slice(0, MAX_INTEGER_DIGITS).replace(/^0+(?=\d)/, "");

    if (rest.length === 0) {
        return whole;
    }

    const decimals = rest[0].slice(0, MAX_DECIMALS);

    // Un punto al inicio se escribe como "0."
    return `${whole || "0"}.${decimals}`;
}

// Mensaje de error si el monto no sirve y undefined si esta correcto
export function validateAmount(value: string) {
    if (!value) {
        return "Escribe un monto";
    }

    if (!(Number(value) > 0)) {
        return "El monto debe ser mayor que cero";
    }

    return undefined;
}

export function handleAmountChange(
    event: ChangeEvent<HTMLInputElement>,
    setValue: (value: string) => void,
) {
    const input = event.target;
    const caret = input.selectionStart ?? input.value.length;
    const clean = cleanAmount(input.value);
    const removed = input.value.length - clean.length;

    setValue(clean);

    if (removed > 0) {
        requestAnimationFrame(() => {
            const position = Math.max(caret - removed, 0);

            input.setSelectionRange(position, position);
        });
    }
}