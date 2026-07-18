// ======================================================
// DaMail Password Recovery
// Version: 1.0
// Author: cAlchemy NexTech
// Product: DaMail
// Rooted in Africa, Building for the World
// ======================================================

"use strict";

// ======================================================
// PASSWORD RECOVERY STATE
// ======================================================

const recoveryState = {

    identifier: "",

    recoveryEmail: "",

    verificationId: "",

    verificationCode: "",

    countdown: 60,

    timer: null,

    step: 1,

    verified: false,

    sending: false

};

// ======================================================
// DOM CACHE
// ======================================================

const RecoveryDOM = {

    form:

        document.getElementById(

            "forgot-password-form"

        ),

    identifier:

        document.getElementById(

            "account-identifier"

        ),

    continueButton:

        document.getElementById(

            "continue-button"

        ),

    securityQuestionStep:

        document.getElementById(

            "security-question-step"

        ),

    securityQuestionText:

        document.getElementById(

            "security-question-text"

        ),

    securityAnswer:

        document.getElementById(

            "security-answer"

        ),

    verifyAnswerButton:

        document.getElementById(

            "verify-answer-button"

        ),

    emailVerificationStep:

        document.getElementById(

            "email-verification-step"

        ),

    maskedRecoveryEmail:

        document.getElementById(

            "masked-recovery-email"

        ),

    sendCodeButton:

        document.getElementById(

            "send-code-button"

        ),

    verificationCodeStep:

        document.getElementById(

            "verification-code-step"

        ),

    verificationCode:

        document.getElementById(

            "verification-code"

        ),

    verifyCodeButton:

        document.getElementById(

            "verify-code-button"

        ),

    resendCodeButton:

        document.getElementById(

            "resend-code-button"

        ),

    resendCountdown:

        document.getElementById(

            "resend-countdown"

        ),

    successStep:

        document.getElementById(

            "recovery-success-step"

        ),

    continueResetButton:

        document.getElementById(

            "continue-reset-button"

        )

};

// ======================================================
// PASSWORD RECOVERY MODULE
// ======================================================

const Recovery = {};
// ======================================================
// PASSWORD RECOVERY MODULE
// ======================================================

Object.assign(

    Recovery,

    {

        // =============================================
        // INITIALIZE
        // =============================================

        init() {

            if (

                !RecoveryDOM.form

            ) {

                return;

            }

            this.attachEvents();

            this.showStep(1);

        },

        // =============================================
        // ATTACH EVENTS
        // =============================================

        attachEvents() {

            RecoveryDOM.form.addEventListener(

                "submit",

                event =>

                    event.preventDefault()

            );

            RecoveryDOM.continueButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.findAccount()

                );

            RecoveryDOM.verifyAnswerButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.verifySecurityAnswer()

                );

            RecoveryDOM.sendCodeButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.sendVerificationCode()

                );

            RecoveryDOM.verifyCodeButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.verifyCode()

                );

            RecoveryDOM.resendCodeButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.resendCode()

                );

            RecoveryDOM.continueResetButton

                ?.addEventListener(

                    "click",

                    () =>

                        this.goToResetPassword()

                );

        },

        // =============================================
        // SHOW STEP
        // =============================================

        showStep(

            step

        ) {

            recoveryState.step =

                step;

            [

                RecoveryDOM.securityQuestionStep,

                RecoveryDOM.emailVerificationStep,

                RecoveryDOM.verificationCodeStep,

                RecoveryDOM.successStep

            ].forEach(

                section => {

                    if (

                        section

                    ) {

                        section.classList.add(

                            "hidden"

                        );

                    }

                }

            );

            switch (

                step

            ) {

                case 2:

                    RecoveryDOM.securityQuestionStep

                        ?.classList.remove(

                            "hidden"

                        );

                    break;

                case 3:

                    RecoveryDOM.emailVerificationStep

                        ?.classList.remove(

                            "hidden"

                        );

                    break;

                case 4:

                    RecoveryDOM.verificationCodeStep

                        ?.classList.remove(

                            "hidden"

                        );

                    break;

                case 5:

                    RecoveryDOM.successStep

                        ?.classList.remove(

                            "hidden"

                        );

                    break;

            }

        },

        // =============================================
        // FIND ACCOUNT
        // =============================================

        async findAccount() {

            const identifier =

                RecoveryDOM.identifier.value

                    .trim();

            if (

                !identifier

            ) {

                Toast.error(

                    "Enter your username or DaMail email."

                );

                return;

            }

            recoveryState.identifier =

                identifier;

            Loading.show(

                "Finding your account..."

            );

            try {

                const response =

                    await API.post(

                        "/auth/recovery/account",

                        {

                            identifier

                        }

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    response.data?.success === false

                ) {

                    Toast.error(

                        response.data?.message ||

                        "Account not found."

                    );

                    return;

                }

                RecoveryDOM.securityQuestionText.textContent =

                    response.data.securityQuestion;

                recoveryState.recoveryEmail =

                    response.data.recoveryEmail;

                RecoveryDOM.maskedRecoveryEmail.textContent =

                    response.data.maskedRecoveryEmail;

                this.showStep(2);

            }

            catch (

                error

            ) {

                Loading.hide();

                console.error(

                    error

                );

                Toast.error(

                    "Unable to contact the server."

                );

            }

        }

    }

);
// ======================================================
// PASSWORD RECOVERY MODULE
// ======================================================

Object.assign(

    Recovery,

    {

        // =============================================
        // VERIFY SECURITY ANSWER
        // =============================================

        async verifySecurityAnswer() {

            const answer =

                RecoveryDOM.securityAnswer.value

                    .trim();

            if (

                !answer

            ) {

                Toast.error(

                    "Please answer your security question."

                );

                return;

            }

            Loading.show(

                "Verifying your answer..."

            );

            try {

                const response =

                    await API.post(

                        "/auth/recovery/verify-security-answer",

                        {

                            identifier:

                                recoveryState.identifier,

                            answer

                        }

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    response.data?.success === false

                ) {

                    Toast.error(

                        response.data?.message ||

                        "Incorrect security answer."

                    );

                    return;

                }

                recoveryState.verified = true;

                Toast.success(

                    "Security question verified."

                );

                this.showStep(3);

            }

            catch (

                error

            ) {

                Loading.hide();

                console.error(

                    error

                );

                Toast.error(

                    "Unable to verify your answer."

                );

            }

        },

        // =============================================
        // SEND VERIFICATION CODE
        // =============================================

        async sendVerificationCode() {

            Loading.show(

                "Sending verification code..."

            );

            try {

                const response =

                    await API.post(

                        "/auth/recovery/send-code",

                        {

                            identifier:

                                recoveryState.identifier

                        }

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    response.data?.success === false

                ) {

                    Toast.error(

                        response.data?.message ||

                        "Unable to send verification code."

                    );

                    return;

                }

                recoveryState.verificationId =

                    response.data.verificationId;

                Toast.success(

                    response.data?.message ||

                    "Verification code sent."

                );

                this.startCountdown();

                this.showStep(4);

            }

            catch (

                error

            ) {

                Loading.hide();

                console.error(

                    error

                );

                Toast.error(

                    "Unable to send verification code."

                );

            }

        },

        // =============================================
        // RESEND CODE
        // =============================================

        async resendCode() {

            if (

                recoveryState.countdown > 0

            ) {

                return;

            }

            await this.sendVerificationCode();

        },

        // =============================================
        // START RESEND COUNTDOWN
        // =============================================

        startCountdown() {

            clearInterval(

                recoveryState.timer

            );

            recoveryState.countdown = 60;

            RecoveryDOM.resendCodeButton.disabled =

                true;

            RecoveryDOM.resendCountdown.textContent =

                recoveryState.countdown;

            recoveryState.timer =

                setInterval(

                    () => {

                        recoveryState.countdown--;

                        RecoveryDOM.resendCountdown.textContent =

                            recoveryState.countdown;

                        if (

                            recoveryState.countdown <= 0

                        ) {

                            clearInterval(

                                recoveryState.timer

                            );

                            RecoveryDOM.resendCodeButton.disabled =

                                false;

                            RecoveryDOM.resendCountdown.textContent =

                                "";

                        }

                    },

                    1000

                );

        }

    }

);
// ======================================================
// PASSWORD RECOVERY MODULE
// ======================================================

Object.assign(

    Recovery,

    {

        // =============================================
        // VERIFY CODE
        // =============================================

        async verifyCode() {

            const code =

                RecoveryDOM.verificationCode.value

                    .trim();

            if (

                !code

            ) {

                Toast.error(

                    "Please enter the verification code."

                );

                return;

            }

            Loading.show(

                "Verifying code..."

            );

            try {

                const response =

                    await API.post(

                        "/auth/recovery/verify-code",

                        {

                            verificationId:

                                recoveryState.verificationId,

                            code

                        }

                    );

                Loading.hide();

                if (

                    !response.ok ||

                    response.data?.success === false

                ) {

                    Toast.error(

                        response.data?.message ||

                        "Invalid verification code."

                    );

                    return;

                }

                recoveryState.verificationCode =

                    code;

                recoveryState.verified = true;

                Toast.success(

                    response.data?.message ||

                    "Verification successful."

                );

                this.showStep(5);

            }

            catch (

                error

            ) {

                Loading.hide();

                console.error(

                    error

                );

                Toast.error(

                    "Unable to verify the code."

                );

            }

        },

        // =============================================
        // CONTINUE TO RESET PASSWORD
        // =============================================

        goToResetPassword() {

            if (

                !recoveryState.verified

            ) {

                Toast.error(

                    "Complete account verification before continuing."

                );

                return;

            }

            sessionStorage.setItem(

                "damail_recovery",

                JSON.stringify({

                    identifier:

                        recoveryState.identifier,

                    verificationId:

                        recoveryState.verificationId,

                    verificationCode:

                        recoveryState.verificationCode

                })

            );

            window.location.href =

                "reset-password.html";

        },

        // =============================================
        // RESET RECOVERY
        // =============================================

        reset() {

            clearInterval(

                recoveryState.timer

            );

            recoveryState.identifier = "";

            recoveryState.recoveryEmail = "";

            recoveryState.verificationId = "";

            recoveryState.verificationCode = "";

            recoveryState.countdown = 60;

            recoveryState.timer = null;

            recoveryState.step = 1;

            recoveryState.verified = false;

            recoveryState.sending = false;

            RecoveryDOM.form.reset();

            this.showStep(1);

        }

    }

);
// ======================================================
// PASSWORD RECOVERY MODULE
// ======================================================

Object.assign(

    Recovery,

    {

        // =============================================
        // INITIALIZE RECOVERY PAGE
        // =============================================

        initialize() {

            this.init();

        }

    }

);

// ======================================================
// START PASSWORD RECOVERY
// ======================================================

document.addEventListener(

    "DOMContentLoaded",

    () => {

        Recovery.initialize();

    }

);