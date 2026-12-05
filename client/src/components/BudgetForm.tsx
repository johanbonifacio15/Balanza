import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useBudgets, useCreateBudget } from "../hooks/useBudgets";
import { useCategories } from "../hooks/useCategories";
import {
    fieldClass,
    fieldErrorClass,
    primaryButtonClass,
} from "../lib/styles";
import { hasErrors, validateBudget } from "../lib/validation";
import type { FieldErrors } from "../lib/validation";
import type { Currency } from "../types";
import { AmountField } from "./AmountField";

export function BudgetForm() {
    const createBudget = useCreateBudget();
    const { data: categories } = useCategories();
    const { data: budgets } = useBudgets();

    const [categoryId, setCategoryId] = useState("");
    const [amount, setAmount] = useState("");
    const [currency, setCurrency] = useState<Currency>("DOP");
    const [errors, setErrors] = useState<FieldErrors>({});

    const available = categories?.filter(
        (category) =>
            !budgets?.some(
                (budget) =>
                    budget.categoryId === category.id &&
                    budget.currency === currency,
            ),
    );

    function clearError(field: keyof FieldErrors) {
        setErrors((current) => ({ ...current, [field]: undefined }));
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const found = validateBudget(categoryId, amount);

        setErrors(found);

        if (hasErrors(found)) {
            return;
        }

        createBudget.mutate(
            { categoryId: Number(categoryId), amount: Number(amount), currency },
            {
                onSuccess: () => {
                    setCategoryId("");
                    setAmount("");
                },
            },
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="glass rounded-2xl p-5"
        >
            <h2 className="text-sm font-semibold">Nuevo presupuesto</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                    <label className="block text-sm font-medium">
                        Categoría
                        <select
                            value={categoryId}
                            onChange={(e) => {
                                setCategoryId(e.target.value);
                                clearError("categoryId");
                            }}
                            className={
                                errors.categoryId ? fieldErrorClass : fieldClass
                            }
                        >
                            <option value="">Elige una categoría</option>
                            {available?.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    {errors.categoryId && (
                        <p role="alert" className="mt-1 text-sm text-expense">
                            {errors.categoryId}
                        </p>
                    )}
                </div>

                <label className="block text-sm font-medium">
                    Moneda
                    <select
                        value={currency}
                        onChange={(e) => {
                            setCurrency(e.target.value as Currency);
                            setCategoryId("");
                        }}
                        className={fieldClass}
                    >
                        <option value="DOP">Pesos (DOP)</option>
                        <option value="USD">Dólares (USD)</option>
                    </select>
                </label>

                <AmountField
                    label="Límite mensual"
                    value={amount}
                    onChange={(value) => {
                        setAmount(value);
                        clearError("amount");
                    }}
                    error={errors.amount}
                />
            </div>

            {categories && categories.length === 0 && (
                <p className="mt-4 text-sm text-muted">
                    Primero crea tus categorías en{" "}
                    <Link to="/categories" className="text-primary underline">
                        Categorías
                    </Link>
                    .
                </p>
            )}

            {createBudget.isError && (
                <p className="mt-4 text-sm text-expense">
                    {createBudget.error.message}
                </p>
            )}

            <button
                type="submit"
                disabled={createBudget.isPending}
                className={`${primaryButtonClass} mt-5`}
            >
                {createBudget.isPending ? "Guardando..." : "Guardar"}
            </button>
        </form>
    );
}