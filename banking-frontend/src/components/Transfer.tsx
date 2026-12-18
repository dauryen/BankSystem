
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

interface TransferProps {
    language: Language;
}

const translations = {
    mn: {
        title: "Мөнгө шилжүүлэх",
        subtitle: "Өөр банкны данс руу мөнгөө аюулгүй шилжүүлээрэй.",
        transfer: "ШИЛЖҮҮЛЭГ",
        details: "Шилжүүлгийн мэдээллийг оруулна уу",
        secure: "Аюулгүй",
        loading: "Данснуудыг ачаалж байна...",
        loadError: "Данснуудыг ачаалж чадсангүй.",
        fromAccount: "Илгээгчийн данс",
        availableBalance: "Боломжит үлдэгдэл",
        receiverAccount: "Хүлээн авагчийн дансны дугаар",
        receiverPlaceholder: "Хүлээн авагчийн дансны дугаарыг оруулна уу",
        amount: "Шилжүүлэх мөнгөн дүн",
        amountPlaceholder: "0.00",
        processing: "Боловсруулж байна...",
        transferButton: "Мөнгө шилжүүлэх",
        success: "Мөнгө амжилттай шилжүүлэгдлээ!",
        transferError: "Шилжүүлэг амжилтгүй боллоо. Дансны дугаараа шалгаад дахин оролдоно уу.",
        selectError: "Илгээгчийн дансыг сонгоно уу.",
        receiverError: "Хүлээн авагчийн дансны дугаарыг оруулна уу.",
        amountError: "Зөв мөнгөн дүн оруулна уу.",
        insufficient: "Дансны үлдэгдэл хүрэлцэхгүй байна.",
        noAccounts: "Эхлээд данс нээх шаардлагатай.",
        secureTitle: "Аюулгүй гүйлгээ",
        secureText: "Шилжүүлэг нь баталгаажуулалт болон дансны үлдэгдлийн шалгалтаар хамгаалагдана.",
    },
    en: {
        title: "Transfer Money",
        subtitle: "Send money securely to another bank account.",
        transfer: "TRANSFER",
        details: "Enter transfer details",
        secure: "Secure",
        loading: "Loading accounts...",
        loadError: "Could not load accounts.",
        fromAccount: "From account",
        availableBalance: "Available balance",
        receiverAccount: "Receiver account number",
        receiverPlaceholder: "Enter receiver account number",
        amount: "Amount to transfer",
        amountPlaceholder: "0.00",
        processing: "Processing...",
        transferButton: "Transfer Money",
        success: "Money transferred successfully!",
        transferError: "Transfer failed. Check the account number and try again.",
        selectError: "Please select a source account.",
        receiverError: "Please enter the receiver account number.",
        amountError: "Please enter a valid amount.",
        insufficient: "Insufficient balance.",
        noAccounts: "You need to create an account first.",
        secureTitle: "Secure transaction",
        secureText: "Transfers are protected by authentication and account balance verification.",
    },
};

function Transfer({ language }: TransferProps) {
    const t = translations[language];

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [fromAccountId, setFromAccountId] = useState("");
    const [toAccountNumber, setToAccountNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const response = await api.get<Account[]>("/api/accounts");
                setAccounts(response.data);

                if (response.data.length > 0) {
                    setFromAccountId(String(response.data[0].id));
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

    const selectedAccount = accounts.find(
        (account) => String(account.id) === fromAccountId
    );

    const formatMoney = (value: number) =>
        new Intl.NumberFormat(
            language === "mn" ? "mn-MN" : "en-US",
            {
                style: "currency",
                currency: "MNT",
                maximumFractionDigits: 2,
            }
        ).format(Number(value));

    const handleTransfer = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const numericAmount = Number(amount);

        if (!fromAccountId) {
            setError(t.selectError);
            return;
        }

        if (!toAccountNumber.trim()) {
            setError(t.receiverError);
            return;
        }

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            setError(t.amountError);
            return;
        }

        if (selectedAccount && numericAmount > selectedAccount.balance) {
            setError(t.insufficient);
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            await api.post(
                `/api/accounts/${fromAccountId}/transfer`,
                null,
                {
                    params: {
                        toAccountNumber: toAccountNumber.trim(),
                        amount: numericAmount,
                    },
                }
            );

            const response = await api.get<Account[]>("/api/accounts");
            setAccounts(response.data);

            setAmount("");
            setToAccountNumber("");
            setSuccess(t.success);

        } catch (err) {
            console.error("Transfer error:", err);
            setError(t.transferError);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="panel">
                {t.loading}
            </div>
        );
    }

    return (
        <div className="withdraw-page">

            <div className="withdraw-heading">
                <div>
                    <h2>{t.title}</h2>
                    <p>{t.subtitle}</p>
                </div>

                <div className="withdraw-icon">↗</div>
            </div>

            <div className="withdraw-card">

                <div className="withdraw-card-title">
                    <div>
                        <span className="withdraw-label">
                            {t.transfer}
                        </span>

                        <h3>{t.details}</h3>
                    </div>

                    <span className="withdraw-badge">
                        {t.secure}
                    </span>
                </div>

                {error && (
                    <div className="withdraw-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="withdraw-success">
                        {success}
                    </div>
                )}

                {accounts.length === 0 ? (
                    <p>{t.noAccounts}</p>
                ) : (
                    <form onSubmit={handleTransfer}>

                        <div className="withdraw-field">
                            <label htmlFor="from-account">
                                {t.fromAccount}
                            </label>

                            <select
                                id="from-account"
                                value={fromAccountId}
                                onChange={(event) =>
                                    setFromAccountId(event.target.value)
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

                        {selectedAccount && (
                            <div className="withdraw-balance">
                                <span>{t.availableBalance}</span>

                                <strong>
                                    {formatMoney(selectedAccount.balance)}
                                </strong>
                            </div>
                        )}

                        <div className="withdraw-field">
                            <label htmlFor="to-account">
                                {t.receiverAccount}
                            </label>

                            <input
                                id="to-account"
                                type="text"
                                value={toAccountNumber}
                                onChange={(event) =>
                                    setToAccountNumber(event.target.value)
                                }
                                placeholder={t.receiverPlaceholder}
                                required
                            />
                        </div>

                        <div className="withdraw-field">
                            <label htmlFor="transfer-amount">
                                {t.amount}
                            </label>

                            <div className="withdraw-input-wrapper">
                                <input
                                    id="transfer-amount"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(event) =>
                                        setAmount(event.target.value)
                                    }
                                    placeholder={t.amountPlaceholder}
                                    required
                                />

                                <span>MNT</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="withdraw-button"
                            disabled={processing}
                        >
                            {processing
                                ? t.processing
                                : `${t.transferButton} →`}
                        </button>

                    </form>
                )}
            </div>

            <div className="withdraw-info">
                <span>🔒</span>

                <div>
                    <strong>{t.secureTitle}</strong>

                    <p>{t.secureText}</p>
                </div>
            </div>

        </div>
    );
}

export default Transfer;
