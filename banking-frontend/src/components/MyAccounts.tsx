
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Wallet, X, UserRound, Sparkles } from "lucide-react";
import api from "../api";

type Language = "mn" | "en";

interface Account {
    id: number;
    accountHolder: string;
    accountNumber: string;
    balance: number;
}

interface MyAccountsProps {
    language: Language;
}

const translations = {
    mn: {
        title: "Миний дансууд",
        cancel: "Болих",
        addAccount: "Данс нэмэх",
        accountHolder: "Данс эзэмшигчийн нэр",
        placeholder: "Данс эзэмшигчийн нэрээ оруулна уу",
        createAccount: "Данс үүсгэх",
        creating: "Үүсгэж байна...",
        loading: "Данс ачаалж байна...",
        empty: "Танд одоогоор данс байхгүй байна.",
        emptyDescription: "Эхний дансаа үүсгэж санхүүгийн үйлчилгээгээ эхлүүлээрэй.",
        loadError: "Данс ачаалж чадсангүй.",
        createError: "Данс үүсгэж чадсангүй. Дахин оролдоно уу.",
        success: "Данс амжилттай үүслээ!",
        nameError: "Нэр 2-50 тэмдэгтийн урттай байх ёстой.",
        formTitle: "Шинэ данс үүсгэх",
        formDescription: "Данс эзэмшигчийн мэдээллээ оруулна уу.",
        secure: "Аюулгүй дансны бүртгэл"
    },
    en: {
        title: "My Accounts",
        cancel: "Cancel",
        addAccount: "Add Account",
        accountHolder: "Account Holder Name",
        placeholder: "Enter account holder's name",
        createAccount: "Create Account",
        creating: "Creating...",
        loading: "Loading accounts...",
        empty: "You don't have any accounts yet.",
        emptyDescription: "Create your first account to get started.",
        loadError: "Could not load accounts.",
        createError: "Could not create account. Please try again.",
        success: "Account created successfully!",
        nameError: "Name must be between 2 and 50 characters.",
        formTitle: "Create New Account",
        formDescription: "Enter the account holder's information.",
        secure: "Secure account registration"
    }
};

function MyAccounts({ language }: MyAccountsProps) {
    const t = translations[language];

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [accountHolder, setAccountHolder] = useState("");
    const [creating, setCreating] = useState(false);

    const fetchAccounts = async () => {
        try {
            const response = await api.get<Account[]>("/api/accounts");
            setAccounts(response.data);
            setError("");
        } catch (err) {
            console.error("Accounts loading error:", err);
            setError(t.loadError);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const formatMoney = (amount: number) =>
        new Intl.NumberFormat(
            language === "mn" ? "mn-MN" : "en-US",
            {
                style: "currency",
                currency: "MNT",
                maximumFractionDigits: 2
            }
        ).format(Number(amount));

    const handleCreateAccount = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const trimmedName = accountHolder.trim();

        if (trimmedName.length < 2 || trimmedName.length > 50) {
            setError(t.nameError);
            return;
        }

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            await api.post("/api/accounts", {
                accountHolder: trimmedName
            });

            setAccountHolder("");
            setShowForm(false);
            setSuccess(t.success);

            await fetchAccounts();

        } catch (err) {
            console.error("Account creation error:", err);
            setError(t.createError);
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="panel my-accounts-panel">

            <div className="panel-header">
                <div className="accounts-heading">
                    <div className="accounts-heading-icon">
                        <Wallet size={21} />
                    </div>

                    <div>
                        <h3>{t.title}</h3>
                        <p>
                            {language === "mn"
                                ? "Банкны дансаа удирдах"
                                : "Manage your bank accounts"}
                        </p>
                    </div>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        setShowForm(!showForm);
                        setError("");
                        setSuccess("");
                    }}
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? t.cancel : t.addAccount}
                </button>
            </div>

            {error && (
                <p className="auth-message">{error}</p>
            )}

            {success && (
                <p className="account-success">
                    {success}
                </p>
            )}

            {showForm && (
                <div className="account-form-card">

                    <div className="account-form-heading">
                        <div className="account-form-icon">
                            <Sparkles size={22} />
                        </div>

                        <div>
                            <h3>{t.formTitle}</h3>
                            <p>{t.formDescription}</p>
                        </div>
                    </div>

                    <form
                        className="account-create-form"
                        onSubmit={handleCreateAccount}
                    >
                        <div className="account-form-group">

                            <label htmlFor="accountHolder">
                                {t.accountHolder}
                            </label>

                            <div className="account-input-wrapper">
                                <UserRound size={19} />

                                <input
                                    id="accountHolder"
                                    type="text"
                                    value={accountHolder}
                                    onChange={(event) =>
                                        setAccountHolder(event.target.value)
                                    }
                                    placeholder={t.placeholder}
                                    minLength={2}
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <span className="account-input-hint">
                                {t.secure}
                            </span>

                        </div>

                        <button
                            type="submit"
                            className="account-submit-button"
                            disabled={creating}
                        >
                            {creating ? (
                                t.creating
                            ) : (
                                <>
                                    <Plus size={19} />
                                    {t.createAccount}
                                </>
                            )}
                        </button>

                    </form>
                </div>
            )}

            {loading ? (
                <p className="accounts-loading">{t.loading}</p>
            ) : accounts.length === 0 ? (
                <div className="accounts-empty">

                    <div className="accounts-empty-icon">
                        <Wallet size={34} />
                    </div>

                    <h3>{t.empty}</h3>
                    <p>{t.emptyDescription}</p>

                    {!showForm && (
                        <button
                            className="empty-create-button"
                            onClick={() => setShowForm(true)}
                        >
                            <Plus size={18} />
                            {t.addAccount}
                        </button>
                    )}

                </div>
            ) : (
                <div className="accounts-list">

                    {accounts.map((account) => (
                        <div
                            className="account-item"
                            key={account.id}
                        >
                            <div className="transaction-icon income">
                                <Wallet size={22} />
                            </div>

                            <div className="transaction-info">
                                <strong>
                                    {account.accountHolder}
                                </strong>

                                <span>
                                    {account.accountNumber}
                                </span>
                            </div>

                            <strong className="account-balance">
                                {formatMoney(account.balance)}
                            </strong>
                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default MyAccounts;
