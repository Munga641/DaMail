// ======================================================
// DaMail Registration
// Version: 1.0
// Author: cAlchemy NexTech
// Product: DaMail
// Rooted in Africa, Building for the World
// ======================================================

"use strict";

// ======================================================
// REGISTRATION STATE
// ======================================================

const registerState = {

    submitting: false,

    usernameAvailable: false,

    emailAvailable: false,

    passwordStrong: false,

    securityVerified: false

};

// ======================================================
// DOM CACHE
// ======================================================

const RegisterDOM = {

    form:

        document.getElementById(

            "register-form"

        ),

    username:

        document.getElementById(

            "username"

        ),

    email:

        document.getElementById(

            "email"

        ),

    password:

        document.getElementById(

            "password"

        ),

    confirmPassword:

        document.getElementById(

            "confirm-password"

        ),

    firstName:

        document.getElementById(

            "first-name"

        ),

    lastName:

        document.getElementById(

            "last-name"

        ),

    displayName:

        document.getElementById(

            "display-name"

        ),

    recoveryEmail:

        document.getElementById(

            "recovery-email"

        ),

    securityQuestion:

        document.getElementById(

            "security-question"

        ),

    securityAnswer:

        document.getElementById(

            "security-answer"

        ),

    terms:

        document.getElementById(

            "accept-terms"

        ),

    newsletter:

        document.getElementById(

            "newsletter"

        ),

    submitButton:

        document.getElementById(

            "register-button"

        ),

    strengthText:

        document.getElementById(

            "password-strength-text"

        ),

    strengthFill:

        document.getElementById(

            "password-strength-fill"

        ),

    capsLockWarning:

        document.getElementById(

            "caps-lock-warning"

        )

};

// ======================================================
// REGISTRATION MODULE
// ======================================================

const Register = {};

// ======================================================
// REGISTRATION MODULE
// ======================================================

Object.assign(

    Register,

    {

        // =============================================
        // INITIALIZE
        // =============================================

        init() {

            if (

                !RegisterDOM.form

            ) {

                return;

            }

            this.attachEvents();

        },

        // =============================================
        // EVENT LISTENERS
        // =============================================

        attachEvents() {

            RegisterDOM.form.addEventListener(

                "submit",

                event =>

                    this.submit(

                        event

                    )

            );

            RegisterDOM.username

                ?.addEventListener(

                    "blur",

                    () =>

                        this.validateUsername()

                );

            RegisterDOM.email

                ?.addEventListener(

                    "blur",

                    () =>

                        this.validateEmail()

                );

            RegisterDOM.password

                ?.addEventListener(

                    "input",

                    () =>

                        this.validatePassword()

                );

            RegisterDOM.confirmPassword

                ?.addEventListener(

                    "input",

                    () =>

                        this.validateConfirmPassword()

                );

        },

        // =============================================
        // USERNAME VALIDATION
        // =============================================

        validateUsername() {

            const username =

                RegisterDOM.username.value

                    .trim();

            if (

                !Utils.isUsername(

                    username

                )

            ) {

                registerState.usernameAvailable =

                    false;

                return false;

            }

            registerState.usernameAvailable =

                true;

            return true;

        },

        // =============================================
        // EMAIL VALIDATION
        // =============================================

        validateEmail() {

            const email =

                RegisterDOM.email.value

                    .trim();

            if (

                !Utils.isEmail(

                    email

                )

            ) {

                registerState.emailAvailable =

                    false;

                return false;

            }

            registerState.emailAvailable =

                true;

            return true;

        },

        // =============================================
        // PASSWORD VALIDATION
        // =============================================

        validatePassword() {

            const password =

                RegisterDOM.password.value;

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

            document

                .getElementById(

                    "rule-length"

                )

                ?.classList.toggle(

                    "passed",

                    rules.length

                );

            document

                .getElementById(

                    "rule-uppercase"

                )

                ?.classList.toggle(

                    "passed",

                    rules.uppercase

                );

            document

                .getElementById(

                    "rule-lowercase"

                )

                ?.classList.toggle(

                    "passed",

                    rules.lowercase

                );

            document

                .getElementById(

                    "rule-number"

                )

                ?.classList.toggle(

                    "passed",

                    rules.number

                );

            document

                .getElementById(

                    "rule-special"

                )

                ?.classList.toggle(

                    "passed",

                    rules.special

                );

            const passed =

                Object.values(

                    rules

                ).filter(

                    Boolean

                ).length;

            const percentage =

                passed * 20;

            RegisterDOM.strengthFill.style.width =

                `${percentage}%`;

            const levels = [

                "Very Weak",

                "Weak",

                "Fair",

                "Good",

                "Strong",

                "Excellent"

            ];

            RegisterDOM.strengthText.textContent =

                levels[passed];

            registerState.passwordStrong =

                passed === 5;

            return registerState.passwordStrong;

        },

        // =============================================
        // CONFIRM PASSWORD
        // =============================================

        validateConfirmPassword() {

            return (

                RegisterDOM.password.value ===

                RegisterDOM.confirmPassword.value

            );

        }

    }

);
// ======================================================
// REGISTRATION MODULE
// ======================================================

Object.assign(

    Register,

    {

        // =============================================
        // CHECK USERNAME AVAILABILITY
        // =============================================

        async checkUsernameAvailability() {

            const username =

                RegisterDOM.username.value

                    .trim();

            if (

                !this.validateUsername()

            ) {

                return false;

            }

            const response =

                await API.post(

                    "/auth/check-username",

                    {

                        username

                    }

                );

            registerState.usernameAvailable =

                response.ok &&

                response.data?.available === true;

            return registerState.usernameAvailable;

        },

        // =============================================
        // CHECK EMAIL AVAILABILITY
        // =============================================

        async checkEmailAvailability() {

            const email =

                RegisterDOM.email.value

                    .trim();

            if (

                !this.validateEmail()

            ) {

                return false;

            }

            const response =

                await API.post(

                    "/auth/check-email",

                    {

                        email

                    }

                );

            registerState.emailAvailable =

                response.ok &&

                response.data?.available === true;

            return registerState.emailAvailable;

        },

        // =============================================
        // GENERATE PASSWORD
        // =============================================

        generatePassword(

            length = 16

        ) {

            const characters =

                "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +

                "abcdefghijklmnopqrstuvwxyz" +

                "0123456789" +

                "!@#$%^&*()_-+=<>?";

            let password = "";

            const randomValues =

                new Uint32Array(

                    length

                );

            crypto.getRandomValues(

                randomValues

            );

            randomValues.forEach(

                value => {

                    password +=

                        characters[

                            value %

                            characters.length

                        ];

                }

            );

            RegisterDOM.password.value =

                password;

            RegisterDOM.confirmPassword.value =

                password;

            this.validatePassword();

            this.validateConfirmPassword();

        },

        // =============================================
        // PASSWORD MATCH
        // =============================================

        passwordsMatch() {

            return (

                RegisterDOM.password.value ===

                RegisterDOM.confirmPassword.value

            );

        },

        // =============================================
        // VALIDATE COMPLETE FORM
        // =============================================

        async validateForm() {

            const usernameValid =

                await this.checkUsernameAvailability();

            const emailValid =

                await this.checkEmailAvailability();

            const passwordValid =

                this.validatePassword();

            const confirmValid =

                this.passwordsMatch();

            const acceptedTerms =

                RegisterDOM.terms.checked;

            return (

                usernameValid &&

                emailValid &&

                passwordValid &&

                confirmValid &&

                acceptedTerms

            );

        }

    }

);
// ======================================================
// REGISTRATION MODULE
// ======================================================

Object.assign(

    Register,

    {

        // =============================================
        // BUILD REQUEST
        // =============================================

        buildPayload() {

            return {

                firstName:

                    RegisterDOM.firstName.value.trim(),

                lastName:

                    RegisterDOM.lastName.value.trim(),

                displayName:

                    RegisterDOM.displayName.value.trim(),

                username:

                    RegisterDOM.username.value.trim(),

                email:

                    RegisterDOM.email.value.trim(),

                password:

                    RegisterDOM.password.value,

                confirmPassword:

                    RegisterDOM.confirmPassword.value,

                recoveryEmail:

                    RegisterDOM.recoveryEmail.value.trim(),

                securityQuestion:

                    RegisterDOM.securityQuestion.value,

                securityAnswer:

                    RegisterDOM.securityAnswer.value.trim(),

                newsletter:

                    RegisterDOM.newsletter.checked,

                acceptTerms:

                    RegisterDOM.terms.checked

            };

        },

        // =============================================
        // SUBMIT
        // =============================================

        async submit(

            event

        ) {

            event.preventDefault();

            if (

                registerState.submitting

            ) {

                return;

            }

            const valid =

                await this.validateForm();

            if (

                !valid

            ) {

                Toast.error(

                    "Please complete all required fields correctly."

                );

                return;

            }

            registerState.submitting = true;

            RegisterDOM.submitButton.disabled = true;

            try {

                Loading.show(

                    "Creating your DaMail account..."

                );

                const response =

                    await API.post(

                        "/auth/register",

                        this.buildPayload()

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    response.data?.success === false

                ) {

                    Toast.error(

                        response.data?.message ||

                        "Registration failed."

                    );

                    return;

                }

                Toast.success(

                    response.data?.message ||

                    "Account created successfully."

                );

                if (

                    response.data?.token &&

                    response.data?.user

                ) {

                    Auth.login(

                        response.data.token,

                        response.data.user

                    );

                    await Utils.wait(

                        1000

                    );

                    Auth.redirectToDashboard();

                    return;

                }

                await Utils.wait(

                    1500

                );

                window.location.href =

                    "index.html";

            }

            catch (

                error

            ) {

                console.error(

                    error

                );

                Loading.hide();

                Toast.error(

                    "Unable to create your account. Please try again."

                );

            }

            finally {

                registerState.submitting = false;

                RegisterDOM.submitButton.disabled = false;

            }

        }

    }

);
// ======================================================
// REGISTRATION MODULE
// ======================================================

Object.assign(

    Register,

    {

        // =============================================
        // RESET FORM
        // =============================================

        resetForm() {

            RegisterDOM.form.reset();

            registerState.submitting = false;

            registerState.usernameAvailable = false;

            registerState.emailAvailable = false;

            registerState.passwordStrong = false;

            registerState.securityVerified = false;

            if (

                RegisterDOM.strengthFill

            ) {

                RegisterDOM.strengthFill.style.width =

                    "0%";

            }

            if (

                RegisterDOM.strengthText

            ) {

                RegisterDOM.strengthText.textContent =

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
        // INITIALIZE PASSWORD GENERATOR
        // =============================================

        initializePasswordGenerator() {

            const button =

                document.getElementById(

                    "generate-password"

                );

            if (

                !button

            ) {

                return;

            }

            button.addEventListener(

                "click",

                () =>

                    this.generatePassword()

            );

        },

        // =============================================
        // INITIALIZE
        // =============================================

        initialize() {

            this.init();

            this.initializePasswordGenerator();

        }

    }

);

// ======================================================
// START REGISTRATION PAGE
// ======================================================

document.addEventListener(

    "DOMContentLoaded",

    () => {

        Register.initialize();

    }

);