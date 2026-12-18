
import { useEffect, useState } from "react";
import api from "../api";

import MyAccounts from "./MyAccounts";
import Deposit from "./Deposit";
import Withdraw from "./Withdraw";
import Transfer from "./Transfer";
import Transactions from "./Transactions";

import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    History,
    Settings,
    LogOut,
    Bell,
    Search,
    Plus,
    ArrowUpRight,
    ArrowDownLeft,
    CreditCard,
    Clock,
    RefreshCw,
    CalendarDays
} from "lucide-react";

type Language = "mn" | "en";

interface DashboardProps {
    username: string;
    activePage: string;
    setActivePage: (page: string) => void;
    handleLogout: () => void;
    language: Language;
    setLanguage: (language: Language) => void;
}

interface Account {
    id: number;
    accountHolder: string;
    accountNumber: string;
    balance: number;
}

interface BankTransaction {
    id: number;
    accountId: number;
    type: string;
    amount: number;
    createdAt: string;
}

function Dashboard({
                       username,
                       activePage,
                       setActivePage,
                       handleLogout,
                       language,
                       setLanguage
                   }: DashboardProps) {

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [transactions, setTransactions] = useState<BankTransaction[]>([]);
    const [loadingAccounts, setLoadingAccounts] = useState(true);
    const [error, setError] = useState("");

    // Translations
    const translations = {
        mn: {
            menu: "ЦЭС",
            dashboard: "Хяналтын самбар",
            myAccounts: "Миний дансууд",
            transfer: "Шилжүүлэг",
            transactions: "Гүйлгээний түүх",
            settings: "Тохиргоо",
            logout: "Гарах",

            welcomeBack: "Тавтай морил",
            welcomeSubtitle: "Банкны үйлчилгээгээ хялбар, найдвартай удирдаарай.",
            financialOverview: "ТАНЫ САНХҮҮГИЙН ТОЙМ",
            addAccount: "Данс нэмэх",

            totalBalance: "Нийт үлдэгдэл",
            totalIncome: "Нийт орлого",
            totalExpenses: "Нийт зарлага",
            accounts: "Данс",
            monthlyIncome: "Энэ сарын орлого",
            monthlyExpenses: "Энэ сарын зарлага",

            acrossAccounts: "Бүх дансны нийт үлдэгдэл",
            moneyReceived: "Хүлээн авсан мөнгө",
            moneySpent: "Зарцуулсан мөнгө",
            activeAccounts: "Идэвхтэй данс",
            incomeThisMonth: "Энэ сарын орлого",
            expensesThisMonth: "Энэ сарын зарлага",

            recentTransactions: "Сүүлийн гүйлгээнүүд",
            viewAll: "Бүгдийг харах",
            noTransactions: "Одоогоор гүйлгээ алга",
            transactionsWillAppear: "Таны гүйлгээнүүд энд харагдана.",
            loadingTransactions: "Гүйлгээг ачаалж байна...",

            deposit: "Орлого",
            withdraw: "Зарлага",
            transferReceived: "Хүлээн авсан шилжүүлэг",
            transferSent: "Илгээсэн шилжүүлэг",

            quickActions: "Шуурхай үйлдлүүд",
            transferMoney: "Мөнгө шилжүүлэх",
            depositMoney: "Мөнгө хийх",
            withdrawMoney: "Мөнгө авах",

            refreshDashboard: "Мэдээллийг шинэчлэх",
            loading: "Ачаалж байна...",
            loadingError: "Хяналтын самбарын мэдээллийг ачаалж чадсангүй.",

            settingsTitle: "Тохиргоо",
            settingsComingSoon: "Энэ хэсэг удахгүй ашиглалтад орно.",

            welcomeMessage: "Банкны системийн удирдлагын самбарт тавтай морил"
        },

        en: {
            menu: "MENU",
            dashboard: "Dashboard",
            myAccounts: "My Accounts",
            transfer: "Transfer",
            transactions: "Transactions",
            settings: "Settings",
            logout: "Logout",

            welcomeBack: "Welcome back",
            welcomeSubtitle: "Manage your money easily and securely.",
            financialOverview: "YOUR FINANCIAL OVERVIEW",
            addAccount: "Add Account",

            totalBalance: "Total Balance",
            totalIncome: "Total Income",
            totalExpenses: "Total Expenses",
            accounts: "Accounts",
            monthlyIncome: "Monthly Income",
            monthlyExpenses: "Monthly Expenses",

            acrossAccounts: "Across all your accounts",
            moneyReceived: "Money received",
            moneySpent: "Money spent",
            activeAccounts: "Active accounts",
            incomeThisMonth: "Income this month",
            expensesThisMonth: "Expenses this month",

            recentTransactions: "Recent Transactions",
            viewAll: "View All",
            noTransactions: "No transactions yet",
            transactionsWillAppear: "Your transactions will appear here.",
            loadingTransactions: "Loading transactions...",

            deposit: "Deposit",
            withdraw: "Withdraw",
            transferReceived: "Transfer received",
            transferSent: "Transfer sent",

            quickActions: "Quick Actions",
            transferMoney: "Transfer Money",
            depositMoney: "Deposit Money",
            withdrawMoney: "Withdraw Money",

            refreshDashboard: "Refresh Dashboard",
            loading: "Loading...",
            loadingError: "Could not load dashboard data.",

            settingsTitle: "Settings",
            settingsComingSoon: "This page is coming soon.",

            welcomeMessage: "Welcome back to your banking dashboard"
        }
    };

    const t = translations[language];

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        try {
            setLoadingAccounts(true);
            setError("");

            const response = await api.get<Account[]>("/api/accounts");

            const accountList = response.data;
            setAccounts(accountList);

            const results = await Promise.all(
                accountList.map(async (account) => {
                    const transactionResponse = await api.get(
                        `/api/accounts/${account.id}/transactions`
                    );

                    return transactionResponse.data as BankTransaction[];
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

        } catch (error) {
            console.error("Dashboard loading error:", error);
            setError(t.loadingError);
        } finally {
            setLoadingAccounts(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [activePage]);

    // Total balance
    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance),
        0
    );

    // Total income
    const totalIncome = transactions
        .filter(
            (transaction) =>
                transaction.type === "DEPOSIT" ||
                transaction.type === "TRANSFER_IN"
        )
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    // Total expenses
    const totalExpenses = transactions
        .filter(
            (transaction) =>
                transaction.type === "WITHDRAW" ||
                transaction.type === "TRANSFER_OUT"
        )
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    // Current month transactions
    const now = new Date();

    const currentMonthTransactions = transactions.filter((transaction) => {
        const transactionDate = new Date(transaction.createdAt);

        return (
            transactionDate.getMonth() === now.getMonth() &&
            transactionDate.getFullYear() === now.getFullYear()
        );
    });

    // Monthly income
    const monthlyIncome = currentMonthTransactions
        .filter(
            (transaction) =>
                transaction.type === "DEPOSIT" ||
                transaction.type === "TRANSFER_IN"
        )
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    // Monthly expenses
    const monthlyExpenses = currentMonthTransactions
        .filter(
            (transaction) =>
                transaction.type === "WITHDRAW" ||
                transaction.type === "TRANSFER_OUT"
        )
        .reduce(
            (total, transaction) =>
                total + Number(transaction.amount),
            0
        );

    // Money format
    const formatMoney = (amount: number) =>
        new Intl.NumberFormat(
            language === "mn" ? "mn-MN" : "en-US",
            {
                style: "currency",
                currency: "MNT",
                maximumFractionDigits: 2
            }
        ).format(amount);

    // Date format
    const formatDate = (date: string) =>
        new Date(date).toLocaleString(
            language === "mn" ? "mn-MN" : "en-US"
        );

    // Transaction information
    const getTransactionInfo = (type: string) => {
        switch (type) {
            case "DEPOSIT":
                return {
                    label: t.deposit,
                    icon: <ArrowDownLeft size={20} />,
                    className: "income",
                    sign: "+"
                };

            case "WITHDRAW":
                return {
                    label: t.withdraw,
                    icon: <ArrowUpRight size={20} />,
                    className: "expense",
                    sign: "-"
                };

            case "TRANSFER_IN":
                return {
                    label: t.transferReceived,
                    icon: <ArrowDownLeft size={20} />,
                    className: "income",
                    sign: "+"
                };

            case "TRANSFER_OUT":
                return {
                    label: t.transferSent,
                    icon: <ArrowUpRight size={20} />,
                    className: "expense",
                    sign: "-"
                };

            default:
                return {
                    label: type,
                    icon: <Clock size={20} />,
                    className: "",
                    sign: ""
                };
        }
    };

    // Sidebar menu
    const menuItems = [
        { name: "Dashboard", label: t.dashboard, icon: LayoutDashboard },
        { name: "My Accounts", label: t.myAccounts, icon: Wallet },
        { name: "Transfer", label: t.transfer, icon: ArrowLeftRight },
        { name: "Transactions", label: t.transactions, icon: History },
        { name: "Settings", label: t.settings, icon: Settings }
    ];

    // Page title
    const getPageTitle = () => {
        switch (activePage) {
            case "Dashboard":
                return t.dashboard;
            case "My Accounts":
                return t.myAccounts;
            case "Transfer":
                return t.transfer;
            case "Transactions":
                return t.transactions;
            case "Deposit":
                return t.deposit;
            case "Withdraw":
                return t.withdraw;
            case "Settings":
                return t.settings;
            default:
                return activePage;
        }
    };

    // Latest 5 transactions
    const recentTransactions = transactions.slice(0, 5);

    return (
        <div className="app">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="logo">
                    <div className="logo-icon">B</div>
                    <span>BankFlow</span>
                </div>

                <p className="menu-label">{t.menu}</p>

                <nav>
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.name}
                                className={`nav-item ${
                                    activePage === item.name ? "active" : ""
                                }`}
                                onClick={() => setActivePage(item.name)}
                            >
                                <Icon size={20} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <button className="logout" onClick={handleLogout}>
                    <LogOut size={20} />
                    {t.logout}
                </button>

            </aside>

            {/* Main Content */}
            <main className="main-content">

                {/* Topbar */}
                <header className="topbar">

                    <div>
                        <h2>{getPageTitle()}</h2>
                        <p>{t.welcomeMessage}</p>
                    </div>

                    <div className="top-actions">

                        {/* Language switcher */}
                        <div className="language-switcher">
                            <button
                                type="button"
                                className={language === "mn" ? "active" : ""}
                                onClick={() => setLanguage("mn")}
                            >
                                 MN
                            </button>

                            <button
                                type="button"
                                className={language === "en" ? "active" : ""}
                                onClick={() => setLanguage("en")}
                            >
                                 EN
                            </button>
                        </div>

                        <button className="icon-button">
                            <Search size={20} />
                        </button>

                        <button className="icon-button">
                            <Bell size={20} />
                        </button>

                        <div className="avatar">
                            {username
                                ? username.charAt(0).toUpperCase()
                                : "D"}
                        </div>

                    </div>

                </header>

                {/* Dashboard Page */}
                {activePage === "Dashboard" && (
                    <>

                        <section className="welcome">

                            <div>
                                <p>{t.financialOverview}</p>

                                <h1>
                                    {t.welcomeBack}, {username || "Dauren"}!
                                </h1>

                                <span>
                                    {t.welcomeSubtitle}
                                </span>
                            </div>

                            <button
                                className="primary-button"
                                onClick={() => setActivePage("My Accounts")}
                            >
                                <Plus size={18} />
                                {t.addAccount}
                            </button>

                        </section>

                        {error && (
                            <p className="auth-message">{error}</p>
                        )}

                        {/* Statistics */}
                        <section className="stats">

                            {/* Total Balance */}
                            <div className="stat-card balance-card">

                                <div className="stat-top">
                                    <span>{t.totalBalance}</span>
                                    <Wallet size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? t.loading
                                        : formatMoney(totalBalance)}
                                </h2>

                                <p>{t.acrossAccounts}</p>

                            </div>

                            {/* Total Income */}
                            <div className="stat-card">

                                <div className="stat-top">
                                    <span>{t.totalIncome}</span>
                                    <ArrowDownLeft size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? t.loading
                                        : formatMoney(totalIncome)}
                                </h2>

                                <p>{t.moneyReceived}</p>

                            </div>

                            {/* Total Expenses */}
                            <div className="stat-card">

                                <div className="stat-top">
                                    <span>{t.totalExpenses}</span>
                                    <ArrowUpRight size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? t.loading
                                        : formatMoney(totalExpenses)}
                                </h2>

                                <p>{t.moneySpent}</p>

                            </div>

                            {/* Accounts */}
                            <div className="stat-card">

                                <div className="stat-top">
                                    <span>{t.accounts}</span>
                                    <CreditCard size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? "..."
                                        : accounts.length}
                                </h2>

                                <p>{t.activeAccounts}</p>

                            </div>

                            {/* Monthly Income */}
                            <div className="stat-card">

                                <div className="stat-top">
                                    <span>{t.monthlyIncome}</span>
                                    <CalendarDays size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? t.loading
                                        : formatMoney(monthlyIncome)}
                                </h2>

                                <p>{t.incomeThisMonth}</p>

                            </div>

                            {/* Monthly Expenses */}
                            <div className="stat-card">

                                <div className="stat-top">
                                    <span>{t.monthlyExpenses}</span>
                                    <CalendarDays size={22} />
                                </div>

                                <h2>
                                    {loadingAccounts
                                        ? t.loading
                                        : formatMoney(monthlyExpenses)}
                                </h2>

                                <p>{t.expensesThisMonth}</p>

                            </div>

                        </section>

                        {/* Content Grid */}
                        <section className="content-grid">

                            {/* Recent Transactions */}
                            <div className="panel">

                                <div className="panel-header">

                                    <h3>{t.recentTransactions}</h3>

                                    <button
                                        className="text-button"
                                        onClick={() =>
                                            setActivePage("Transactions")
                                        }
                                    >
                                        {t.viewAll}
                                    </button>

                                </div>

                                {loadingAccounts ? (

                                    <p>{t.loadingTransactions}</p>

                                ) : recentTransactions.length === 0 ? (

                                    <div className="empty-transactions">
                                        <Clock size={30} />

                                        <h3>{t.noTransactions}</h3>

                                        <p>
                                            {t.transactionsWillAppear}
                                        </p>
                                    </div>

                                ) : (

                                    recentTransactions.map((transaction) => {

                                        const info = getTransactionInfo(
                                            transaction.type
                                        );

                                        return (
                                            <div
                                                className="transaction"
                                                key={`${transaction.accountId}-${transaction.id}`}
                                            >

                                                <div
                                                    className={`transaction-icon ${info.className}`}
                                                >
                                                    {info.icon}
                                                </div>

                                                <div className="transaction-info">

                                                    <strong>
                                                        {info.label}
                                                    </strong>

                                                    <span>
                                                        {formatDate(
                                                            transaction.createdAt
                                                        )}
                                                    </span>

                                                </div>

                                                <strong
                                                    className={
                                                        info.className === "income"
                                                            ? "positive"
                                                            : info.className === "expense"
                                                                ? "negative"
                                                                : ""
                                                    }
                                                >
                                                    {info.sign}
                                                    {formatMoney(
                                                        Number(transaction.amount)
                                                    )}
                                                </strong>

                                            </div>
                                        );
                                    })

                                )}

                            </div>

                            {/* Quick Actions */}
                            <div className="panel quick-panel">

                                <h3>{t.quickActions}</h3>

                                <button
                                    className="quick-action"
                                    onClick={() => setActivePage("Transfer")}
                                >
                                    <ArrowLeftRight />
                                    {t.transferMoney}
                                </button>

                                <button
                                    className="quick-action"
                                    onClick={() => setActivePage("Deposit")}
                                >
                                    <ArrowDownLeft />
                                    {t.depositMoney}
                                </button>

                                <button
                                    className="quick-action"
                                    onClick={() => setActivePage("Withdraw")}
                                >
                                    <ArrowUpRight />
                                    {t.withdrawMoney}
                                </button>

                            </div>

                        </section>

                        {/* Refresh Dashboard */}
                        <div style={{ marginTop: "20px" }}>

                            <button
                                className="text-button"
                                onClick={fetchDashboardData}
                                disabled={loadingAccounts}
                            >
                                <RefreshCw size={16} />
                                {t.refreshDashboard}
                            </button>

                        </div>

                    </>
                )}

                {/* My Accounts */}
                {activePage === "My Accounts" && <MyAccounts language={language} />}

                {/* Deposit */}
                {activePage === "Deposit" && <Deposit language={language} />}

                {/* Withdraw */}
                {activePage === "Withdraw" && <Withdraw language={language} />}

                {/* Transfer */}
                {activePage === "Transfer" && <Transfer language={language} />}

                {/* Transactions */}
                {activePage === "Transactions" && <Transactions language={language} />}

                {/* Settings */}
                {activePage === "Settings" && (
                    <div className="panel">
                        <h3>{t.settingsTitle}</h3>
                        <p>{t.settingsComingSoon}</p>
                    </div>
                )}

                <footer>
                    © 2026 BankFlow. Banking System MVP.
                </footer>

            </main>

        </div>
    );
}

export default Dashboard;
