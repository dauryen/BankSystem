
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

interface WithdrawProps {
    language: Language;
}

const translations = {
    mn: {
        title: "Мөнгө авах",
        subtitle: "Банкны данснаасаа мөнгөө аюулгүй аваарай.",
        withdrawal: "МӨНГӨ АВАХ",
        details: "Мөнгө авах мэдээллийг оруулна уу",
        secure: "Аюулгүй",
        loading: "Данснуудыг ачаалж байна...",
        loadError: "Данснуудыг ачаалж чадсангүй.",
        selectAccount: "Данс сонгох",
        availableBalance: "Боломжит үлдэгдэл",
        amount: "Авах мөнгөн дүн",
        placeholder: "0.00",
        processing: "Боловсруулж байна...",
        withdraw: "Мөнгө авах",
        success: "Мөнгө амжилттай авлаа!",
        withdrawError: "Мөнгө авахад алдаа гарлаа. Дахин оролдоно уу.",
        selectError: "Данс сонгоно уу.",
        amountError: "Зөв мөнгөн дүн оруулна уу.",
        insufficient: "Дансны үлдэгдэл хүрэлцэхгүй байна.",
        noAccounts: "Эхлээд данс нээх шаардлагатай.",
        secureTitle: "Аюулгүй гүйлгээ",
        secureText: "Таны мөнгө авах гүйлгээ дансны баталгаажуулалт болон үлдэгдлийн шалгалтаар хамгаалагдана.",
    },
    en: {
        title: "Withdraw Money",
        subtitle: "Withdraw money from your bank account securely.",
        withdrawal: "WITHDRAWAL",
        details: "Enter withdrawal details",
        secure: "Secure",
        loading: "Loading accounts...",
        loadError: "Could not load accounts.",
        selectAccount: "Select account",
        availableBalance: "Available balance",
        amount: "Amount to withdraw",
        placeholder: "0.00",
        processing: "Processing...",
        withdraw: "Withdraw Money",
        success: "Money withdrawn successfully!",
        withdrawError: "Withdrawal failed. Please try again.",
        selectError: "Please select an account.",
        amountError: "Please enter a valid amount.",
        insufficient: "Insufficient balance.",
        noAccounts: "You need to create an account first.",
        secureTitle: "Secure transaction",
        secureText: "Your withdrawal is protected by account authentication and balance verification.",
    },
};

function Withdraw({ language }: WithdrawProps) {
    const t = translations[language];

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [accountId, setAccountId] = useState("");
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
                    setAccountId(String(response.data[0].id));
                }
            } catch (err) {
                console.error(err);
                setError(t.loadError);
            } finally {
                setLoading(false);
            }
        };

        fetchAccounts();
    }, []);

    const selectedAccount = accounts.find(
        (account) => String(account.id) === accountId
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

    const handleWithdraw = async (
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

        if (selectedAccount && numericAmount > selectedAccount.balance) {
            setError(t.insufficient);
            return;
        }

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const response = await api.post<Account>(
                `/api/accounts/${accountId}/withdraw`,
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
            console.error("Withdraw error:", err);
            setError(t.withdrawError);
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
                            {t.withdrawal}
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
                    <form onSubmit={handleWithdraw}>

                        <div className="withdraw-field">
                            <label htmlFor="withdraw-account">
                                {t.selectAccount}
                            </label>

                            <select
                                id="withdraw-account"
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

                        {selectedAccount && (
                            <div className="withdraw-balance">
                                <span>{t.availableBalance}</span>

                                <strong>
                                    {formatMoney(selectedAccount.balance)}
                                </strong>
                            </div>
                        )}

                        <div className="withdraw-field">
                            <label htmlFor="withdraw-amount">
                                {t.amount}
                            </label>

                            <div className="withdraw-input-wrapper">
                                <input
                                    id="withdraw-amount"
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
                                : `${t.withdraw} →`}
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

export default Withdraw;
