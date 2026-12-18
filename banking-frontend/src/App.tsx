
import "./App.css";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import api from "./api";
import Dashboard from "./components/Dashboard";

type Language = "mn" | "en";

function App() {
    const [language, setLanguage] = useState<Language>(
        (localStorage.getItem("language") as Language) || "mn"
    );

    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("token")
    );

    const [username, setUsername] = useState(
        localStorage.getItem("username") || ""
    );

    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [activePage, setActivePage] = useState("Dashboard");

    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    const translations = {
        mn: {
            welcome: "Тавтай морил",
            createAccount: "Бүртгэл үүсгэх",
            createDescription: "BankFlow бүртгэлээ үүсгэнэ үү",
            loginDescription: "Банкны системд нэвтэрнэ үү",
            username: "Хэрэглэгчийн нэр",
            password: "Нууц үг",
            usernamePlaceholder: "Хэрэглэгчийн нэрээ оруулна уу",
            passwordPlaceholder: "Нууц үгээ оруулна уу",
            wait: "Түр хүлээнэ үү...",
            register: "Бүртгүүлэх",
            login: "Нэвтрэх",
            alreadyHaveAccount: "Бүртгэлтэй юу?",
            noAccount: "Бүртгэл байхгүй юу?",
            registrationSuccess: "Бүртгэл амжилттай. Нэвтэрнэ үү.",
            error: "Алдаа гарлаа. Дахин оролдоно уу."
        },
        en: {
            welcome: "Welcome Back",
            createAccount: "Create Account",
            createDescription: "Create your BankFlow account",
            loginDescription: "Login to your banking dashboard",
            username: "Username",
            password: "Password",
            usernamePlaceholder: "Enter your username",
            passwordPlaceholder: "Enter your password",
            wait: "Please wait...",
            register: "Register",
            login: "Login",
            alreadyHaveAccount: "Already have an account?",
            noAccount: "Don't have an account?",
            registrationSuccess: "Registration successful. Please log in.",
            error: "Something went wrong. Please try again."
        }
    };

    const t = translations[language];

    const handleLanguageChange = (newLanguage: Language) => {
        setLanguage(newLanguage);
        localStorage.setItem("language", newLanguage);
        setError("");
    };

    const handleInputChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");

            const endpoint = isRegister
                ? "/auth/register"
                : "/auth/login";

            const response = await api.post(endpoint, formData);

            if (isRegister) {
                setIsRegister(false);
                setError(t.registrationSuccess);

                setFormData({
                    username: "",
                    password: ""
                });

                return;
            }

            const token = response.data.token;

            localStorage.setItem("token", token);
            localStorage.setItem("username", formData.username);
            localStorage.setItem("language", language);

            setUsername(formData.username);
            setIsLoggedIn(true);
            setActivePage("Dashboard");

        } catch (err: any) {
            console.error("Authentication error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                t.error
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");

        setIsLoggedIn(false);
        setUsername("");
        setActivePage("Dashboard");

        setFormData({
            username: "",
            password: ""
        });
    };

    if (isLoggedIn) {
        return (
            <Dashboard
                username={username}
                activePage={activePage}
                setActivePage={setActivePage}
                handleLogout={handleLogout}
                language={language}
                setLanguage={handleLanguageChange}
            />
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-card">

                {/* LANGUAGE SWITCHER */}
                <div className="language-switcher">

                    <button
                        type="button"
                        title="Монгол хэл"
                        aria-label="Монгол хэл"
                        className={language === "mn" ? "active" : ""}
                        onClick={() => handleLanguageChange("mn")}
                    >
                        🇲🇳 MN
                    </button>

                    <button
                        type="button"
                        title="English"
                        aria-label="English"
                        className={language === "en" ? "active" : ""}
                        onClick={() => handleLanguageChange("en")}
                    >
                        🇬🇧 EN
                    </button>

                </div>

                {/* BANKFLOW LOGO */}
                <div className="auth-logo">
                    <div className="logo-icon">B</div>
                    <h2>BankFlow</h2>
                </div>

                {/* TITLE */}
                <h1>
                    {isRegister ? t.createAccount : t.welcome}
                </h1>

                <p className="auth-subtitle">
                    {isRegister
                        ? t.createDescription
                        : t.loginDescription}
                </p>

                {/* LOGIN / REGISTER FORM */}
                <form onSubmit={handleSubmit}>

                    <label htmlFor="username">
                        {t.username}
                    </label>

                    <input
                        id="username"
                        type="text"
                        name="username"
                        placeholder={t.usernamePlaceholder}
                        value={formData.username}
                        onChange={handleInputChange}
                        required
                    />

                    <label htmlFor="password">
                        {t.password}
                    </label>

                    <input
                        id="password"
                        type="password"
                        name="password"
                        placeholder={t.passwordPlaceholder}
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                    />

                    <button
                        className="auth-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? t.wait
                            : isRegister
                                ? t.register
                                : t.login}
                    </button>

                </form>

                {/* ERROR / SUCCESS MESSAGE */}
                {error && (
                    <p className="auth-message">
                        {error}
                    </p>
                )}

                {/* SWITCH LOGIN / REGISTER */}
                <p className="auth-switch">
                    {isRegister
                        ? t.alreadyHaveAccount
                        : t.noAccount}

                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError("");
                        }}
                    >
                        {isRegister ? t.login : t.register}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default App;
