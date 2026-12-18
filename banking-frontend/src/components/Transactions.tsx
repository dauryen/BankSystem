
import { useEffect, useState } from "react";
import api from "../api";

import {
    ArrowDownLeft,
    ArrowUpRight,
    Clock,
    RefreshCw
} from "lucide-react";

type Language = "mn" | "en";

interface TransactionsProps {
    language: Language;
}

interface BankTransaction {
    id: number;
    accountId: number;
    type: string;
    amount: number;
    createdAt: string;
}

interface Account {
    id: number;
    accountHolder: string;
    accountNumber: string;
    balance: number;
}

const translations = {
    mn: {
        loading: "Гүйлгээнүүдийг ачаалж байна...",
        title: "Гүйлгээний түүх",
        subtitle: "Дансны бүх гүйлгээгээ харах.",
        refresh: "Шинэчлэх",
        totalAccounts: "Нийт данс",
        totalTransactions: "Нийт гүйлгээ",
        noTransactions: "Одоогоор гүйлгээ байхгүй",
        noTransactionsText: "Таны гүйлгээнүүд энд харагдана.",
        deposit: "Мөнгө хийсэн",
        transferReceived: "Мөнгө хүлээн авсан",
        withdraw: "Мөнгө авсан",
        transferSent: "Мөнгө шилжүүлсэн",
        error: "Гүйлгээний түүхийг ачаалж чадсангүй.",
        accountId: "Дансны ID",
    },
    en: {
        loading: "Loading transactions...",
        title: "Transaction History",
        subtitle: "Review all your account activities.",
        refresh: "Refresh",
        totalAccounts: "Total Accounts",
        totalTransactions: "Total Transactions",
        noTransactions: "No transactions yet",
        noTransactionsText: "Your transactions will appear here.",
        deposit: "Deposit",
        transferReceived: "Transfer received",
        withdraw: "Withdraw",
        transferSent: "Transfer sent",
        error: "Could not load transaction history.",
        accountId: "Account ID",
    },
};

export default function Transactions({ language }: TransactionsProps) {
    const t = translations[language];

    const [transactions, setTransactions] =
        useState<BankTransaction[]>([]);

    const [accounts, setAccounts] =
        useState<Account[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const accountsResponse = await api.get<Account[]>("/api/accounts");
            const accountList: Account[] = accountsResponse.data;

            setAccounts(accountList);

            const results = await Promise.all(
                accountList.map(async (account) => {
                    const response = await api.get<BankTransaction[]>(
                        `/api/accounts/${account.id}/transactions`
                    );

                    return response.data;
                })
            );

            const allTransactions = results
                .flat()
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                );

            setTransactions(allTransactions);

        } catch (err) {
            console.error("Transaction history error:", err);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTransactions();
    }, []);

    const formatAmount = (amount: number) =>
        new Intl.NumberFormat(
            language === "mn" ? "mn-MN" : "en-US",
            {
                style: "currency",
                currency: "MNT",
                minimumFractionDigits: 2,
            }
        ).format(amount);

    const formatDate = (date: string) =>
        new Date(date).toLocaleString(
            language === "mn" ? "mn-MN" : "en-US"
        );

    const getTransactionStyle = (type: string) => {
        if (type === "DEPOSIT" || type === "TRANSFER_IN") {
            return {
                icon: <ArrowDownLeft size={18} />,
                color: "green",
                label:
                    type === "DEPOSIT"
                        ? t.deposit
                        : t.transferReceived,
            };
        }

        if (type === "WITHDRAW" || type === "TRANSFER_OUT") {
            return {
                icon: <ArrowUpRight size={18} />,
                color: "red",
                label:
                    type === "WITHDRAW"
                        ? t.withdraw
                        : t.transferSent,
            };
        }

        return {
            icon: <Clock size={18} />,
            color: "gray",
            label: type,
        };
    };

    if (loading) {
        return (
            <div className="transactions-page">
                {t.loading}
            </div>
        );
    }

    return (
        <div className="transactions-page">

            <div className="transactions-header">
                <div>
                    <h2>{t.title}</h2>
                    <p>{t.subtitle}</p>
                </div>

                <button onClick={loadTransactions}>
                    <RefreshCw size={16} />
                    {t.refresh}
                </button>
            </div>

            {error && (
                <p className="transaction-error">
                    {error}
                </p>
            )}

            <div className="transaction-summary">

                <div>
                    <span>{t.totalAccounts}</span>
                    <h3>{accounts.length}</h3>
                </div>

                <div>
                    <span>{t.totalTransactions}</span>
                    <h3>{transactions.length}</h3>
                </div>

            </div>

            <div className="transactions-list">

                {transactions.length === 0 ? (
                    <div className="empty-transactions">
                        <Clock size={35} />

                        <h3>{t.noTransactions}</h3>

                        <p>{t.noTransactionsText}</p>
                    </div>
                ) : (
                    transactions.map((transaction) => {
                        const style = getTransactionStyle(
                            transaction.type
                        );

                        return (
                            <div
                                className="transaction-item"
                                key={transaction.id}
                            >
                                <div
                                    className={`transaction-icon ${style.color}`}
                                >
                                    {style.icon}
                                </div>

                                <div className="transaction-info">
                                    <h4>{style.label}</h4>

                                    <p>
                                        {t.accountId}: {transaction.accountId}
                                    </p>

                                    <small>
                                        {formatDate(transaction.createdAt)}
                                    </small>
                                </div>

                                <div className="transaction-amount">
                                    <strong className={style.color}>
                                        {transaction.type === "DEPOSIT" ||
                                        transaction.type === "TRANSFER_IN"
                                            ? "+"
                                            : "-"}
                                        {formatAmount(transaction.amount)}
                                    </strong>

                                    <small>{transaction.type}</small>
                                </div>

                            </div>
                        );
                    })
                )}

            </div>

        </div>
    );
}
