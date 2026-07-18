"use strict";

/* ==========================================================================
   DaMail Dashboard
   --------------------------------------------------------------------------
   Product      : DaMail
   Company      : cAlchemy NexTech
   Version      : 1.0.0
   Status       : Production
   Environment  : Browser + Electron
   --------------------------------------------------------------------------
   Rooted in Africa, Building for the World
========================================================================== */

/* ==========================================================================
   CONFIGURATION
========================================================================== */

const CONFIG = Object.freeze({

    API_BASE: (() => {

        const configured =
            document
                .getElementById("app-config")
                ?.dataset.api;

        return configured &&
            /^https?:\/\//i.test(configured)
            ? configured.replace(/\/$/, "")
            : "http://localhost:3000/api";

    })(),

    VERSION:

        document
            .getElementById("app-config")
            ?.dataset.version ||

        "1.0.0",

    LOGIN_PAGE:

        "index.html",

    REQUEST_TIMEOUT:

        30000,

    AUTO_REFRESH_INTERVAL:

        60000,

    MAILS_PER_PAGE:

        50,

    MAX_ATTACHMENTS:

        10,

    MAX_ATTACHMENT_SIZE:

        15 * 1024 * 1024

});

/* ==========================================================================
   APPLICATION STATE
========================================================================== */

const STATE = {

    initialized: false,

    booting: false,

    authenticated: false,

    token:

        localStorage.getItem(

            "damail_token"

        ),

    user: null,

    currentMailbox:

        "inbox",

    currentPage:

        1,

    pagination: {

        total: 0,

        pages: 1

    },

    searchQuery:

        "",

    selectedEmails:

        new Set(),

    currentEmail:

        null,

    emails: [],

    statistics: {},

    notifications: [],

    profile: null,

    refreshTimer: null,

    online:

        navigator.onLine,

    overlay: {

        active: null,

        loading: false,

        compose: false,

        profile: false,

        notifications: false,

        confirm: false,

        context: false

    }

};

/* ==========================================================================
   DOM HELPERS
========================================================================== */

const $ = (

    selector,

    parent = document

) =>

    parent.querySelector(

        selector

    );

const $$ = (

    selector,

    parent = document

) =>

    Array.from(

        parent.querySelectorAll(

            selector

        )

    );

const byId = id =>

    document.getElementById(

        id

    );

/* ==========================================================================
   DOM CACHE
========================================================================== */

const DOM = {

    cache:

        new Map(),

    get(id) {

        if (

            !this.cache.has(id)

        ) {

            this.cache.set(

                id,

                byId(id)

            );

        }

        return this.cache.get(id);

    },

    clear() {

        this.cache.clear();

    }

};

/* ==========================================================================
   LOGGER
========================================================================== */

const LOG = Object.freeze({

    info(...message) {

        console.info(

            "[DaMail]",

            ...message

        );

    },

    warn(...message) {

        console.warn(

            "[DaMail]",

            ...message

        );

    },

    error(...message) {

        console.error(

            "[DaMail]",

            ...message

        );

    }

});

/* ==========================================================================
   STORAGE KEYS
========================================================================== */

const STORAGE = Object.freeze({

    TOKEN:

        "damail_token",

    USER:

        "damail_user",

    REMEMBER:

        "damail_remember",

    THEME:

        "damail_theme"

});

/* ==========================================================================
   HTTP STATUS CODES
========================================================================== */

const HTTP = Object.freeze({

    OK: 200,

    CREATED: 201,

    NO_CONTENT: 204,

    BAD_REQUEST: 400,

    UNAUTHORIZED: 401,

    FORBIDDEN: 403,

    NOT_FOUND: 404,

    CONFLICT: 409,

    PAYLOAD_TOO_LARGE: 413,

    UNPROCESSABLE_ENTITY: 422,

    TOO_MANY_REQUESTS: 429,

    INTERNAL_SERVER_ERROR: 500,

    SERVICE_UNAVAILABLE: 503

});

/* ==========================================================================
   API ENDPOINTS
   (Matches Existing Backend)
========================================================================== */

const ENDPOINTS = Object.freeze({

    AUTH: {

        LOGIN: "/auth/login",

        LOGOUT: "/auth/logout",

        REGISTER: "/auth/register",

        CURRENT_USER: "/auth/me",

        VALIDATE: "/auth/validate",

        REFRESH: "/auth/refresh",

        PROFILE: "/auth/profile",

        CHANGE_PASSWORD: "/auth/change-password",

        FORGOT_PASSWORD: "/auth/forgot-password",

        VERIFY_SECURITY: "/auth/verify-security",

        RESET_PASSWORD: "/auth/reset-password"

    },

    EMAIL: {

        INBOX: "/emails/mailbox/inbox",

        UNREAD: "/emails/mailbox/unread",

        STARRED: "/emails/mailbox/starred",

        IMPORTANT: "/emails/mailbox/important",

        SENT: "/emails/mailbox/sent",

        DRAFTS: "/emails/mailbox/drafts",

        TRASH: "/emails/mailbox/trash",

        SPAM: "/emails/mailbox/spam",

        ARCHIVE: "/emails/mailbox/archive",

        SEARCH: "/emails/search",

        STATISTICS: "/emails/statistics",

        SYNC: "/emails/sync",

        SEND: "/emails/send",

        DRAFT: "/emails/draft"

    },

    NOTIFICATION: {

        ROOT: "/notifications",

        COUNT: "/notifications/count",

        UNREAD: "/notifications/unread",

        READ_ALL: "/notifications/read-all"

    },

    PROFILE: {

        ROOT: "/profile",

        SUMMARY: "/profile/summary",

        STORAGE: "/profile/storage",

        AVATAR: "/profile/avatar",

        PASSWORD: "/profile/password"

    },

    ATTACHMENT: {

        ROOT: "/attachments",

        UPLOAD: "/attachments/upload"

    }

});

/* ==========================================================================
   STORAGE UTILITIES
========================================================================== */

const STORAGE_MANAGER = Object.freeze({

    get(key, fallback = null) {

        try {

            const value =

                localStorage.getItem(key);

            if (value === null) {

                return fallback;

            }

            return JSON.parse(value);

        }

        catch {

            return fallback;

        }

    },

    getRaw(key, fallback = null) {

        const value =

            localStorage.getItem(key);

        return value === null

            ? fallback

            : value;

    },

    set(key, value) {

        localStorage.setItem(

            key,

            JSON.stringify(value)

        );

    },

    setRaw(key, value) {

        localStorage.setItem(

            key,

            value

        );

    },

    remove(key) {

        localStorage.removeItem(key);

    },

    clear() {

        localStorage.clear();

    }

});

/* ==========================================================================
   NETWORK STATE
========================================================================== */

const NETWORK = {

    online: navigator.onLine,

    initialize() {

        window.addEventListener(

            "online",

            () => {

                this.online = true;

                LOG.info(

                    "Connection restored."

                );

            }

        );

        window.addEventListener(

            "offline",

            () => {

                this.online = false;

                LOG.warn(

                    "Connection lost."

                );

            }

        );

    },

    ensure() {

        if (!this.online) {

            throw new Error(

                "No internet connection."

            );

        }

    }

};

/* ==========================================================================
   REQUEST UTILITIES
========================================================================== */

const REQUEST = Object.freeze({

    token() {

        return STATE.token;

    },

    authorization() {

        const token = this.token();

        return token

            ? `Bearer ${token}`

            : null;

    },

    headers({

        formData = false,

        extra = {}

    } = {}) {

        const headers = {

            Accept: "application/json",

            ...extra

        };

        if (!formData) {

            headers["Content-Type"] =

                "application/json";

        }

        const authorization =

            this.authorization();

        if (authorization) {

            headers.Authorization =

                authorization;

        }

        return headers;

    },

    options({

        method = "GET",

        body = null,

        headers = {},

        formData = false,

        credentials = "include"

    } = {}) {

        const options = {

            method,

            credentials,

            headers: this.headers({

                formData,

                extra: headers

            })

        };

        if (body !== null) {

            options.body =

                formData

                    ? body

                    : JSON.stringify(body);

        }

        return options;

    }

});

/* ==========================================================================
   REQUEST CONTROLLER
========================================================================== */

const REQUEST_CONTROLLER = {

    active:

        new Set(),

    create() {

        const controller =

            new AbortController();

        this.active.add(

            controller

        );

        return controller;

    },

    release(controller) {

        this.active.delete(

            controller

        );

    },

    abort(controller) {

        if (

            controller &&

            !controller.signal.aborted

        ) {

            controller.abort();

        }

        this.release(

            controller

        );

    },

    abortAll() {

        this.active.forEach(

            controller => {

                if (

                    !controller.signal.aborted

                ) {

                    controller.abort();

                }

            }

        );

        this.active.clear();

    }

};

/* ==========================================================================
   REQUEST TIMEOUT
========================================================================== */

const REQUEST_TIMEOUT = Object.freeze({

    create(controller) {

        return window.setTimeout(

            () => {

                if (

                    !controller.signal.aborted

                ) {

                    controller.abort(

                        "Request Timeout"

                    );

                }

            },

            CONFIG.REQUEST_TIMEOUT

        );

    },

    clear(timer) {

        clearTimeout(timer);

    }

});

/* ==========================================================================
   RESPONSE PARSER
========================================================================== */

const RESPONSE = Object.freeze({

    async parse(response) {

        const type =

            response.headers.get(

                "content-type"

            ) || "";

        if (

            type.includes(

                "application/json"

            )

        ) {

            return await response.json();

        }

        if (

            type.startsWith(

                "text/"

            )

        ) {

            return await response.text();

        }

        if (

            response.status ===

            HTTP.NO_CONTENT

        ) {

            return null;

        }

        return await response.blob();

    }

});

/* ==========================================================================
   ERROR NORMALIZER
========================================================================== */

const ERROR = Object.freeze({

    normalize(

        error,

        endpoint = ""

    ) {

        return {

            endpoint,

            name:

                error.name ||

                "RequestError",

            message:

                error.message ||

                "Unknown error.",

            status:

                error.status ||

                HTTP.INTERNAL_SERVER_ERROR,

            payload:

                error.payload ||

                null,

            timestamp:

                new Date()

                    .toISOString()

        };

    }

});
/* ==========================================================================
   API CLIENT
========================================================================== */

const API = {

    async request(

        endpoint,

        options = {}

    ) {

        NETWORK.ensure();

        const controller =

            REQUEST_CONTROLLER.create();

        const timeout =

            REQUEST_TIMEOUT.create(

                controller

            );

        try {

            const response =

                await fetch(

                    `${CONFIG.API_BASE}${endpoint}`,

                    {

                        ...options,

                        signal:

                            controller.signal

                    }

                );

            const data =

                await RESPONSE.parse(

                    response

                );

            if (

                !response.ok

            ) {

                const error =

                    new Error(

                        data?.message ||

                        response.statusText ||

                        "Request failed."

                    );

                error.status =

                    response.status;

                error.payload =

                    data;

                throw error;

            }

            return data;

        }

        catch (error) {

            throw ERROR.normalize(

                error,

                endpoint

            );

        }

        finally {

            REQUEST_TIMEOUT.clear(

                timeout

            );

            REQUEST_CONTROLLER.release(

                controller

            );

        }

    },

    get(

        endpoint,

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "GET",

                headers

            })

        );

    },

    post(

        endpoint,

        body = {},

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "POST",

                body,

                headers

            })

        );

    },

    put(

        endpoint,

        body = {},

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "PUT",

                body,

                headers

            })

        );

    },

    patch(

        endpoint,

        body = {},

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "PATCH",

                body,

                headers

            })

        );

    },

    delete(

        endpoint,

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "DELETE",

                headers

            })

        );

    },

    upload(

        endpoint,

        formData,

        headers = {}

    ) {

        return this.request(

            endpoint,

            REQUEST.options({

                method: "POST",

                body:

                    formData,

                formData:

                    true,

                headers

            })

        );

    },

    download(

        endpoint,

        headers = {}

    ) {

        return fetch(

            `${CONFIG.API_BASE}${endpoint}`,

            {

                method: "GET",

                headers:

                    REQUEST.headers({

                        extra:

                            headers

                    })

            }

        );

    }

};

/* ==========================================================================
   API HELPERS
========================================================================== */

const API_HELPER = Object.freeze({

    async health() {

        return API.get(

            ENDPOINTS.AUTH

                .VALIDATE

        );

    },

    async currentUser() {

        return API.get(

            ENDPOINTS.AUTH

                .CURRENT_USER

        );

    },

    async refresh() {

        return API.get(

            ENDPOINTS.AUTH

                .REFRESH

        );

    }

});

/* ==========================================================================
   AUTHENTICATION MANAGER
========================================================================== */

const AUTH = {

    initialize() {

        STATE.token =

            STORAGE_MANAGER.get(

                STORAGE.TOKEN

            );

        STATE.user =

            STORAGE_MANAGER.get(

                STORAGE.USER

            );

        STATE.authenticated =

            Boolean(

                STATE.token

            );

    },

    isAuthenticated() {

        return (

            STATE.authenticated &&

            Boolean(

                STATE.token

            )

        );

    },

    token() {

        return STATE.token;

    },

    user() {

        return STATE.user;

    },

    setSession({

        token,

        user

    }) {

        STATE.token = token;

        STATE.user = user;

        STATE.authenticated = true;

        STORAGE_MANAGER.setRaw(

            STORAGE.TOKEN,

            token

        );

        STORAGE_MANAGER.set(

            STORAGE.USER,

            user

        );

    },

    clearSession() {

        STATE.token = null;

        STATE.user = null;

        STATE.authenticated = false;

        STATE.selectedEmails.clear();

        STATE.currentEmail = null;

        STATE.emails = [];

        STORAGE_MANAGER.remove(

            STORAGE.TOKEN

        );

        STORAGE_MANAGER.remove(

            STORAGE.USER

        );

    },

    async validate() {

        if (

            !this.isAuthenticated()

        ) {

            return false;

        }

        try {

            const response =

                await API.get(

                    ENDPOINTS.AUTH.VALIDATE

                );

            if (

                response.success

            ) {

                return true;

            }

        }

        catch (

            error

        ) {

            LOG.warn(

                "Token validation failed.",

                error

            );

        }

        this.clearSession();

        return false;

    },

    async loadCurrentUser() {

        try {

            const response =

                await API.get(

                    ENDPOINTS.AUTH.CURRENT_USER

                );

            if (

                response.success

            ) {

                STATE.user =

                    response.data.user;

                STORAGE_MANAGER.set(

                    STORAGE.USER,

                    STATE.user

                );

                return STATE.user;

            }

        }

        catch (

            error

        ) {

            LOG.error(

                error

            );

        }

        return null;

    },

    async refresh() {

        try {

            const response =

                await API.get(

                    ENDPOINTS.AUTH.REFRESH

                );

            if (

                response.success

            ) {

                STATE.user =

                    response.data.user;

                STORAGE_MANAGER.set(

                    STORAGE.USER,

                    STATE.user

                );

            }

        }

        catch (

            error

        ) {

            LOG.warn(

                "Profile refresh failed.",

                error

            );

        }

    },

    async logout() {

        try {

            await API.post(

                ENDPOINTS.AUTH.LOGOUT

            );

        }

        catch (

            error

        ) {

            LOG.warn(

                error

            );

        }

        finally {

            this.clearSession();

            window.location.href =

                CONFIG.LOGIN_PAGE;

        }

    }

};

/* ==========================================================================
   LOADING MANAGER
========================================================================== */

const LOADING = {

    depth: 0,

    screen() {

        return DOM.get(

            "loading-screen"

        );

    },

    message() {

        return DOM.get(

            "loading-message"

        );

    },

    show(

        message = "Loading DaMail..."

    ) {

        this.depth++;

        const screen =

            this.screen();

        const label =

            this.message();

        if (

            label

        ) {

            label.textContent =

                message;

        }

        if (

            screen

        ) {

            screen.hidden = false;

            screen.classList.remove(

                "hidden"

            );

        }

        STATE.overlay.loading = true;

    },

    hide() {

        if (

            this.depth > 0

        ) {

            this.depth--;

        }

        if (

            this.depth > 0

        ) {

            return;

        }

        this.depth = 0;

        const screen =

            this.screen();

        if (

            screen

        ) {

            screen.classList.add(

                "hidden"

            );

            window.setTimeout(

                () => {

                    screen.remove();

                },

                350

            );

        }

        STATE.overlay.loading = false;

    },

    reset() {

        this.depth = 0;

        STATE.overlay.loading = false;

        const screen =

            this.screen();

        if (

            screen

        ) {

            screen.remove();

        }

    }

};

/* ==========================================================================
   OVERLAY MANAGER
========================================================================== */

const OVERLAY = {

    active: null,

    registry: Object.freeze({

        compose:

            "compose-modal",

        notifications:

            "notifications-panel",

        profile:

            "profile-dropdown",

        confirm:

            "confirm-modal",

        context:

            "context-menu",

        search:

            "search-results-panel"

    }),

    element(name) {

        return DOM.get(

            this.registry[name]

        );

    },

    open(name) {

        const element =

            this.element(name);

        if (

            !element

        ) {

            return false;

        }

        this.closeAll();

        element.hidden = false;

        element.classList.add(

            "open",

            "active"

        );

        this.active = name;

        STATE.overlay.active =

            name;

        STATE.overlay[name] = true;

        return true;

    },

    close(name) {

        if (
            name === "compose"
        ) {

            ATTACHMENT_TRACE.record(
                "overlay-close-compose",
                {},
                true
            );

        }

        const element =

            this.element(name);

        if (

            element

        ) {

            element.hidden = true;

            element.classList.remove(

                "open",

                "active",

                "show"

            );

        }

        if (

            this.active === name

        ) {

            this.active = null;

            STATE.overlay.active =

                null;

        }

        if (

            Object.hasOwn(

                STATE.overlay,

                name

            )

        ) {

            STATE.overlay[name] =

                false;

        }

    },

    closeAll() {

        ATTACHMENT_TRACE.record(
            "overlay-close-all",
            {},
            true
        );

        Object.keys(

            this.registry

        ).forEach(

            name =>

                this.close(name)

        );

    },

    toggle(name) {

        if (

            this.active === name

        ) {

            this.close(name);

        }

        else {

            this.open(name);

        }

    },

    reset() {

        this.closeAll();

    }

};

/* ==========================================================================
   DASHBOARD BOOTSTRAP
========================================================================== */

const DASHBOARD = {

    refreshing: false,

    async initialize() {

        if (

            STATE.initialized ||

            STATE.booting

        ) {

            return;

        }

        STATE.booting = true;

        LOADING.show(

            "Loading DaMail..."

        );

        try {

            //--------------------------------------------------
            // Core
            //--------------------------------------------------

            NETWORK.initialize();

            AUTH.initialize();

            //--------------------------------------------------
            // Session
            //--------------------------------------------------

            const valid =

                await AUTH.validate();

            if (

                !valid

            ) {

                return AUTH.logout();

            }

            //--------------------------------------------------
            // User
            //--------------------------------------------------

            await AUTH.loadCurrentUser();

            //--------------------------------------------------
            // Dashboard
            //--------------------------------------------------

            await Promise.all([

                MAILBOX.load(

                    "inbox"

                ),

                NOTIFICATIONS.load(),

                PROFILE.load(),

                STATISTICS.load()

            ]);

            //--------------------------------------------------
            // Events
            //--------------------------------------------------

            EVENTS.initialize();

            //--------------------------------------------------
            // Success
            //--------------------------------------------------

            STATE.initialized = true;

            LOG.info(

                "DaMail Dashboard Ready."

            );

        }

        catch (

            error

        ) {

            LOG.error(

                error

            );

            UI.error(

                error.message ||

                "Dashboard failed to initialize."

            );

        }

        finally {

            STATE.booting = false;

            LOADING.hide();

        }

    },

    async refresh() {

        if (this.refreshing) {

            return;

        }

        this.refreshing = true;

        try {

            await Promise.all([

                MAILBOX.refresh(),

                NOTIFICATIONS.refresh(),

                PROFILE.refresh()

            ]);

        }

        catch (

            error

        ) {

            LOG.error(

                error

            );

        }

        finally {

            this.refreshing = false;

        }

    },

    startAutoRefresh() {

        this.stopAutoRefresh();

        STATE.refreshTimer =

            window.setInterval(

                () => {

                    if (

                        document.hidden ||

                        !AUTH.isAuthenticated() ||

                        OVERLAY.active

                    ) {

                        return;

                    }

                    this.refresh();

                },

                CONFIG.AUTO_REFRESH_INTERVAL

            );

    },

    stopAutoRefresh() {

        if (

            STATE.refreshTimer

        ) {

            clearInterval(

                STATE.refreshTimer

            );

            STATE.refreshTimer =

                null;

        }

    }

};

/* ==========================================================================
   APPLICATION START
========================================================================== */

window.addEventListener(

    "beforeunload",

    () => {

        DASHBOARD.stopAutoRefresh();

        REQUEST_CONTROLLER.abortAll();

    }

);

/* ==========================================================================
   MAILBOX MANAGER
========================================================================== */

const MAILBOX = {

    async load(

        mailbox = "inbox",

        page = 1

    ) {

        STATE.currentMailbox =

            mailbox;

        STATE.currentPage =

            page;

        STATE.selectedEmails.clear();

        LOADING.show(

            `Loading ${mailbox}...`

        );

        try {

            const endpoint =

                this.endpoint(

                    mailbox

                );

            const response =

                await API.get(

                    `${endpoint}?page=${page}&limit=${CONFIG.MAILS_PER_PAGE}`

                );

            STATE.emails =

                response.emails ||

                response.data?.emails ||

                [];

            STATE.pagination = {

                total:

                    response.total ??

                    response.data?.total ??

                    0,

                pages: Math.max(

                    1,

                    response.pages ??

                    response.data?.pages ??

                    1

                )

            };

            this.render();

            return STATE.emails;

        }

        finally {

            LOADING.hide();

        }

    },

    async refresh() {

        const emails = await this.load(

            STATE.currentMailbox,

            STATE.currentPage

        );

        await STATISTICS.refresh();

        return emails;

    },

    endpoint(mailbox) {

        switch (

            mailbox

        ) {

            case "inbox":

                return ENDPOINTS.EMAIL.INBOX;

            case "sent":

                return ENDPOINTS.EMAIL.SENT;

            case "drafts":

                return ENDPOINTS.EMAIL.DRAFTS;

            case "trash":

                return ENDPOINTS.EMAIL.TRASH;

            case "spam":

                return ENDPOINTS.EMAIL.SPAM;

            case "archive":

                return ENDPOINTS.EMAIL.ARCHIVE;

            case "starred":

                return ENDPOINTS.EMAIL.STARRED;

            case "important":

                return ENDPOINTS.EMAIL.IMPORTANT;

            case "unread":

                return ENDPOINTS.EMAIL.UNREAD;

            default:

                return ENDPOINTS.EMAIL.INBOX;

        }

    },

    async open(

        emailId

    ) {

        LOADING.show(

            "Opening email..."

        );

        try {

            const response =

                await API.get(

                    `/emails/${emailId}`

                );

            STATE.currentEmail =

                response.email ||

                response.data?.email ||

                null;

            EMAIL_VIEWER.render(

                STATE.currentEmail

            );

            return STATE.currentEmail;

        }

        finally {

            LOADING.hide();

        }

    },

    async search(

        keyword

    ) {

        STATE.searchQuery =

            keyword;

        LOADING.show(

            "Searching..."

        );

        try {

            const response =

                await API.get(

                    `${ENDPOINTS.EMAIL.SEARCH}?q=${encodeURIComponent(keyword)}&page=1&limit=${CONFIG.MAILS_PER_PAGE}`

                );

            STATE.emails =

                response.emails ||

                response.data?.emails ||

                [];

            this.render();

        }

        finally {

            LOADING.hide();

        }

    },

    async statistics() {

        const response =

            await API.get(

                ENDPOINTS.EMAIL.STATISTICS

            );

        STATE.statistics =

            response.statistics ||

            response.data?.statistics ||

            {};

        return STATE.statistics;

    },

    clearSelection() {

        STATE.selectedEmails.clear();

        document

            .querySelectorAll(

                ".email-selected"

            )

            .forEach(

                element =>

                    element.classList.remove(

                        "email-selected"

                    )

            );

    },

    toggleSelection(

        emailId

    ) {

        if (

            STATE.selectedEmails.has(

                emailId

            )

        ) {

            STATE.selectedEmails.delete(

                emailId

            );

        }

        else {

            STATE.selectedEmails.add(

                emailId

            );

        }

    },

    selectAll() {

        STATE.selectedEmails.clear();

        STATE.emails.forEach(

            email =>

                STATE.selectedEmails.add(

                    email._id

                )

        );

    },

    render() {

        if (

            typeof UI !==

            "undefined" &&

            typeof UI.renderMailbox ===

            "function"

        ) {

            UI.renderMailbox(

                STATE.emails,

                STATE.currentMailbox

            );

        }

    }

};

/* ==========================================================================
   EMAIL ACTIONS
========================================================================== */

const EMAIL_ACTIONS = {

    async markRead(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/read`

            );

        await MAILBOX.refresh();

        return response;

    },

    async markUnread(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/unread`

            );

        await MAILBOX.refresh();

        return response;

    },

    async star(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/star`

            );

        await MAILBOX.refresh();

        return response;

    },

    async unstar(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/unstar`

            );

        await MAILBOX.refresh();

        return response;

    },

    async markImportant(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/important`

            );

        await MAILBOX.refresh();

        return response;

    },

    async removeImportant(emailId) {

        const response =

            await API.patch(

            `/emails/${emailId}/unimportant`

            );

        await MAILBOX.refresh();

        return response;

    },

    async moveToTrash(emailId) {

        const response =

            await API.delete(

                `/emails/${emailId}`

            );

        await MAILBOX.refresh();

        return response;

    },

    async restore(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/restore`

            );

        await MAILBOX.refresh();

        if (STATE.currentEmail?._id === emailId) {

            STATE.currentEmail = null;

            EMAIL_VIEWER.render(null);

        }

        return response;

    },

    async archive(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/archive`

            );

        await MAILBOX.refresh();

        return response;

    },

    async restoreArchive(emailId) {

        const response =

            await API.patch(

            `/emails/${emailId}/unarchive`

            );

        await MAILBOX.refresh();

        return response;

    },

    async markSpam(emailId) {

        const response =

            await API.patch(

                `/emails/${emailId}/spam`

            );

        await MAILBOX.refresh();

        return response;

    },

    async removeSpam(emailId) {

        const response =

            await API.patch(

            `/emails/${emailId}/not-spam`

            );

        await MAILBOX.refresh();

        return response;

    },

    async deleteForever(emailId) {

        const response =

            await API.delete(

            `/emails/${emailId}/permanent`

            );

        await MAILBOX.refresh();

        return response;

    },

    async emptyTrash() {

        const response =

            await API.delete(

            "/emails/trash/empty"

            );

        await MAILBOX.refresh();

        return response;

    },

    async getThread(threadId) {

        return API.get(

            `/emails/thread/${threadId}`

        );

    },

    async bulkRead(emailIds = []) {

        return API.patch(

            "/emails/read",

            {

                emails: emailIds

            }

        );

    },

    async bulkUnread(emailIds = []) {

        return API.patch(

            "/emails/unread",

            {

                emails: emailIds

            }

        );

    },

    async bulkTrash(emailIds = []) {

        return API.patch(

            "/emails/trash",

            {

                emails: emailIds

            }

        );

    },

    async bulkDelete(emailIds = []) {

        return API.delete(

            "/emails",

            {

                emails: emailIds

            }

        );

    }

};

/* ===========================================================================
   COMPOSE MANAGER
========================================================================== */

const ATTACHMENT_TRACE = {

    active: false,

    entries: [],

    storageKey: "damail.attachment-trace",

    observer: null,

    cleanupTimer: null,

    handlers: null,

    persist() {

        try {

            sessionStorage.setItem(

                this.storageKey,

                JSON.stringify(this.entries)

            );

        }

        catch {

            // Tracing must never affect the compose flow.

        }

    },

    restore() {

        try {

            const saved =

                JSON.parse(

                    sessionStorage.getItem(this.storageKey) || "[]"

                );

            this.entries = Array.isArray(saved) ? saved : [];

            if (this.entries.length) {

                this.entries.push({

                    event: "page-restored",

                    timestamp: new Date().toISOString(),

                    navigationType:

                        performance.getEntriesByType("navigation")[0]?.type || null

                });

                this.persist();

            }

        }

        catch {

            this.entries = [];

        }

        window.__DaMailAttachmentTrace = this.entries;

    },

    record(event, details = {}, includeStack = false) {

        if (!this.active) {

            return;

        }

        const modal = DOM.get("compose-modal");

        const entry = {

            event,

            timestamp: new Date().toISOString(),

            documentHidden: document.hidden,

            composeHidden: modal?.hidden ?? null,

            activeOverlay: OVERLAY.active,

            ...details

        };

        if (includeStack) {

            entry.stack = new Error().stack;

        }

        this.entries.push(entry);

        this.persist();

        console.debug("[DaMail attachment trace]", entry);

    },

    start() {

        this.stop();

        this.active = true;

        this.entries = [];

        try {

            sessionStorage.removeItem(this.storageKey);

        }

        catch {

            // Tracing must never affect the compose flow.

        }

        window.__DaMailAttachmentTrace = this.entries;

        const modal = DOM.get("compose-modal");

        if (modal) {

            this.observer = new MutationObserver(mutations => {

                mutations.forEach(mutation => {

                    this.record("compose-modal-mutation", {

                        attribute: mutation.attributeName,

                        hidden: modal.hidden,

                        className: modal.className

                    });

                });

            });

            this.observer.observe(modal, {

                attributes: true,

                attributeFilter: ["hidden", "class", "style"]

            });

        }

        this.handlers = {

            blur: () => this.record("window-blur"),

            focus: () => this.record("window-focus"),

            visibility: () => this.record("visibilitychange"),

            pagehide: () => this.record("pagehide"),

            beforeunload: event => this.record("beforeunload", {

                defaultPrevented: event.defaultPrevented

            }, true),

            submit: event => this.record("captured-form-submit", {

                formId: event.target?.id || null,

                action: event.target?.action || null,

                submitter: event.submitter?.id || null,

                defaultPrevented: event.defaultPrevented

            }, true),

            reset: event => this.record("captured-form-reset", {

                formId: event.target?.id || null

            }, true)

        };

        window.addEventListener("blur", this.handlers.blur, true);

        window.addEventListener("focus", this.handlers.focus, true);

        window.addEventListener("pagehide", this.handlers.pagehide, true);

        window.addEventListener("beforeunload", this.handlers.beforeunload, true);

        document.addEventListener("visibilitychange", this.handlers.visibility, true);

        document.addEventListener("submit", this.handlers.submit, true);

        document.addEventListener("reset", this.handlers.reset, true);

        this.record("attachment-picker-requested");

        this.cleanupTimer = window.setTimeout(

            () => this.stop(),

            30000

        );

    },

    stop(delay = 0) {

        if (delay > 0) {

            window.clearTimeout(this.cleanupTimer);

            this.cleanupTimer = window.setTimeout(

                () => this.stop(),

                delay

            );

            return;

        }

        window.clearTimeout(this.cleanupTimer);

        this.cleanupTimer = null;

        this.observer?.disconnect();

        this.observer = null;

        if (this.handlers) {

            window.removeEventListener("blur", this.handlers.blur, true);

            window.removeEventListener("focus", this.handlers.focus, true);

            window.removeEventListener("pagehide", this.handlers.pagehide, true);

            window.removeEventListener("beforeunload", this.handlers.beforeunload, true);

            document.removeEventListener("visibilitychange", this.handlers.visibility, true);

            document.removeEventListener("submit", this.handlers.submit, true);

            document.removeEventListener("reset", this.handlers.reset, true);

        }

        this.handlers = null;

        this.active = false;

    }

};

ATTACHMENT_TRACE.restore();

const COMPOSE = {

    mode: "new",

    draftId: null,

    replyTo: null,

    attachments: [],

    uploads: new Map(),

    minimized: false,

    maximized: false,

    applyWindowState() {

        const modal = DOM.get("compose-modal");

        const maximizeButton = DOM.get("compose-maximize");

        modal?.classList.toggle(

            "is-maximized",

            this.maximized

        );

        maximizeButton?.setAttribute(

            "aria-pressed",

            String(this.maximized)

        );

        maximizeButton?.setAttribute(

            "title",

            this.maximized ? "Restore" : "Maximize"

        );

    },

    reset() {

        ATTACHMENT_TRACE.record("compose-reset", {}, true);

        this.mode = "new";

        this.draftId = null;

        this.replyTo = null;

        this.attachments = [];

        this.uploads.clear();

        this.minimized = false;

        this.maximized = false;

        this.applyWindowState();

        const form =

            DOM.get("compose-form");

        if (form) {

            form.reset();

        }

        const attachmentList =

            DOM.get("attachment-list");

        if (attachmentList) {

            attachmentList.innerHTML = "";

        }

    },

    open(

        mode = "new",

        email = null

    ) {

        if (
            this.minimized &&

            arguments.length === 0
        ) {

            this.minimized = false;

            this.applyWindowState();

            OVERLAY.open("compose");

            return;

        }

        this.mode = mode;

        this.replyTo =

            email ||

            null;

        this.applyWindowState();

        OVERLAY.open("compose");

    },

    openDraft(draft) {

        this.reset();

        this.mode = "draft";

        this.draftId = draft._id || null;

        const recipients = value =>

            (Array.isArray(value) ? value : [])

                .map(recipient => recipient.email || recipient)

                .filter(Boolean)

                .join(", ");

        const fields = {

            "compose-to": recipients(draft.to || draft.recipients),

            "compose-cc": recipients(draft.cc),

            "compose-bcc": recipients(draft.bcc),

            "compose-subject": draft.subject || "",

            "compose-body": draft.body || "",

            "compose-priority": draft.priority || "normal",

            "compose-labels": Array.isArray(draft.labels) ? draft.labels.join(", ") : ""

        };

        Object.entries(fields).forEach(([id, value]) => {

            const input = DOM.get(id);

            if (input) {

                input.value = value;

            }

        });

        this.attachments = (draft.attachments || []).map(attachment => ({

            ...attachment,

            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,

            progress: 100,

            status: "complete"

        }));

        this.renderAttachments();

        OVERLAY.open("compose");

    },

    close() {

        ATTACHMENT_TRACE.record("compose-close", {}, true);

        this.reset();

        OVERLAY.close("compose");

    },

    minimize() {

        if (
            OVERLAY.active !== "compose"
        ) {

            return;

        }

        this.minimized = true;

        OVERLAY.close("compose");

    },

    toggleMaximize() {

        this.maximized = !this.maximized;

        this.applyWindowState();

    },

    setAttachments(files) {

        ATTACHMENT_TRACE.record("file-input-change", {

            files: files?.length || 0

        });

        const selected = Array.from(files || []);

        const available =

            CONFIG.MAX_ATTACHMENTS - this.attachments.length;

        selected

            .slice(0, Math.max(available, 0))

            .forEach(file => this.addAttachment(file));

        const input = DOM.get("compose-attachment");

        if (input) {

            input.value = "";

        }

    },

    addAttachment(file) {

        ATTACHMENT_TRACE.record("attachment-added", {

            name: file?.name || null,

            size: file?.size || 0

        });

        if (!file || file.size > CONFIG.MAX_ATTACHMENT_SIZE) {

            UI.error("Attachment exceeds the allowed size.");

            return;

        }

        const attachment = {

            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,

            filename: file.name,

            originalName: file.name,

            mimeType: file.type || "application/octet-stream",

            size: file.size,

            path: "",

            progress: 0,

            status: "uploading"

        };

        this.attachments.push(attachment);

        this.renderAttachments();

        const upload = this.uploadAttachment(file, attachment);

        this.uploads.set(attachment.id, upload);

        upload.finally(() => this.uploads.delete(attachment.id));

    },

    uploadAttachment(file, attachment) {

        ATTACHMENT_TRACE.record("attachment-upload-created", {

            name: file.name

        });

        return new Promise((resolve, reject) => {

            const request = new XMLHttpRequest();

            const formData = new FormData();

            formData.append("attachment", file);

            request.open(

                "POST",

                `${CONFIG.API_BASE}${ENDPOINTS.ATTACHMENT.UPLOAD}`

            );

            request.withCredentials = true;

            Object.entries(REQUEST.headers({ formData: true }))

                .forEach(([name, value]) => request.setRequestHeader(name, value));

            request.upload.onprogress = event => {

                ATTACHMENT_TRACE.record("attachment-upload-progress", {

                    loaded: event.loaded,

                    total: event.total

                });

                if (event.lengthComputable) {

                    attachment.progress = Math.round((event.loaded / event.total) * 100);

                    this.renderAttachments();

                }

            };

            request.onload = () => {

                ATTACHMENT_TRACE.record("attachment-upload-complete", {

                    status: request.status

                });

                let payload = null;

                try {

                    payload = JSON.parse(request.responseText || "{}");

                }

                catch {

                    payload = {};

                }

                if (request.status < 200 || request.status >= 300) {

                    attachment.status = "error";

                    this.renderAttachments();

                    reject(new Error(payload.message || "Attachment upload failed."));

                    return;

                }

                Object.assign(

                    attachment,

                    payload.attachment || payload.data?.attachment || {},

                    {

                        progress: 100,

                        status: "complete"

                    }

                );

                this.renderAttachments();

                resolve(attachment);

            };

            request.onerror = () => {

                ATTACHMENT_TRACE.record("attachment-upload-error");

                attachment.status = "error";

                this.renderAttachments();

                reject(new Error("Attachment upload failed."));

            };

            request.send(formData);

            ATTACHMENT_TRACE.record("attachment-upload-sent");

        }).catch(error => {

            LOG.error(error);

            return null;

        });

    },

    async waitForUploads() {

        await Promise.all(this.uploads.values());

        if (this.attachments.some(attachment => attachment.status !== "complete")) {

            throw new Error("Wait for attachments to finish uploading or remove failed files.");

        }

    },

    async removeAttachment(id) {

        const attachment = this.attachments.find(item => item.id === id);

        if (!attachment) {

            return;

        }

        if (attachment.status === "complete" && attachment.filename) {

            await API.delete(

                `${ENDPOINTS.ATTACHMENT.ROOT}/${encodeURIComponent(attachment.filename)}`

            );

        }

        this.attachments = this.attachments.filter(item => item.id !== id);

        this.renderAttachments();

    },

    formatAttachmentSize(size = 0) {

        if (size < 1024) {

            return `${size} B`;

        }

        if (size < 1024 * 1024) {

            return `${(size / 1024).toFixed(1)} KB`;

        }

        return `${(size / (1024 * 1024)).toFixed(1)} MB`;

    },

    renderAttachments() {

        const list = DOM.get("attachment-list");

        if (!list) {

            return;

        }

        list.replaceChildren();

        this.attachments.forEach(attachment => {

            const item = document.createElement("div");

            item.className = "compose-attachment-item";

            const name = document.createElement("span");

            name.textContent = `${attachment.originalName || attachment.filename} (${this.formatAttachmentSize(attachment.size)})`;

            const status = document.createElement("span");

            status.className = "compose-attachment-status";

            status.textContent = attachment.status === "uploading"

                ? `Uploading ${attachment.progress || 0}%`

                : attachment.status === "complete"

                    ? "Uploaded"

                    : "Upload failed";

            const remove = document.createElement("button");

            remove.type = "button";

            remove.className = "compose-attachment-remove";

            remove.setAttribute("aria-label", `Remove ${attachment.originalName || attachment.filename}`);

            remove.innerHTML = '<i class="fa-solid fa-xmark"></i>';

            remove.addEventListener("click", () => this.removeAttachment(attachment.id).catch(UI.error));

            item.append(name, status, remove);

            list.append(item);

        });

    },

    payload() {

        const to =

            DOM.get("compose-to")
                ?.value
                .trim() || "";

        const cc =

            DOM.get("compose-cc")
                ?.value
                .trim() || "";

        const bcc =

            DOM.get("compose-bcc")
                ?.value
                .trim() || "";

        const subject =

            DOM.get("compose-subject")
                ?.value
                .trim() || "";

        const body =

            DOM.get("compose-body")
                ?.value || "";

        const priority =

            DOM.get("compose-priority")
                ?.value || "normal";

        const labels =

            DOM.get("compose-labels")
                ?.value
                .split(",")

                .map(

                    item => item.trim()

                )

                .filter(Boolean)

                || [];

        return {

            recipients:

                to

                .split(",")

                .map(

                    item => item.trim()

                )

                .filter(Boolean),

            cc:

                cc

                .split(",")

                .map(

                    item => item.trim()

                )

                .filter(Boolean),

            bcc:

                bcc

                .split(",")

                .map(

                    item => item.trim()

                )

                .filter(Boolean),

            subject,

            body,

            htmlBody: body,

            priority,

            labels,

            attachments: this.attachments.map(({ id, progress, status, ...attachment }) => attachment)

        };

    },

    validate(data) {

        if (

            !data.recipients.length

        ) {

            throw new Error(

                "Recipient is required."

            );

        }

        return true;

    },

    async send() {

        const data =

            this.payload();

        if (

            this.mode === "reply" ||

            this.mode === "reply-all"

        ) {

            if (

                !this.replyTo?._id

            ) {

                throw new Error(

                    "The email to reply to is unavailable."

                );

            }

            return this.mode === "reply"

                ? this.reply(

                    this.replyTo._id,

                    data.body

                )

                : this.replyAll(

                    this.replyTo._id,

                    data.body

                );

        }

        if (

            this.mode === "forward"

        ) {

            if (

                !this.replyTo?._id

            ) {

                throw new Error(

                    "The email to forward is unavailable."

                );

            }

            return this.forward(

                this.replyTo._id

            );

        }

        this.validate(data);

        await this.waitForUploads();

        LOADING.show(

            "Sending email..."

        );

        try {

            let response;

            response =

                await API.post(

                    ENDPOINTS.EMAIL.SEND,

                    data

                );

            this.close();

            await MAILBOX.load(

                "sent"

            );

            return response;

        }

        finally {

            LOADING.hide();

        }

    },

    async saveDraft() {

        if (this.draftId) {

            return this.updateDraft();

        }

        await this.waitForUploads();

        LOADING.show(

            "Saving draft..."

        );

        try {

            const response =

                await API.post(

                    ENDPOINTS.EMAIL.DRAFT,

                    this.payload()

                );

            this.draftId =

                response.draft?._id ||

                response.data?.draft?._id ||

                null;

            return response;

        }

        finally {

            LOADING.hide();

        }

    },

    async updateDraft() {

        if (

            !this.draftId

        ) {

            return this.saveDraft();

        }

        LOADING.show(

            "Updating draft..."

        );

        try {

            await this.waitForUploads();

            return await API.put(

                `${ENDPOINTS.EMAIL.DRAFT}/${this.draftId}`,

                this.payload()

            );

        }

        finally {

            LOADING.hide();

        }

    },

    async reply(emailId, body) {

        LOADING.show(

            "Sending reply..."

        );

        try {

            const response =

                await API.post(

                    `/emails/${emailId}/reply`,

                    {

                        body

                    }

                );

            await MAILBOX.refresh();

            return response;

        }

        finally {

            LOADING.hide();

        }

    },

    async replyAll(emailId, body) {

        LOADING.show(

            "Sending reply..."

        );

        try {

            const response =

                await API.post(

                    `/emails/${emailId}/reply-all`,

                    {

                        body

                    }

                );

            await MAILBOX.refresh();

            return response;

        }

        finally {

            LOADING.hide();

        }

    },

    async forward(emailId) {

        LOADING.show(

            "Forwarding email..."

        );

        try {

            const response =

                await API.post(

                    `/emails/${emailId}/forward`,

                    this.payload()

                );

            await MAILBOX.refresh();

            return response;

        }

        finally {

            LOADING.hide();

        }

    }

};

/* ==========================================================================
   NOTIFICATION MANAGER
========================================================================== */

const NOTIFICATIONS = {

    items: [],

    unread: 0,

    async load(limit = 50) {

        try {

            const response =

                await API.get(

                    `${ENDPOINTS.NOTIFICATION.ROOT}/all?limit=${limit}`

                );

            this.items =

                response.data?.notifications ||

                response.notifications ||

                [];

            STATE.notifications =

                this.items;

            this.render();

            await this.count();

            return this.items;

        }

        catch (error) {

            LOG.error(error);

            return [];

        }

    },

    async refresh() {

        return this.load();

    },

    async count() {

        try {

            const response =

                await API.get(

                    ENDPOINTS.NOTIFICATION.COUNT

                );

            this.unread =

                response.data?.unread ??

                response.unread ??

                0;

            this.updateBadge();

            return this.unread;

        }

        catch (error) {

            LOG.error(error);

            return 0;

        }

    },

    async markRead(id) {

        await API.patch(

            `/notifications/${id}/read`

        );

        return this.refresh();

    },

    async markUnread(id) {

        await API.patch(

            `/notifications/${id}/unread`

        );

        return this.refresh();

    },

    async markAllRead() {

        await API.patch(

            ENDPOINTS.NOTIFICATION.READ_ALL

        );

        return this.refresh();

    },

    async remove(id) {

        await API.delete(

            `/notifications/${id}`

        );

        return this.refresh();

    },

    async clear() {

        await API.delete(

            `${ENDPOINTS.NOTIFICATION.ROOT}/clear`

        );

        return this.refresh();

    },

    render() {

        if (

            typeof UI !== "undefined" &&

            typeof UI.renderNotifications === "function"

        ) {

            UI.renderNotifications(

                this.items

            );

        }

    },

    updateBadge() {

        const badge =

            DOM.get(

                "notification-count"

            );

        if (!badge) {

            return;

        }

        badge.textContent =

            this.unread;

        badge.hidden =

            this.unread === 0;

    },

    open() {

        OVERLAY.open(

            "notifications"

        );

    },

    close() {

        OVERLAY.close(

            "notifications"

        );

    },

    toggle() {

        OVERLAY.toggle(

            "notifications"

        );

    }

};

/* ==========================================================================
   PROFILE MANAGER
========================================================================== */

const PROFILE = {

    async load() {

        try {

            const response =

                await API.get(

                    ENDPOINTS.PROFILE.ROOT

                );

            STATE.profile =

                response.data ||

                response.user ||

                null;

            this.render();

            return STATE.profile;

        }

        catch (error) {

            LOG.error(error);

            return null;

        }

    },

    async refresh() {

        return this.load();

    },

    async summary() {

        return API.get(

            ENDPOINTS.PROFILE.SUMMARY

        );

    },

    async update(data) {

        const response =

            await API.put(

                ENDPOINTS.PROFILE.ROOT,

                data

            );

        await this.refresh();

        return response;

    },

    async changePassword(data) {

        return API.put(

            ENDPOINTS.PROFILE.PASSWORD,

            data

        );

    },

    async updateAvatar(avatarUrl) {

        const response =

            await API.put(

                ENDPOINTS.PROFILE.AVATAR,

                {

                    avatarUrl

                }

            );

        await this.refresh();

        return response;

    },

    async updateStorage() {

        return API.put(

            ENDPOINTS.PROFILE.STORAGE

        );

    },

    render() {

        if (

            typeof UI !== "undefined" &&

            typeof UI.renderProfile === "function"

        ) {

            UI.renderProfile(

                STATE.profile

            );

        }

    }

};

/* ==========================================================================
   STATISTICS MANAGER
========================================================================== */

const STATISTICS = {

    async load() {

        try {

            STATE.statistics =

                await MAILBOX.statistics();

            this.render();

            return STATE.statistics;

        }

        catch (error) {

            LOG.error(error);

            return {};

        }

    },

    async refresh() {

        return this.load();

    },

    render() {

        if (

            typeof UI !== "undefined" &&

            typeof UI.renderStatistics === "function"

        ) {

            UI.renderStatistics(

                STATE.statistics

            );

        }

    }

};

/* ==========================================================================
   UI MANAGER
========================================================================== */

const UI = {

    renderMailbox(

        emails,

        mailbox

    ) {

        const container =

            DOM.get(

                "mail-list"

            );

        if (

            !container

        ) {

            return;

        }

        container.replaceChildren();

        if (!emails.length) {

            const emptyState = document.createElement("div");

            emptyState.className = "empty-state";

            emptyState.innerHTML =

                "<i class=\"fas fa-inbox\"></i><h3>No emails found</h3><p>This mailbox is empty.</p>";

            container.append(emptyState);

        }

        else {

            emails.forEach(

                email =>

                    container.append(

                        this.emailCard(email)

                    )

            );

        }

        this.updateMailboxTitle(

            mailbox

        );

        this.setText(

            "mailbox-count",

            `${STATE.pagination.total} Messages`

        );

        this.setText(

            "page-number",

            `${STATE.currentPage} / ${STATE.pagination.pages}`

        );

        const previous = DOM.get("previous-page");

        const next = DOM.get("next-page");

        if (previous) {

            previous.disabled = STATE.currentPage <= 1;

        }

        if (next) {

            next.disabled =

                STATE.currentPage >= STATE.pagination.pages;

        }

        this.updateSelection();

    },

    emailCard(email) {

        const template = DOM.get("email-row-template");

        const row =

            template?.content

                .firstElementChild

                ?.cloneNode(true);

        if (!row) {

            return document.createElement("article");

        }

        row.dataset.emailId = email._id || "";

        row.classList.add(email.isRead ? "read" : "unread");

        row.querySelector(".email-checkbox").checked =

            STATE.selectedEmails.has(email._id);

        row.querySelector(".email-star")?.classList.toggle(

            "active",

            Boolean(email.isStarred)

        );

        row.querySelector(".email-sender").textContent =

            email.sender?.name ||

            email.sender?.email ||

            "Unknown sender";

        row.querySelector(".email-time").textContent =

            this.formatDate(email.createdAt);

        row.querySelector(".email-subject").textContent =

            email.subject || "(No Subject)";

        row.querySelector(".email-snippet").textContent =

            (email.body || "")

                .replace(/<[^>]*>/g, "")

                .slice(0, 100);

        row.querySelector(".email-labels").textContent =

            Array.isArray(email.labels)

                ? email.labels.join(", ")

                : "";

        row.querySelector(".email-attachments").hidden =

            !email.attachments?.length;

        return row;

    },

    renderProfile(profile) {

        if (!profile) {

            return;

        }

        const name =

            DOM.get(

                "profile-name"

            );

        const email =

            DOM.get(

                "profile-email"

            );

        const avatar =

            DOM.get(

                "profile-avatar"

            );

        if (name) {

            name.textContent =

                profile.displayName ||

                profile.username ||

                "";

        }

        if (email) {

            email.textContent =

                profile.mailbox ||

                profile.email ||

                "";

        }

        if (

            avatar &&

            profile.avatar

        ) {

            avatar.src =

                profile.avatar;

        }

        ["header-name", "dropdown-name"].forEach(

            id =>

                this.setText(

                    id,

                    profile.displayName || profile.username || ""

                )

        );

        ["header-avatar", "dropdown-avatar"].forEach(

            id => {

                const image = DOM.get(id);

                if (image && profile.avatar) {

                    image.src = profile.avatar;

                }

            }

        );

        this.setText(

            "dropdown-email",

            profile.mailbox || profile.email || ""

        );

    },

    renderStatistics(stats) {

        this.setText(

            "count-inbox",

            stats.inbox

        );

        this.setText(

            "count-sent",

            stats.sent

        );

        this.setText(

            "count-drafts",

            stats.drafts

        );

        this.setText(

            "count-archive",

            stats.archive

        );

        this.setText(

            "count-spam",

            stats.spam

        );

        this.setText(

            "count-trash",

            stats.trash

        );

        this.setText(

            "count-starred",

            stats.starred

        );

        this.setText(

            "count-important",

            stats.important

        );

    },

    updateSelection() {

        this.setText(

            "selected-count",

            `${STATE.selectedEmails.size} Selected`

        );

        const selectAll = DOM.get("select-all-mails");

        if (selectAll) {

            selectAll.checked =

                STATE.emails.length > 0 &&

                STATE.selectedEmails.size === STATE.emails.length;

        }

    },

    renderNotifications(

        notifications

    ) {

        const panel =

            DOM.get(

                "notifications-list"

            );

        if (

            !panel

        ) {

            return;

        }

        panel.innerHTML =

            notifications.map(

                notification => `

                    <div class="notification-item">

                        <strong>

                            ${notification.title || ""}

                        </strong>

                        <p>

                            ${notification.message || ""}

                        </p>

                    </div>

                `

            ).join("");

    },

    updateMailboxTitle(

        mailbox

    ) {

        this.setText(

            "mailbox-title",

            mailbox

                .charAt(0)

                .toUpperCase() +

            mailbox.slice(1)

        );

    },

    setText(

        id,

        value

    ) {

        const element =

            DOM.get(id);

        if (

            element

        ) {

            element.textContent =

                value ?? "";

        }

    },

    formatDate(date) {

        if (!date) {

            return "";

        }

        return new Date(

            date

        ).toLocaleString();

    },

    success(message) {

        console.log(

            "[SUCCESS]",

            message

        );

    },

    error(message) {

        console.error(

            "[ERROR]",

            message

        );

    }

};

/* ==========================================================================
   THEME MANAGER
========================================================================== */

const THEME = {

    current:

        STORAGE_MANAGER.getRaw(

            STORAGE.THEME,

            "light"

        ),

    initialize() {

        document.documentElement
            .dataset.theme =

            this.current;

    },

    set(theme) {

        this.current =

            theme;

        document.documentElement
            .dataset.theme =

            theme;

        STORAGE_MANAGER.setRaw(

            STORAGE.THEME,

            theme

        );

    },

    toggle() {

        this.set(

            this.current === "dark"

                ? "light"

                : "dark"

        );

    }

};

/* ===========================================================================
   EMAIL VIEWER
========================================================================== */

const EMAIL_VIEWER = {

    show() {

        $(".workspace")?.classList.add("email-view-open");

    },

    close() {

        $(".workspace")?.classList.remove("email-view-open");

    },

    async download(attachment) {

        if (!attachment?.filename) {

            throw new Error("Attachment file is unavailable.");

        }

        const response = await API.download(

            `${ENDPOINTS.ATTACHMENT.ROOT}/${encodeURIComponent(attachment.filename)}`

        );

        if (!response.ok) {

            throw new Error("Attachment download failed.");

        }

        const url = URL.createObjectURL(await response.blob());

        const link = document.createElement("a");

        link.href = url;

        link.download = attachment.originalName || attachment.filename;

        link.click();

        window.setTimeout(() => URL.revokeObjectURL(url), 0);

    },

    render(email) {

        const container = DOM.get("mail-view");

        if (!container) {

            return;

        }

        container.replaceChildren();

        if (!email) {

            this.close();

            return;

        }

        const template = DOM.get("email-view-template");

        const view =

            template?.content

                .firstElementChild

                ?.cloneNode(true);

        if (!view) {

            return;

        }

        view.dataset.emailId = email._id || "";

        view.querySelector(".opened-email-subject").textContent =

            email.subject || "(No Subject)";

        view.querySelector(".opened-email-from").textContent =

            email.sender?.name ||

            email.sender?.email ||

            "Unknown sender";

        view.querySelector(".opened-email-to").textContent =

            (email.to || email.recipients || [])

                .map(recipient =>

                    recipient.name || recipient.email || recipient

                )

                .join(", ");

        view.querySelector(".opened-email-date").textContent =

            UI.formatDate(email.createdAt);

        view.querySelector(".opened-email-body").textContent =

            email.body || email.htmlBody || "";

        const attachments =

            view.querySelector(".opened-email-attachments");

        (email.attachments || []).forEach(

            attachment => {

                const item = document.createElement("a");

                const path =

                    String(attachment.path || "")

                        .replace(/\\/g, "/")

                        .replace(/^\/+/, "");

                if (path) {

                    item.href =

                        `${new URL(CONFIG.API_BASE).origin}/${path}`;

                    item.target = "_blank";

                    item.rel = "noopener";

                    item.download = attachment.originalName || attachment.filename || "";

                    item.addEventListener(

                        "click",

                        event => {

                            event.preventDefault();

                            this.download(attachment).catch(error => UI.error(error.message));

                        }

                    );

                }

                item.textContent =

                    attachment.originalName ||

                    attachment.filename ||

                    "Attachment";

                attachments?.append(item);

            }

        );

        container.append(view);

        this.show();

    }

};

/* ===========================================================================
   EVENT MANAGER
========================================================================== */

const EVENTS = {

    initialized: false,

    initialize() {

        if (this.initialized) {

            return;

        }

        this.bindMailbox();

        this.bindNavigation();

        this.bindCompose();

        this.bindSearch();

        this.bindNotifications();

        this.bindProfile();

        this.bindTheme();

        this.bindGlobal();

        this.bindKeyboard();

        this.initialized = true;

    },

    on(

        element,

        event,

        handler,

        options = false

    ) {

        if (!element) {

            return;

        }

        element.addEventListener(

            event,

            handler,

            options

        );

    },

    bindMailbox() {

        const mailboxes = {

            "nav-inbox": "inbox",

            "nav-starred": "starred",

            "nav-important": "important",

            "nav-sent": "sent",

            "nav-drafts": "drafts",

            "nav-archive": "archive",

            "nav-spam": "spam",

            "nav-trash": "trash"

        };

        Object.entries(mailboxes).forEach(

            ([id, mailbox]) => {

                const button = DOM.get(id);

                this.on(

                    button,

                    "click",

                    async event => {

                        event.preventDefault();

                        try {

                            await MAILBOX.load(mailbox);

                            $$(".nav-item.active").forEach(

                                item =>

                                    item.classList.remove("active")

                            );

                            button.classList.add("active");

                            this.closeSidebar();

                        }

                        catch (error) {

                            LOG.error(error);

                        }

                    }

                );

            }

        );

        this.on(

            DOM.get("mail-list"),

            "click",

            async event => {

                const row = event.target.closest(".email-row");

                if (!row) {

                    return;

                }

                const emailId = row.dataset.emailId;

                if (!emailId) {

                    return;

                }

                if (event.target.closest(".email-checkbox")) {

                    MAILBOX.toggleSelection(emailId);

                    row.classList.toggle(

                        "selected",

                        STATE.selectedEmails.has(emailId)

                    );

                    UI.updateSelection();

                    return;

                }

                if (event.target.closest(".email-star")) {

                    const email = STATE.emails.find(

                        item => item._id === emailId

                    );

                    try {

                        await (

                            email?.isStarred

                                ? EMAIL_ACTIONS.unstar(emailId)

                                : EMAIL_ACTIONS.star(emailId)

                        );

                    }

                    catch (error) {

                        LOG.error(error);

                    }

                    return;

                }

                try {

                    const email = await MAILBOX.open(emailId);

                    if (STATE.currentMailbox === "drafts" && email) {

                        COMPOSE.openDraft(email);

                    }

                }

                catch (error) {

                    LOG.error(error);

                }

            }

        );

        this.on(

            DOM.get("select-all-mails"),

            "change",

            event => {

                if (event.target.checked) {

                    MAILBOX.selectAll();

                }

                else {

                    MAILBOX.clearSelection();

                }

                $$(".email-row").forEach(

                    row => {

                        const selected =

                            STATE.selectedEmails.has(

                                row.dataset.emailId

                            );

                        row.classList.toggle("selected", selected);

                        row.querySelector(".email-checkbox").checked = selected;

                    }

                );

                UI.updateSelection();

            }

        );

        ["refresh-mails", "toolbar-refresh"].forEach(

            id =>

                this.on(

                    DOM.get(id),

                    "click",

                    () =>

                        MAILBOX.refresh().catch(LOG.error)

                )

        );

        this.on(

            DOM.get("previous-page"),

            "click",

            () => {

                if (STATE.currentPage > 1) {

                    MAILBOX.load(

                        STATE.currentMailbox,

                        STATE.currentPage - 1

                    ).catch(LOG.error);

                }

            }

        );

        this.on(

            DOM.get("next-page"),

            "click",

            () => {

                if (

                    STATE.currentPage < STATE.pagination.pages

                ) {

                    MAILBOX.load(

                        STATE.currentMailbox,

                        STATE.currentPage + 1

                    ).catch(LOG.error);

                }

            }

        );

        {

            const actions = {

                "toolbar-archive": EMAIL_ACTIONS.archive,

                "toolbar-spam": EMAIL_ACTIONS.markSpam,

                "toolbar-trash": EMAIL_ACTIONS.moveToTrash,

                "toolbar-restore": EMAIL_ACTIONS.restore,

                "toolbar-read": EMAIL_ACTIONS.markRead,

                "toolbar-unread": EMAIL_ACTIONS.markUnread,

                "toolbar-star": EMAIL_ACTIONS.star,

                "toolbar-important": EMAIL_ACTIONS.markImportant

            };

            Object.entries(actions).forEach(

                ([id, action]) =>

                    this.on(

                        DOM.get(id),

                        "click",

                        () =>

                            this.runSelected(action)

                    )

            );

        }

    },

    async runSelected(action) {

        const selected = Array.from(STATE.selectedEmails);

        if (!selected.length) {

            return;

        }

        try {

            for (const emailId of selected) {

                await action(emailId);

            }

        }

        catch (error) {

            LOG.error(error);

        }

    },

    bindNavigation() {

        const sidebar = DOM.get("sidebar");

        const dashboard = sidebar?.closest(".dashboard");

        const mobileMenu = DOM.get("mobile-menu");

        const sidebarToggle = DOM.get("sidebar-toggle");

        const toggle = () => {

            if (!sidebar) {

                return;

            }

            const expanded =

                window.innerWidth <= 1024

                    ? sidebar.classList.toggle("active")

                    : !dashboard?.classList.toggle(

                        "sidebar-collapsed"

                    );

            [mobileMenu, sidebarToggle].forEach(

                button =>

                    button?.setAttribute(

                        "aria-expanded",

                        String(expanded)

                    )

            );

        };

        this.on(mobileMenu, "click", toggle);

        this.on(sidebarToggle, "click", toggle);

        this.on(

            window,

            "resize",

            () => {

                if (window.innerWidth > 1024) {

                    this.closeSidebar();

                }

                else {

                    dashboard?.classList.remove(

                        "sidebar-collapsed"

                    );

                }

            }

        );

    },

    closeSidebar() {

        const sidebar = DOM.get("sidebar");

        sidebar?.classList.remove("active");

        const expanded =

            window.innerWidth > 1024 &&

            !sidebar?.closest(".dashboard")?.classList.contains(

                "sidebar-collapsed"

            );

        [

            DOM.get("mobile-menu"),

            DOM.get("sidebar-toggle")

        ].forEach(

            button =>

                button?.setAttribute(

                    "aria-expanded",

                    String(expanded)

                )

        );

    },

    bindCompose() {

        this.on(

            DOM.get("compose-button"),

            "click",

            () =>

                COMPOSE.open()

        );

        this.on(

            DOM.get("compose-close"),

            "click",

            () =>

                COMPOSE.close()

        );

        this.on(

            DOM.get("compose-form"),

            "submit",

            event => {

                ATTACHMENT_TRACE.record("compose-form-submit", {

                    defaultPrevented: event.defaultPrevented,

                    isTrusted: event.isTrusted

                }, true);

                event.preventDefault();

                COMPOSE.send();

            }

        );

        this.on(

            DOM.get("save-draft"),

            "click",

            () =>

                COMPOSE.saveDraft()

        );

        this.on(

            DOM.get("attachment-button"),

            "click",

            event => {

                event.preventDefault();

                event.stopPropagation();

                ATTACHMENT_TRACE.start();

                DOM.get("compose-attachment")?.click();

            }

        );

        this.on(

            DOM.get("compose-attachment"),

            "change",

            event => {

                event.stopPropagation();

                COMPOSE.setAttachments(event.target.files);

            }

        );

        this.on(

            DOM.get("compose-minimize"),

            "click",

            () =>

                COMPOSE.minimize()

        );

        this.on(

            DOM.get("compose-maximize"),

            "click",

            () =>

                COMPOSE.toggleMaximize()

        );

        this.on(

            DOM.get("compose-attachment"),

            "cancel",

            () => {

                ATTACHMENT_TRACE.record("file-picker-cancelled");

                ATTACHMENT_TRACE.stop(1000);

            }

        );

        this.on(

            DOM.get("discard-email"),

            "click",

            () =>

                COMPOSE.close()

        );

        this.on(

            document,

            "click",

            event => {

                const action =

                    event.target.closest(

                        ".reply-button, .reply-all-button, .forward-button, #context-reply, #context-reply-all, #context-forward"

                    );

                if (

                    !action ||

                    !STATE.currentEmail

                ) {

                    return;

                }

                if (

                    action.matches(

                        ".reply-button, #context-reply"

                    )

                ) {

                    COMPOSE.open(

                        "reply",

                        STATE.currentEmail

                    );

                    return;

                }

                COMPOSE.open(

                    action.matches(

                        ".reply-all-button, #context-reply-all"

                    )

                        ? "reply-all"

                        : "forward",

                    STATE.currentEmail

                );

            }

        );

    },

    bindSearch() {

        const search =

            DOM.get(

                "search-input"

            );

        if (!search) {

            return;

        }

        this.on(

            search,

            "input",

            event => {

                const query =

                    event.target.value

                        .trim();

                if (!query) {

                    return MAILBOX.refresh();

                }

                MAILBOX.search(

                    query

                );

            }

        );

        this.on(

            DOM.get("search-clear"),

            "click",

            () => {

                search.value = "";

                MAILBOX.refresh().catch(LOG.error);

                search.focus();

            }

        );

    },

    bindNotifications() {

        this.on(

            DOM.get(

                "notification-button"

            ),

            "click",

            () =>

                NOTIFICATIONS.toggle()

        );

        this.on(

            DOM.get(

                "clear-notifications"

            ),

            "click",

            () =>

                NOTIFICATIONS.clear()

        );

    },

    bindProfile() {

        this.on(

            DOM.get(

                "profile-button"

            ),

            "click",

            () =>

                OVERLAY.toggle(

                    "profile"

                )

        );

        this.on(

            DOM.get(

                "logout-button"

            ),

            "click",

            () =>

                AUTH.logout()

        );

        [

            "profile-button-view",

            "settings-button",

            "settings-dropdown-button"

        ].forEach(

            id => {

                const button = DOM.get(id);

                if (button) {

                    button.disabled = true;

                    button.setAttribute("aria-disabled", "true");

                    button.title = "Not available in this version.";

                }

            }

        );

    },

    bindTheme() {

        this.on(

            DOM.get(

                "theme-toggle"

            ),

            "click",

            () =>

                THEME.toggle()

        );

        this.on(

            DOM.get("header-theme-toggle"),

            "click",

            () =>

                THEME.toggle()

        );

        this.on(

            DOM.get("mail-view"),

            "click",

            event => {

                if (event.target.closest(".email-view-back")) {

                    EMAIL_VIEWER.close();

                }

            }

        );

        this.on(

            DOM.get("theme-dropdown-button"),

            "click",

            () =>

                THEME.toggle()

        );

    },

    bindKeyboard() {

        document.addEventListener(

            "keydown",

            event => {

                if (

                    event.key === "Escape"

                ) {

                    OVERLAY.closeAll();

                }

                if (

                    event.ctrlKey &&

                    event.key === "n"

                ) {

                    event.preventDefault();

                    COMPOSE.open();

                }

                if (

                    event.ctrlKey &&

                    event.key === "r"

                ) {

                    event.preventDefault();

                    MAILBOX.refresh();

                }

                if (

                    event.ctrlKey &&

                    event.key === "f"

                ) {

                    event.preventDefault();

                    DOM.get(

                        "search-input"

                    )?.focus();

                }

            }

        );

    },

    bindGlobal() {

        window.addEventListener(

            "online",

            () => {

                if (!OVERLAY.active) {

                    DASHBOARD.refresh();

                }

            }

        );

        document.addEventListener(

            "click",

            event => {

                if (

                    !event.target.closest(

                        "#profile-button, #profile-dropdown"

                    )

                ) {

                    OVERLAY.close(

                        "profile"

                    );

                }

            }

        );

        document.addEventListener(

            "visibilitychange",

            () => {

                if (

                    !document.hidden &&

                    AUTH.isAuthenticated() &&

                    !OVERLAY.active

                ) {

                    DASHBOARD.refresh();

                }

            }

        );

    }

};

/* ==========================================================================
   ELECTRON MANAGER
========================================================================== */

const ELECTRON = {

    enabled:

        Boolean(

            window.electron ||

            window.electronAPI

        ),

    api() {

        return (

            window.electronAPI ||

            window.electron ||

            null

        );

    },

    initialize() {

        if (

            !this.enabled

        ) {

            LOG.info(

                "Browser Mode"

            );

            return;

        }

        LOG.info(

            "Electron Mode"

        );

        this.bind();

    },

    bind() {

        const api =

            this.api();

        if (

            !api

        ) {

            return;

        }

        if (

            typeof api.onOnline ===

            "function"

        ) {

            api.onOnline(

                () =>

                    DASHBOARD.refresh()

            );

        }

        if (

            typeof api.onNotification ===

            "function"

        ) {

            api.onNotification(

                notification => {

                    NOTIFICATIONS.items.unshift(

                        notification

                    );

                    NOTIFICATIONS.render();

                    NOTIFICATIONS.count();

                }

            );

        }

        if (

            typeof api.onMailboxSync ===

            "function"

        ) {

            api.onMailboxSync(

                () =>

                    MAILBOX.refresh()

            );

        }

        if (

            typeof api.onLogout ===

            "function"

        ) {

            api.onLogout(

                () =>

                    AUTH.logout()

            );

        }

    },

    async notify(

        title,

        body

    ) {

        const api =

            this.api();

        if (

            api &&

            typeof api.notify ===

            "function"

        ) {

            return api.notify({

                title,

                body

            });

        }

        if (

            "Notification" in window

        ) {

            if (

                Notification.permission ===

                "granted"

            ) {

                new Notification(

                    title,

                    {

                        body

                    }

                );

            }

        }

    },

    async openExternal(

        url

    ) {

        const api =

            this.api();

        if (

            api &&

            typeof api.openExternal ===

            "function"

        ) {

            return api.openExternal(

                url

            );

        }

        window.open(

            url,

            "_blank",

            "noopener"

        );

    },

    async downloadAttachment(

        attachmentId

    ) {

        const api =

            this.api();

        if (

            api &&

            typeof api.downloadAttachment ===

            "function"

        ) {

            return api.downloadAttachment(

                attachmentId

            );

        }

        return API.download(

            `${ENDPOINTS.ATTACHMENT.ROOT}/${attachmentId}`

        );

    },

};

/* ==========================================================================
   APPLICATION SHUTDOWN
========================================================================== */



window.addEventListener(

    "beforeunload",

    function() {

        APP.shutdown();

    }

);

/* ==========================================================================
   APPLICATION BOOTSTRAP
========================================================================== */

const APP = {

    version: CONFIG.VERSION,

    started: false,

    initialize: async function() {

        if (

            this.started

        ) {

            return;

        }

        this.started = true;

        console.log(

            `%cDaMail ${this.version}`,

            "color:#2563eb;font-weight:bold"

        );

        LOADING.show(

            "Starting DaMail..."

        );

        try {

            //--------------------------------------------------
            // Core
            //--------------------------------------------------

            THEME.initialize();

            NETWORK.initialize();

            ELECTRON.initialize();

            AUTH.initialize();

            //--------------------------------------------------
            // Authentication
            //--------------------------------------------------

            if (

                !AUTH.isAuthenticated()

            ) {

                window.location.replace(

                    CONFIG.LOGIN_PAGE

                );

                return;

            }

            const valid =

                await AUTH.validate();

            if (

                !valid

            ) {

                return;

            }

            //--------------------------------------------------
            // User
            //--------------------------------------------------

            await AUTH.loadCurrentUser();

            //--------------------------------------------------
            // Dashboard
            //--------------------------------------------------

            await Promise.all([

                MAILBOX.load(),

                PROFILE.load(),

                NOTIFICATIONS.load(),

                STATISTICS.load()

            ]);

            //--------------------------------------------------
            // Events
            //--------------------------------------------------

            EVENTS.initialize();

            //--------------------------------------------------
            // Refresh
            //--------------------------------------------------

            DASHBOARD.startAutoRefresh();

            //--------------------------------------------------
            // Finished
            //--------------------------------------------------

            STATE.initialized = true;

            LOG.info(

                "Dashboard Ready."

            );

        }

        catch (error) {

            LOG.error(error);

            UI.error(

                error.message ||

                "Failed to initialize DaMail."

            );

        }

        finally {

            LOADING.hide();

        }

    },

    shutdown() {

        DASHBOARD.stopAutoRefresh();

        REQUEST_CONTROLLER.abortAll();

        OVERLAY.closeAll();

        LOADING.reset();

    }

};

/* ==========================================================================
   START APPLICATION
========================================================================== */

document.addEventListener(

    "DOMContentLoaded",

    () =>

        APP.initialize()

);

/* ==========================================================================
   GLOBAL ERROR HANDLERS
========================================================================== */

window.addEventListener(

    "unhandledrejection",

    event => {

        LOG.error(

            "Unhandled Promise:",

            event.reason

        );

    }

);

window.addEventListener(

    "error",

    event => {

        LOG.error(

            "Unhandled Error:",

            event.error ||

            event.message

        );

    }

);

/* ==========================================================================
   GLOBAL ACCESS
========================================================================== */

Object.assign(

    window,

    {

        CONFIG,

        STATE,

        STORAGE,

        STORAGE_MANAGER,

        API,

        AUTH,

        DASHBOARD,

        MAILBOX,

        EMAIL_ACTIONS,

        COMPOSE,

        NOTIFICATIONS,

        PROFILE,

        STATISTICS,

        UI,

        THEME,

        EVENTS,

        ELECTRON,

        APP

    }

);

LOG.info(

    `DaMail Dashboard ${CONFIG.VERSION} Loaded`

);
