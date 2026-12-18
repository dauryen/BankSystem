
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import api from "../api";

type Language = "mn" | "en";

interface Account {
    id: number;
    accountHolder: string;
    accountNumber: string;
    balance: number;
}

interface DepositProps {
    language: Language;
}

const translations = {
    mn: {
        title: "Дансанд мөнгө хийх",
        loading: "Данснуудыг ачаалж байна...",
        loadError: "Данснуудыг ачаалж чадсангүй.",
        selectAccount: "Данс сонгох",
        amount: "Мөнгөн дүн (MNT)",
        placeholder: "Мөнгөн дүн оруулна уу",
        deposit: "Мөнгө хийх",
        processing: "Боловсруулж байна...",
        success: "Мөнгө амжилттай хийгдлээ!",
        depositError: "Мөнгө хийхэд алдаа гарлаа. Дахин оролдоно уу.",
        selectError: "Данс сонгоно уу.",
        amountError: "Зөв мөнгөн дүн оруулна уу.",
        noAccounts: "Эхлээд данс нээх шаардлагатай.",
        balance: "Дансны үлдэгдэл",
    },
    en: {
        title: "Deposit Money",
        loading: "Loading accounts...",
        loadError: "Could not load accounts.",
        selectAccount: "Select Account",
        amount: "Amount (MNT)",
        placeholder: "Enter amount",
        deposit: "Deposit Money",
        processing: "Processing...",
        success: "Deposit completed successfully!",
        depositError: "Deposit failed. Please try again.",
        selectError: "Please select an account.",
        amountError: "Please enter a valid amount.",
        noAccounts: "You need to create an account first.",
        balance: "Account Balance",
    },
};

function Deposit({ language }: DepositProps) {
    const t = translations[language];

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [accountId, setAccountId] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load accounts
    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const response = await api.get<Account[]>("/api/accounts");

                setAccounts(response.data);

                if (response.data.length > 0) {
                    setAccountId(String(response.data[0].id));
                }
            } catch (err) {
                console.error("Accounts loading error:", err);
                setError(t.loadError);
            } finally {
                setLoading(false);
            }
        };

        fetchAccounts();
    }, []);

    // Handle Deposit
    const handleDeposit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const numericAmount = Number(amount);

        if (!accountId) {
            setError(t.selectError);
            return;
        }

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            setError(t.amountError);
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const response = await api.post<Account>(
                `/api/accounts/${accountId}/deposit`,
                null,
                {
                    params: {
                        amount: numericAmount,
                    },
                }
            );

            setAccounts((previous) =>
                previous.map((account) =>
                    account.id === response.data.id
                        ? response.data
                        : account
                )
            );

            setAmount("");
            setSuccess(t.success);

        } catch (err) {
            console.error("Deposit error:", err);
            setError(t.depositError);
        } finally {
            setProcessing(false);
        }
    };

    // Format money
    const formatMoney = (value: number) =>
        new Intl.NumberFormat(
            language === "mn" ? "mn-MN" : "en-US",
            {
                style: "currency",
                currency: "MNT",
                maximumFractionDigits: 2,
            }
        ).format(Number(value));

    if (loading) {
        return (
            <div className="panel">
                {t.loading}
            </div>
        );
    }

    return (
        <div className="panel">

            <div className="panel-header">
                <h3>{t.title}</h3>
            </div>

            {error && (
                <p className="auth-message">
                    {error}
                </p>
            )}

            {success && (
                <p>{success}</p>
            )}

            {accounts.length === 0 ? (
                <p>{t.noAccounts}</p>
            ) : (
                <form onSubmit={handleDeposit}>

                    <div>
                        <label htmlFor="account">
                            {t.selectAccount}
                        </label>

                        <select
                            id="account"
                            value={accountId}
                            onChange={(event) =>
                                setAccountId(event.target.value)
                            }
                            required
                        >
                            {accounts.map((account) => (
                                <option
                                    key={account.id}
                                    value={account.id}
                                >
                                    {account.accountHolder} - {account.accountNumber}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="amount">
                            {t.amount}
                        </label>

                        <input
                            id="amount"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder={t.placeholder}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={processing}
                    >
                        {processing
                            ? t.processing
                            : t.deposit}
                    </button>

                </form>
            )}

            {/* Account Balances */}
            <div className="accounts-list">

                {accounts.map((account) => (
                    <div
                        className="transaction"
                        key={account.id}
                    >
                        <div className="transaction-info">
                            <strong>
                                {account.accountHolder}
                            </strong>

                            <span>
                                {account.accountNumber}
                            </span>
                        </div>

                        <strong>
                            {formatMoney(account.balance)}
                        </strong>
                    </div>
                ))}

            </div>

        </div>
    );
}

export default Deposit;
