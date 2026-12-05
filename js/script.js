/* =========================================
   The Aryan School - Landing Page Script
1. AOS animation
2. Hero background video
3. Learning Options cards
4. Admission Enquiry form
========================================= */
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    var CONFIG = {
        apiUrl: "https://crm.mediagarh.com/CRM/api/leads/create",
        apiKey: "b62d20f5cd5e82d3ee1cfe7fc85cccbbe43db37e36830923557c912602afe023",
        formId: 105,
        thankYouUrl: "thank-you.html",
        phone: "+91 8439311942",
        desktop: "(min-width: 992px)",
        triggers: 'a[href="#enquiry"], a[href="#apply"], a[href="#academics"], a[href="#boarding"], [data-enquiry]'
    };

    initAOS();
    initHeroVideo();
    initLearningOptions();
    initEnquiryForm();

    /* ---------- 1. AOS ---------- */
    function initAOS() {
        if (!window.AOS) return;

        AOS.init({ duration: 900, easing: "ease-out-cubic", once: true, offset: 0 });

        // images load hone ke baad positions dobara calculate karein
        window.addEventListener("load", function () { AOS.refresh(); });
    }

    /* ---------- 2. Hero video ---------- */
    function initHeroVideo() {
        var video = document.querySelector(".hero-video");
        if (!video) return;

        var inView = true;
        video.muted = true;

        function play() {
            if (!inView) return;
            var promise = video.play();
            if (promise) promise.catch(function () { });
        }

        play();

        // autoplay block ho (low power mode) to pehle touch / click par chalayein
        document.addEventListener("touchstart", play, { once: true, passive: true });
        document.addEventListener("click", play, { once: true });

        // screen se bahar ho to pause: battery aur CPU bachega
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (entries) {
                inView = entries[entries.length - 1].isIntersecting;
                if (inView) play();
                else video.pause();
            }).observe(video);
        }
    }

    /* ---------- 3. Learning Options ---------- */
    function initLearningOptions() {
        var section = document.querySelector(".options");
        if (!section) return;

        var row = section.querySelector(".options-row");
        var cards = section.querySelectorAll(".option-card");
        var bgs = section.querySelectorAll(".options-bg"); // 0 = default
        var current = -1;

        function show(index) { // -1 = default state
            if (index === current) return;
            current = index;

            section.classList.toggle("has-active", index > -1);
            cards.forEach(function (card, i) {
                card.classList.toggle("is-active", i === index);
            });
            bgs.forEach(function (bg, i) {
                bg.classList.toggle("is-visible", i === index + 1);
            });
        }

        cards.forEach(function (card, i) {
            var firstTap = false;

            card.addEventListener("pointerenter", function (e) {
                if (e.pointerType === "mouse") show(i);
            });

            card.addEventListener("pointerdown", function (e) {
                firstTap = e.pointerType !== "mouse" && current !== i;
            });

            card.addEventListener("focus", function () { show(i); }); // keyboard

            // touch: pehla tap animation, doosra tap link
            card.addEventListener("click", function (e) {
                if (firstTap) {
                    e.preventDefault();
                    show(i);
                }
                firstTap = false;
            });
        });

        row.addEventListener("pointerleave", function (e) {
            if (e.pointerType === "mouse") show(-1);
        });

        row.addEventListener("focusout", function (e) {
            if (!row.contains(e.relatedTarget)) show(-1);
        });

        document.addEventListener("click", function (e) {
            if (!row.contains(e.target)) show(-1);
        });
    }

    /* ---------- 4. Admission Enquiry form ---------- */
    function initEnquiryForm() {
        var panel = document.getElementById("enquiry");
        if (!panel) return;

        var desktop = window.matchMedia(CONFIG.desktop);
        var form = panel.querySelector(".enquiry-form");
        if (!form) return;

        var status = panel.querySelector(".enquiry-status");
        var submitButton = form.querySelector(".enquiry-submit");
        var phoneInput = form.elements.phone;
        var urlParams = new URLSearchParams(window.location.search);
        var defaultBtnHtml = submitButton ? submitButton.innerHTML : "Submit Enquiry";
        var openedAt = 0;          // kis scroll position par khula
        var closedByUser = false;  // user ne band kiya to auto-open nahi

        function isOpen() {
            return panel.classList.contains("is-open");
        }

        function open() {
            closedByUser = false;
            openedAt = window.scrollY;
            panel.classList.add("is-open");
        }

        function close(byUser) {
            if (byUser) closedByUser = true;
            if (panel.contains(document.activeElement)) document.activeElement.blur();
            panel.classList.remove("is-open");
        }

        // page load par hero me open
        setTimeout(function () {
            if (window.scrollY < 80 && !closedByUser) open();
        }, 600);

        // scroll par close, top par wapas aane par open
        window.addEventListener("scroll", function () {
            if (!desktop.matches) return;

            // user form bhar raha ho to band na karein
            var el = document.activeElement;
            if (panel.contains(el) && el.matches("input, select")) return;

            if (isOpen()) {
                if (Math.abs(window.scrollY - openedAt) > 80) close();
            } else if (window.scrollY < 40 && !closedByUser) {
                open();
            }
        }, { passive: true });

        // CTA buttons
        document.addEventListener("click", function (e) {
            var trigger = e.target.closest(CONFIG.triggers);
            if (!trigger || e.defaultPrevented) return;
            e.preventDefault();

            if (!desktop.matches) {
                panel.scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (isOpen() && trigger.classList.contains("side-enquiry")) {
                close(true); // side tab se toggle
            } else {
                open();
            }
        });

        var closeBtn = panel.querySelector(".enquiry-close");
        if (closeBtn) {
            closeBtn.addEventListener("click", function () {
                close(true);
            });
        }

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && desktop.matches && isOpen()) close(true);
        });

        // phone me sirf 10 digits (+91 / 0 paste ho to hata dein)
        if (phoneInput) {
            phoneInput.addEventListener("input", function () {
                var digits = phoneInput.value.replace(/\D/g, "");
                if (digits.length > 10) digits = digits.replace(/^(91|0)/, "");
                phoneInput.value = digits.slice(0, 10);
            });
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            e.stopPropagation();

            form.classList.add("was-validated");
            if (typeof form.checkValidity === "function" && !form.checkValidity()) {
                if (status) {
                    status.textContent = "Please fill all required fields with valid details.";
                }
                return;
            }

            var name = (form.elements.name ? form.elements.name.value : "").trim();
            var phone = (form.elements.phone ? form.elements.phone.value : "").trim();
            var email = (form.elements.email ? form.elements.email.value : "").trim();
            var grade = (form.elements.grade ? form.elements.grade.value : "").trim();
            var state = (form.elements.state ? form.elements.state.value : "").trim();
            var city = (form.elements.city ? form.elements.city.value : "").trim();
            var optionLookingFor = (form.elements.option_looking_for ? form.elements.option_looking_for.value : "").trim();

            var payload = {
                form_id: 105,
                first_name: name,
                last_name: "",
                email: email,
                phone: phone,
                utm_source: urlParams.get("utm_source") || "",
                utm_medium: urlParams.get("utm_medium") || "",
                utm_campaign: urlParams.get("utm_campaign") || "",
                landing_url: window.location.href,
                referrer_url: document.referrer || "",
                custom_fields: {
                    field_field_1796453189879_6ndha: {
                        label: "Name",
                        type: "text",
                        value: name,
                        map_to: "first_name"
                    },
                    field_field_1796453190479_7uq6w: {
                        label: "Phone Number",
                        type: "phone",
                        value: phone,
                        map_to: "phone_number"
                    },
                    field_field_1796453190896_e1qmw: {
                        label: "Email Address",
                        type: "email",
                        value: email,
                        map_to: "email"
                    },
                    field_field_1796453195212_x3847: {
                        label: "Class",
                        type: "select",
                        value: grade,
                        map_to: "class"
                    },
                    field_field_1796453199530_qdvd8: {
                        label: "State",
                        type: "text",
                        value: state,
                        map_to: "state"
                    },
                    field_field_1796453200031_b5tjs: {
                        label: "City",
                        type: "text",
                        value: city,
                        map_to: "city"
                    },
                    field_field_1796453204579_88bbb: {
                        label: "Option Looking For",
                        type: "select",
                        value: optionLookingFor,
                        map_to: "schooling_option"
                    }
                }
            };

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }
            if (status) {
                status.textContent = "Sending...";
            }

            fetch(CONFIG.apiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-API-KEY": CONFIG.apiKey
                },
                body: JSON.stringify(payload)
            })
                .then(function (res) {
                    if (!res.ok) {
                        throw new Error("Server responded with status " + res.status);
                    }

                    try {
                        sessionStorage.setItem("leadFormData", JSON.stringify({
                            name: name,
                            email: email,
                            phone: phone,
                            grade: grade,
                            state: state,
                            city: city,
                            option_looking_for: optionLookingFor
                        }));
                    } catch (err) { }

                    var thankYouParams = new URLSearchParams({
                        name: name,
                        email: email,
                        phone: phone
                    });

                    form.reset();
                    form.classList.remove("was-validated");
                    window.location.href = CONFIG.thankYouUrl + "?" + thankYouParams.toString();
                })
                .catch(function (err) {
                    console.error("CRM Submission Error:", err);
                    if (status) {
                        status.textContent = "Could not send. Please try again or call " + CONFIG.phone + ".";
                    }
                    if (submitButton) {
                        submitButton.disabled = false;
                        submitButton.innerHTML = defaultBtnHtml;
                    }
                });
        });
    }
});