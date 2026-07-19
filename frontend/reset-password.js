// ======================================================
// DaMail Password Reset
// Version: 1.0
// Author: cAlchemy NexTech
// Product: DaMail
// Rooted in Africa, Building for the World
// ======================================================

"use strict";

// ======================================================
// PASSWORD RESET STATE
// ======================================================

const resetState = {

    recoveryToken: "",

    resetting: false,

    verified: false

};

// ======================================================
// DOM CACHE
// ======================================================

const ResetDOM = {

    form:

        document.getElementById(

            "reset-password-form"

        ),

    password:

        document.getElementById(

            "new-password"

        ),

    confirmPassword:

        document.getElementById(

            "confirm-password"

        ),

    resetButton:

        document.getElementById(

            "reset-password-button"

        ),

    strengthFill:

        document.getElementById(

            "password-strength-fill"

        ),

    strengthText:

        document.getElementById(

            "password-strength-text"

        ),

    successSection:

        document.getElementById(

            "reset-success"

        ),

    loginButton:

        document.getElementById(

            "go-to-login-button"

        )

};

// ======================================================
// PASSWORD RESET MODULE
// ======================================================

const PasswordReset = {};
// ======================================================
// PASSWORD RESET MODULE
// ======================================================

Object.assign(

    PasswordReset,

    {

        // =============================================
        // INITIALIZE
        // =============================================

        init() {

            if (

                !ResetDOM.form

            ) {

                return;

            }

            if (

                !this.loadRecoverySession()

            ) {

                return;

            }

            this.attachEvents();

        },

        // =============================================
        // LOAD RECOVERY SESSION
        // =============================================

        loadRecoverySession() {

            const session =

                sessionStorage.getItem(

                    "damail_recovery"

                );

            if (

                !session

            ) {

                Toast.error(

                    "Recovery session not found."

                );

                window.location.replace(

                    "forgot-password.html"

                );

                return false;

            }

            const recovery =

                Utils.parseJSON(

                    session

                );

            if (

                !recovery ||

                !recovery.recoveryToken

            ) {

                sessionStorage.removeItem(

                    "damail_recovery"

                );

                Toast.error(

                    "Recovery session is invalid."

                );

                window.location.replace(

                    "forgot-password.html"

                );

                return false;

            }

            resetState.recoveryToken =

                recovery.recoveryToken;

            resetState.verified = true;

            return true;

        },

        // =============================================
        // ATTACH EVENTS
        // =============================================

        attachEvents() {

            ResetDOM.form.addEventListener(

                "submit",

                event =>

                    this.submit(

                        event

                    )

            );

            ResetDOM.password

                ?.addEventListener(

                    "input",

                    () =>

                        this.validatePassword()

                );

            ResetDOM.confirmPassword

                ?.addEventListener(

                    "input",

                    () =>

                        this.validateConfirmPassword()

                );

            [

                ["toggle-new-password", ResetDOM.password],

                ["toggle-confirm-password", ResetDOM.confirmPassword]

            ].forEach(

                ([buttonId, input]) => {

                    document.getElementById(buttonId)

                        ?.addEventListener(

                            "click",

                            () => this.toggleVisibility(input, buttonId)

                        );

                }

            );

            ResetDOM.loginButton

                ?.addEventListener(

                    "click",

                    () =>

                        window.location.replace(

                            "index.html"

                        )

                );

        },

        toggleVisibility(input, buttonId) {

            if (

                !input

            ) {

                return;

            }

            const visible =

                input.type === "text";

            input.type =

                visible

                    ? "password"

                    : "text";

            const icon =

                document.querySelector(`#${buttonId} i`);

            if (

                icon

            ) {

                icon.className =

                    visible

                        ? "fa-solid fa-eye"

                        : "fa-solid fa-eye-slash";

            }

        },

        // =============================================
        // VALIDATE PASSWORD
        // =============================================

        validatePassword() {

            const password =

                ResetDOM.password.value;

            const rules = {

                length:

                    password.length >= 8,

                uppercase:

                    /[A-Z]/.test(

                        password

                    ),

                lowercase:

                    /[a-z]/.test(

                        password

                    ),

                number:

                    /\d/.test(

                        password

                    ),

                special:

                    /[^A-Za-z0-9]/.test(

                        password

                    )

            };

            [

                ["rule-length", rules.length],

                ["rule-uppercase", rules.uppercase],

                ["rule-lowercase", rules.lowercase],

                ["rule-number", rules.number],

                ["rule-special", rules.special]

            ].forEach(

                ([id, passed]) => {

                    document

                        .getElementById(

                            id

                        )

                        ?.classList.toggle(

                            "passed",

                            passed

                        );

                }

            );

            const score =

                Object.values(

                    rules

                ).filter(

                    Boolean

                ).length;

            const labels = [

                "Very Weak",

                "Weak",

                "Fair",

                "Good",

                "Strong",

                "Excellent"

            ];

            if (

                ResetDOM.strengthFill

            ) {

                ResetDOM.strengthFill.style.width =

                    `${score * 20}%`;

            }

            if (

                ResetDOM.strengthText

            ) {

                ResetDOM.strengthText.textContent =

                    labels[score];

            }

            return score === 5;

        },

        // =============================================
        // VALIDATE CONFIRM PASSWORD
        // =============================================

        validateConfirmPassword() {

            return (

                ResetDOM.password.value ===

                ResetDOM.confirmPassword.value

            );

        }

    }

);
// ======================================================
// PASSWORD RESET MODULE
// ======================================================

Object.assign(

    PasswordReset,

    {

        // =============================================
        // BUILD REQUEST PAYLOAD
        // =============================================

        buildPayload() {

            return {

                recoveryToken:

                    resetState.recoveryToken,

                password:

                    ResetDOM.password.value,

                confirmPassword:

                    ResetDOM.confirmPassword.value

            };

        },

        // =============================================
        // SUBMIT PASSWORD RESET
        // =============================================

        async submit(

            event

        ) {

            event.preventDefault();

            if (

                resetState.resetting

            ) {

                return;

            }

            if (

                !resetState.verified

            ) {

                Toast.error(

                    "Recovery session is invalid."

                );

                window.location.replace(

                    "forgot-password.html"

                );

                return;

            }

            if (

                !this.validatePassword()

            ) {

                Toast.error(

                    "Your password does not meet the security requirements."

                );

                return;

            }

            if (

                !this.validateConfirmPassword()

            ) {

                Toast.error(

                    "Passwords do not match."

                );

                return;

            }

            resetState.resetting = true;

            ResetDOM.resetButton.disabled = true;

            Loading.show(

                "Updating your password..."

            );

            try {

                const response =

                    await API.post(

                        "/auth/reset-password",

                        this.buildPayload()

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    !response.success

                ) {

                    Toast.error(

                        response.message ||

                        "Unable to reset your password."

                    );

                    return;

                }

                sessionStorage.removeItem(

                    "damail_recovery"

                );

                ResetDOM.form.classList.add(

                    "hidden"

                );

                if (

                    ResetDOM.successSection

                ) {

                    ResetDOM.successSection.hidden = false;

                }

                Toast.success(

                    response.message ||

                    "Your password has been reset successfully."

                );

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

                Loading.hide();

                Toast.error(

                    "Unable to connect to the server."

                );

            }

            finally {

                resetState.resetting = false;

                ResetDOM.resetButton.disabled = false;

            }

        }

    }

);
// ======================================================
// PASSWORD RESET MODULE
// ======================================================

Object.assign(

    PasswordReset,

    {

        // =============================================
        // RESET FORM
        // =============================================

        resetForm() {

            ResetDOM.form.reset();

            resetState.resetting = false;

            if (

                ResetDOM.strengthFill

            ) {

                ResetDOM.strengthFill.style.width =

                    "0%";

            }

            if (

                ResetDOM.strengthText

            ) {

                ResetDOM.strengthText.textContent =

                    "Very Weak";

            }

            [

                "rule-length",

                "rule-uppercase",

                "rule-lowercase",

                "rule-number",

                "rule-special"

            ].forEach(

                id => {

                    document

                        .getElementById(

                            id

                        )

                        ?.classList.remove(

                            "passed"

                        );

                }

            );

        },

        // =============================================
        // CLEAR RECOVERY SESSION
        // =============================================

        clearRecoverySession() {

            sessionStorage.removeItem(

                "damail_recovery"

            );

            resetState.recoveryToken = "";

            resetState.verified = false;

        },

        // =============================================
        // GO TO LOGIN
        // =============================================

        goToLogin() {

            this.clearRecoverySession();

            window.location.replace(

                "index.html"

            );

        },

        // =============================================
        // SHOW SUCCESS
        // =============================================

        showSuccess() {

            ResetDOM.form

                ?.classList.add(

                    "hidden"

                );

            if (

                ResetDOM.successSection

            ) {

                ResetDOM.successSection.hidden = false;

            }

        },

        // =============================================
        // INITIALIZE SUCCESS ACTIONS
        // =============================================

        initializeSuccessActions() {

            ResetDOM.loginButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.goToLogin()

                );

        },

        // =============================================
        // INITIALIZE
        // =============================================

        initialize() {

            this.init();

            this.initializeSuccessActions();

        }

    }

);

// ======================================================
// START PASSWORD RESET
// ======================================================

document.addEventListener(

    "DOMContentLoaded",

    () => {

        PasswordReset.initialize();

    }

);
