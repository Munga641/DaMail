// ======================================================
// DaMail Frontend Core
// ------------------------------------------------------
// Product : DaMail
// Version : 7.0.0
// Company : cAlchemy NexTech
// Author  : cAlchemy NexTech
// Slogan  : Rooted in Africa, Building for the World
// ======================================================

"use strict";

// ======================================================
// CONFIGURATION
// ======================================================

const CONFIG = Object.freeze({

    APP_NAME: "DaMail",

    VERSION: "7.0.0",

    COMPANY: "cAlchemy NexTech",

    API_BASE_URL:
    window.location.hostname === "localhost"
        ? "http://localhost:3000/api"
        : `${window.location.origin}/api`,

    DASHBOARD_PAGE: "dashboard.html",

    LOGIN_PAGE: "index.html",

    REGISTER_PAGE: "register.html",

    FORGOT_PASSWORD_PAGE: "forgot-password.html",

    RESET_PASSWORD_PAGE: "reset-password.html",

    STORAGE: Object.freeze({

        TOKEN: "damail_token",

        USER: "damail_user",

        REMEMBER: "damail_remember",

        REMEMBERED_LOGIN: "damail_remembered_login",

        THEME: "damail_theme"

    }),

    REQUEST_TIMEOUT: 30000

});

// ======================================================
// GLOBAL STATE
// ======================================================

const State = {

    initialized: false,

    loggingIn: false,

    loading: false,

    online: navigator.onLine,

    currentUser: null,

    token: null

};

// ======================================================
// DOM CACHE
// ======================================================

const DOM = {

    loginForm:

        document.getElementById("login-form"),

    account:

        document.getElementById("login-identifier"),

    password:

        document.getElementById("login-password"),

    remember:

        document.getElementById("remember-me"),

    loginButton:

        document.getElementById("login-button"),

    loader:

        document.getElementById("loading-overlay"),

    toast:

        document.getElementById("toast-container"),

    togglePassword:

        document.getElementById("toggle-login-password"),

    togglePasswordIcon:

        document.querySelector("#toggle-login-password i")

};

// ======================================================
// MODULES
// ======================================================

const Utils = {};

const Storage = {};

const Toast = {};

const Loading = {};

const API = {};

const Auth = {};

const Login = {};

const App = {};

const Theme = {};
// ======================================================
// UTILITIES
// ======================================================

Object.assign(

    Utils,

    {

        // =============================================
        // STRING HELPERS
        // =============================================

        trim(value = "") {

            return String(value).trim();

        },

        isEmpty(value = "") {

            return this.trim(value).length === 0;

        },

        capitalize(value = "") {

            value = this.trim(value);

            if (!value) {

                return "";

            }

            return value.charAt(0).toUpperCase() +

                value.slice(1);

        },

        // =============================================
        // LOGIN IDENTIFIER
        // Username OR DaMail Email
        // =============================================

        normalizeAccount(value = "") {

            value = this.trim(value);

            if (

                value.includes("@")

            ) {

                value =

                    value.toLowerCase();

            }

            return value;

        },

        isUsername(value = "") {

            value = this.normalizeAccount(value);

            return /^[a-zA-Z0-9._]{3,30}$/

                .test(value);

        },

        isDaMail(value = "") {

            value = this.normalizeAccount(value);

            return /^[a-zA-Z0-9._]+@damail\.com$/i

                .test(value);

        },

        isAccount(value = "") {

            return (

                this.isUsername(value) ||

                this.isDaMail(value)

            );

        },

        // =============================================
        // PASSWORD
        // =============================================

        isPassword(value = "") {

            return (

                typeof value === "string" &&

                value.length >= 8

            );

        },

        // =============================================
        // JSON
        // =============================================

        parseJSON(

            value,

            fallback = null

        ) {

            try {

                return JSON.parse(value);

            }

            catch {

                return fallback;

            }

        },

        stringify(value) {

            try {

                return JSON.stringify(value);

            }

            catch {

                return "";

            }

        },

        // =============================================
        // HTML ESCAPE
        // =============================================

        escapeHTML(value = "") {

            const div =

                document.createElement("div");

            div.textContent = value;

            return div.innerHTML;

        },

        // =============================================
        // UNIQUE ID
        // =============================================

        uniqueId(

            prefix = "damail"

        ) {

            return `${prefix}-${Date.now()}-${Math.random()

                .toString(36)

                .substring(2,10)}`;

        },

        // =============================================
        // WAIT
        // =============================================

        wait(milliseconds = 300) {

            return new Promise(

                resolve =>

                    setTimeout(

                        resolve,

                        milliseconds

                    )

            );

        },

        // =============================================
        // NETWORK
        // =============================================

        async isServerOnline() {

            try {

                const response =

                    await fetch(

                        `${CONFIG.API_BASE_URL}/health`

                    );

                return response.ok;

            }

            catch {

                return false;

            }

        }

    }

);
// ======================================================
// STORAGE MANAGER
// ======================================================

Object.assign(

    Storage,

    {

        // =============================================
        // LOCAL STORAGE
        // =============================================

        set(

            key,

            value

        ) {

            try {

                localStorage.setItem(

                    key,

                    Utils.stringify(

                        value

                    )

                );

                return true;

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

                return false;

            }

        },

        get(

            key,

            defaultValue = null

        ) {

            try {

                const value =

                    localStorage.getItem(

                        key

                    );

                if (

                    value === null

                ) {

                    return defaultValue;

                }

                return Utils.parseJSON(

                    value,

                    defaultValue

                );

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

                return defaultValue;

            }

        },

        remove(

            key

        ) {

            localStorage.removeItem(

                key

            );

        },

        clear() {

            localStorage.clear();

        },

        // =============================================
        // TOKEN
        // =============================================

        saveToken(

            token

        ) {

            State.token =

                token;

            this.set(

                CONFIG.STORAGE.TOKEN,

                token

            );

        },

        getToken() {

            if (

                State.token

            ) {

                return State.token;

            }

            const token =

                this.get(

                    CONFIG.STORAGE.TOKEN

                );

            State.token =

                token;

            return token;

        },

        removeToken() {

            State.token =

                null;

            this.remove(

                CONFIG.STORAGE.TOKEN

            );

        },

        // =============================================
        // USER
        // =============================================

        saveUser(

            user

        ) {

            State.currentUser =

                user;

            this.set(

                CONFIG.STORAGE.USER,

                user

            );

        },

        getUser() {

            if (

                State.currentUser

            ) {

                return State.currentUser;

            }

            const user =

                this.get(

                    CONFIG.STORAGE.USER

                );

            State.currentUser =

                user;

            return user;

        },

        removeUser() {

            State.currentUser =

                null;

            this.remove(

                CONFIG.STORAGE.USER

            );

        },

        // =============================================
        // REMEMBER ME
        // =============================================

        saveRememberMe(

            enabled

        ) {

            this.set(

                CONFIG.STORAGE.REMEMBER,

                enabled

            );

        },

        rememberMeEnabled() {

            return this.get(

                CONFIG.STORAGE.REMEMBER,

                false

            );

        },

        saveRememberedLogin(

            account

        ) {

            this.set(

                CONFIG.STORAGE.REMEMBERED_LOGIN,

                account

            );

        },

        getRememberedLogin() {

            return this.get(

                CONFIG.STORAGE.REMEMBERED_LOGIN,

                ""

            );

        },

        clearRememberedLogin() {

            this.remove(

                CONFIG.STORAGE.REMEMBERED_LOGIN

            );

        },

        // =============================================
        // THEME
        // =============================================

        saveTheme(

            theme

        ) {

            this.set(

                CONFIG.STORAGE.THEME,

                theme

            );

        },

        getTheme() {

            return this.get(

                CONFIG.STORAGE.THEME,

                "light"

            );

        },

        // =============================================
        // SESSION
        // =============================================

        clearSession() {

            this.removeToken();

            this.removeUser();

        },

        isLoggedIn() {

            return Boolean(

                this.getToken()

            );

        }

    }

);
// ======================================================
// TOAST MANAGER
// ======================================================

Object.assign(

    Toast,

    {

        timer: null,

        show(

            message,

            type = "info",

            duration = 3500

        ) {

            if (

                !DOM.toast

            ) {

                console.log(message);

                return;

            }

            clearTimeout(

                this.timer

            );

            DOM.toast.textContent =

                message;

            DOM.toast.className =

                `toast ${type}`;

            DOM.toast.classList.add(

                "show"

            );

            this.timer =

                setTimeout(

                    ()=>{

                        DOM.toast.classList.remove(

                            "show"

                        );

                    },

                    duration

                );

        },

        success(message){

            this.show(

                message,

                "success"

            );

        },

        error(message){

            this.show(

                message,

                "error",

                4500

            );

        },

        warning(message){

            this.show(

                message,

                "warning",

                4000

            );

        },

        info(message){

            this.show(

                message,

                "info"

            );

        },

        clear(){

            clearTimeout(

                this.timer

            );

            if(

                DOM.toast

            ){

                DOM.toast.classList.remove(

                    "show"

                );

            }

        }

    }

);

// ======================================================
// LOADING MANAGER
// ======================================================

Object.assign(

    Loading,

    {

        show(){

            State.loading = true;

            if(

                DOM.loader

            ){

                DOM.loader.hidden = false;

                DOM.loader.classList.remove(

                    "hidden"

                );

            }

            if(

                DOM.loginButton

            ){

                DOM.loginButton.disabled =

                    true;

                DOM.loginButton.innerHTML =

                    `

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    <span>Signing In...</span>

                    `;

            }

        },

        hide(){

            State.loading = false;

            if(

                DOM.loader

            ){

                DOM.loader.hidden = true;

                DOM.loader.classList.add(

                    "hidden"

                );

            }

            if(

                DOM.loginButton

            ){

                DOM.loginButton.disabled =

                    false;

                DOM.loginButton.innerHTML =

                    `

                    <span>Sign In</span>

                    <i class="fa-solid fa-arrow-right"></i>

                    `;

            }

        },

        toggle(

            visible

        ){

            if(

                visible

            ){

                this.show();

            }

            else{

                this.hide();

            }

        }

    }

);

// ======================================================
// API ENGINE
// ======================================================

Object.assign(

    Theme,

    {

        initialize() {

            const theme =

                localStorage.getItem(

                    CONFIG.STORAGE.THEME

                ) ||

                "light";

            this.apply(

                theme

            );

            const toggle =

                document.getElementById(

                    "theme-toggle"

                );

            if (

                toggle &&

                !toggle.dataset.themeBound

            ) {

                toggle.dataset.themeBound = "true";

                toggle.addEventListener(

                    "click",

                    () => this.toggle()

                );

            }

        },

        apply(theme) {

            const nextTheme =

                theme === "dark"

                    ? "dark"

                    : "light";

            document.documentElement.dataset.theme =

                nextTheme;

            document.body?.classList.toggle(

                "dark",

                nextTheme === "dark"

            );

            localStorage.setItem(

                CONFIG.STORAGE.THEME,

                nextTheme

            );

        },

        toggle() {

            this.apply(

                document.documentElement.dataset.theme === "dark"

                    ? "light"

                    : "dark"

            );

        }

    }

);

Object.assign(

    API,

    {

        // =============================================
        // BUILD URL
        // =============================================

        url(

            endpoint = ""

        ) {

            return `${CONFIG.API_BASE_URL}${endpoint}`;

        },

        // =============================================
        // AUTH HEADERS
        // =============================================

        headers(

            extraHeaders = {}

        ) {

            const headers = {

                Accept:

                    "application/json",

                ...extraHeaders

            };

            const token =

                Storage.getToken();

            if (

                token

            ) {

                headers.Authorization =

                    `Bearer ${token}`;

            }

            return headers;

        },

        // =============================================
        // REQUEST
        // =============================================

        async request(

            endpoint,

            options = {}

        ) {

            if (

                !State.online

            ) {

                return {

                    success: false,

                    message:

                        "No internet connection."

                };

            }

            const controller =

                new AbortController();

            const timeout =

                setTimeout(

                    () =>

                        controller.abort(),

                    CONFIG.REQUEST_TIMEOUT

                );

            try {

                const response =

                    await fetch(

                        this.url(

                            endpoint

                        ),

                        {

                            ...options,

                            headers:

                                this.headers(

                                    options.headers

                                ),

                            signal:

                                controller.signal

                        }

                    );

                clearTimeout(

                    timeout

                );

                let result = {};

                try {

                    result =

                        await response.json();

                }

                catch {

                    result = {

                        success: false,

                        message:

                            "Invalid server response."

                    };

                }

                if (

                    response.status ===

                    401

                ) {

                    Auth.clearSession();

                }

                return {

                    ok:

                        response.ok,

                    status:

                        response.status,

                    ...result

                };

            }

            catch (

                error

            ) {

                clearTimeout(

                    timeout

                );

                if (

                    error.name ===

                    "AbortError"

                ) {

                    return {

                        success: false,

                        message:

                            "Request timed out."

                    };

                }

                return {

                    success: false,

                    message:

                        error.message ||

                        "Unable to connect to the server."

                };

            }

        },

        // =============================================
        // GET
        // =============================================

        get(

            endpoint

        ) {

            return this.request(

                endpoint,

                {

                    method: "GET"

                }

            );

        },

        // =============================================
        // POST
        // =============================================

        post(

            endpoint,

            body = {}

        ) {

            return this.request(

                endpoint,

                {

                    method:

                        "POST",

                    headers: {

                        "Content-Type":

                            "application/json"

                    },

                    body:

                        JSON.stringify(

                            body

                        )

                }

            );

        },

        // =============================================
        // PUT
        // =============================================

        put(

            endpoint,

            body = {}

        ) {

            return this.request(

                endpoint,

                {

                    method:

                        "PUT",

                    headers: {

                        "Content-Type":

                            "application/json"

                    },

                    body:

                        JSON.stringify(

                            body

                        )

                }

            );

        },

        // =============================================
        // PATCH
        // =============================================

        patch(

            endpoint,

            body = {}

        ) {

            return this.request(

                endpoint,

                {

                    method:

                        "PATCH",

                    headers: {

                        "Content-Type":

                            "application/json"

                    },

                    body:

                        JSON.stringify(

                            body

                        )

                }

            );

        },

        // =============================================
        // DELETE
        // =============================================

        delete(

            endpoint

        ) {

            return this.request(

                endpoint,

                {

                    method:

                        "DELETE"

                }

            );

        }

    }

);
// ======================================================
// AUTHENTICATION
// ======================================================

Object.assign(

    Auth,

    {

        // =============================================
        // CREATE SESSION
        // =============================================

        createSession(

            token,

            user,

            remember = false

        ) {

            if (

                !token ||

                !user

            ) {

                return false;

            }

            State.token = token;

            State.currentUser = user;

            Storage.saveToken(

                token

            );

            Storage.saveUser(

                user

            );

            Storage.saveRememberMe(

                remember

            );

            return true;

        },

        // =============================================
        // CLEAR SESSION
        // =============================================

        clearSession() {

            State.token = null;

            State.currentUser = null;

            Storage.clearSession();

        },

        // =============================================
        // TOKEN
        // =============================================

        getToken() {

            return Storage.getToken();

        },

        // =============================================
        // USER
        // =============================================

        getUser() {

            return Storage.getUser();

        },

        // =============================================
        // LOGGED IN
        // =============================================

        isLoggedIn() {

            return Boolean(

                this.getToken()

            );

        },

        // =============================================
        // VALIDATE TOKEN
        // =============================================

        async validate() {

            if (

                !this.isLoggedIn()

            ) {

                return false;

            }

            const response =

                await API.get(

                    "/auth/validate"

                );

            const session =

                response.data;

            if (

                !response.ok ||

                !response.success ||

                session?.authenticated !== true

            ) {

                this.clearSession();

                return false;

            }

            return true;

        },

        // =============================================
        // CURRENT USER
        // =============================================

        async refreshUser() {

            const response =

                await API.get(

                    "/auth/me"

                );

            if (

                !response.ok ||

                !response.success

            ) {

                return null;

            }

            const user =

                response.data.user;

            if (

                user

            ) {

                State.currentUser =

                    user;

                Storage.saveUser(

                    user

                );

            }

            return user;

        },

        // =============================================
        // RESTORE SESSION
        // =============================================

        async restore() {

            const token =

                Storage.getToken();

            const user =

                Storage.getUser();

            if (

                !token ||

                !user

            ) {

                return false;

            }

            State.token = token;

            State.currentUser = user;

            return await this.validate();

        },

        // =============================================
        // LOGOUT
        // =============================================

        async logout() {

            try {

                await API.post(

                    "/auth/logout"

                );

            }

            catch {}

            this.clearSession();

            window.location.replace(

                CONFIG.LOGIN_PAGE

            );

        },

        // =============================================
        // DASHBOARD
        // =============================================

        redirectToDashboard() {

            window.location.replace(

                CONFIG.DASHBOARD_PAGE

            );

        }

    }

);
// ======================================================
// LOGIN MODULE
// ======================================================

Object.assign(

    Login,

    {

        // =============================================
        // INITIALIZE
        // =============================================

        init() {

            if (

                !DOM.loginForm

            ) {

                return;

            }

            DOM.loginForm.addEventListener(

                "submit",

                event =>

                    this.submit(

                        event

                    )

            );

            if (

                DOM.togglePassword

            ) {

                DOM.togglePassword.addEventListener(

                    "click",

                    this.togglePassword

                );

            }

            if (

                DOM.remember

            ) {

                DOM.remember.checked =

                    Storage.rememberMeEnabled();

            }

            if (

                DOM.account

            ) {

                DOM.account.value =

                    Storage.getRememberedLogin();

                DOM.account.focus();

            }

        },

        // =============================================
        // PASSWORD VISIBILITY
        // =============================================

        togglePassword() {

            if (

                !DOM.password

            ) {

                return;

            }

            const visible =

                DOM.password.type ===

                "text";

            DOM.password.type =

                visible

                    ? "password"

                    : "text";

            if (

                DOM.togglePasswordIcon

            ) {

                DOM.togglePasswordIcon.className =

                    visible

                        ? "fa-regular fa-eye"

                        : "fa-regular fa-eye-slash";

            }

        },

        // =============================================
        // VALIDATION
        // =============================================

        validate() {

            const account =

                Utils.normalizeAccount(

                    DOM.account.value

                );

            const password =

                DOM.password.value;

            if (

                Utils.isEmpty(

                    account

                )

            ) {

                Toast.error(

                    "Enter your username or DaMail email."

                );

                DOM.account.focus();

                return false;

            }

            if (

                Utils.isEmpty(

                    password

                )

            ) {

                Toast.error(

                    "Enter your password."

                );

                DOM.password.focus();

                return false;

            }

            return true;

        },

        // =============================================
        // LOGIN
        // =============================================

        async submit(

            event

        ) {

            event.preventDefault();

            if (

                State.loggingIn

            ) {

                return;

            }

            if (

                !this.validate()

            ) {

                return;

            }

            State.loggingIn = true;

            Loading.show();

            try {

                const response =

                    await API.post(

                        "/auth/login",

                        {

                            login:

                                Utils.normalizeAccount(

                                    DOM.account.value

                                ),

                            password:

                                DOM.password.value

                        }

                    );

                if (

                    !response.ok ||

                    !response.success

                ) {

                    throw new Error(

                        response.message ||

                        "Invalid username or password."

                    );

                }

                const session =

                    response.data;

                if (

                    !session?.token ||

                    !session?.user

                ) {

                    throw new Error(

                        "The server returned an invalid login response."

                    );

                }

                if (

                    !Auth.createSession(

                    session.token,

                    session.user,

                    DOM.remember.checked

                    )

                ) {

                    throw new Error(

                        "Unable to create your session."

                    );

                }

                if (

                    DOM.remember.checked

                ) {

                    Storage.saveRememberedLogin(

                        Utils.normalizeAccount(

                            DOM.account.value

                        )

                    );

                }

                else {

                    Storage.clearRememberedLogin();

                }

                Toast.success(

                    response.message ||

                    "Login successful."

                );

                await Utils.wait(

                    700

                );

                Auth.redirectToDashboard();

            }

            catch (

                error

            ) {

                Toast.error(

                    error.message

                );

            }

            finally {

                State.loggingIn = false;

                Loading.hide();

            }

        }

    }

);
// ======================================================
// APPLICATION
// ======================================================

Object.assign(

    App,

    {

        // =============================================
        // RESTORE SESSION
        // =============================================

        async restoreSession() {

            if (

                !Auth.isLoggedIn()

            ) {

                return;

            }

            Loading.show();

            try {

                const valid =

                    await Auth.validate();

                if (

                    !valid

                ) {

                    return;

                }

                await Auth.refreshUser();

                if (

                    window.location.pathname

                        .toLowerCase()

                        .includes(

                            "index.html"

                        )

                ) {

                    Auth.redirectToDashboard();

                }

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

                Auth.clearSession();

            }

            finally {

                Loading.hide();

            }

        },

        // =============================================
        // RESTORE REMEMBERED ACCOUNT
        // =============================================

        restoreRememberedAccount() {

            if (

                !DOM.account ||

                !DOM.remember

            ) {

                return;

            }

            if (

                Storage.rememberMeEnabled()

            ) {

                DOM.remember.checked =

                    true;

                DOM.account.value =

                    Storage.getRememberedLogin();

            }

        },

        // =============================================
        // INITIALIZE LOGIN PAGE
        // =============================================

        initializeLoginPage() {

            if (

                !DOM.loginForm

            ) {

                return;

            }

            this.restoreRememberedAccount();

            Login.init();

        },

    }

);

// ======================================================
// GLOBAL EVENT MANAGER
// ======================================================

Object.assign(

    App,

    {

        // =============================================
        // REGISTER EVENTS
        // =============================================

        registerGlobalEvents() {

            //--------------------------------------------------
            // Network Status
            //--------------------------------------------------

            window.addEventListener(

                "online",

                () => {

                    State.online = true;

                    Toast.success(

                        "Internet connection restored."

                    );

                }

            );

            window.addEventListener(

                "offline",

                () => {

                    State.online = false;

                    Toast.warning(

                        "You are currently offline."

                    );

                }

            );

            //--------------------------------------------------
            // Visibility
            //--------------------------------------------------

            document.addEventListener(

                "visibilitychange",

                async () => {

                    if (

                        document.visibilityState !==

                        "visible"

                    ) {

                        return;

                    }

                    if (

                        Auth.isLoggedIn()

                    ) {

                        await Auth.validate();

                    }

                }

            );

            //--------------------------------------------------
            // Before Unload
            //--------------------------------------------------

            window.addEventListener(

                "beforeunload",

                () => {

                    Toast.clear();

                }

            );

            //--------------------------------------------------
            // Global Errors
            //--------------------------------------------------

            window.addEventListener(

                "error",

                event => {

                    console.error(

                        "[DaMail]",

                        event.error ||

                        event.message

                    );

                }

            );

            //--------------------------------------------------
            // Promise Errors
            //--------------------------------------------------

            window.addEventListener(

                "unhandledrejection",

                event => {

                    console.error(

                        "[Promise]",

                        event.reason

                    );

                }

            );

        }

    }

);

// ======================================================
// APPLICATION INFO
// ======================================================

const APP_INFO = Object.freeze({

    name:

        CONFIG.APP_NAME,

    version:

        CONFIG.VERSION,

    company:

        CONFIG.COMPANY

});

// ======================================================
// DEBUG
// ======================================================

const DEBUG = false;

if (

    DEBUG

) {

    console.table(

        APP_INFO

    );

}
// ======================================================
// FINAL INITIALIZATION
// ======================================================

Object.assign(

    App,

    {

        // =============================================
        // HEALTH CHECK
        // =============================================

        async healthCheck() {

            try {

                const online =

                    await Utils.isServerOnline();

                if (

                    !online

                ) {

                    Toast.warning(

                        "DaMail server is currently unavailable."

                    );

                }

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

            }

        },

        // =============================================
        // APPLICATION START
        // =============================================

        async start() {

            if (

                State.initialized

            ) {

                return;

            }

            State.initialized = true;

            Theme.initialize();

            this.registerGlobalEvents();

            await this.healthCheck();

            await this.restoreSession();

            this.initializeLoginPage();

            if (

                DEBUG

            ) {

                console.info(

                    `${CONFIG.APP_NAME} ${CONFIG.VERSION} started successfully.`

                );

            }

        }

    }

);

// ======================================================
// DOM READY
// ======================================================

document.addEventListener(

    "DOMContentLoaded",

    async () => {

        try {

            await App.start();

        }

        catch (

            error

        ) {

            console.error(

                error

            );

            Toast.error(

                "Unable to start DaMail."

            );

        }

    }

);

// ======================================================
// PAGE LOAD
// ======================================================

window.addEventListener(

    "load",

    () => {

        if (

            DEBUG

        ) {

            console.log(

                "DaMail fully loaded."

            );

        }

    }

);

// ======================================================
// PUBLIC API
// ======================================================

window.DaMail = Object.freeze({

    CONFIG,

    State,

    Utils,

    Storage,

    API,

    Auth,

    Login,

    App

});

// ======================================================
// END OF FILE
// ======================================================
