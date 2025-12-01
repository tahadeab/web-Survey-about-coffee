// JavaScript for multi‑step survey form
// Handles navigation, progress bar updates and small conditional interactions

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('survey-form');
    const steps = Array.from(document.querySelectorAll('.step'));
    const progressBar = document.getElementById('progress-bar');
    const progressWrapper = document.getElementById('progress-wrapper');
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    } 
    
    let currentStep = 0;
    const totalSections = 6; // number of survey sections (excluding welcome and thank you)

    // Show the appropriate step
    function showStep(index) {
        steps.forEach((step, i) => {
            step.classList.toggle('active', i === index);
        });
        currentStep = index;
        updateProgress();
        updateNextButtonState();
        // When navigating to step 1 or beyond, mark the survey as active to
        // hide the video and enable the luxury static background. When returning
        // to the welcome page (step 0), remove the marker so the video
        // reappears. The survey‑active class is defined in CSS.
        if (document.body) {
            if (index > 0) {
                document.body.classList.add('survey-active');
            } else {
                document.body.classList.remove('survey-active');
            }
        }
    }

    // Update progress bar based on currentStep
    function updateProgress() {
        // progress applies only to actual survey sections 1–6
        let progress = 0;
        if (currentStep > 0 && currentStep <= totalSections) {
            progress = ((currentStep - 1) / totalSections) * 100;
        } else if (currentStep > totalSections) {
            progress = 100;
        }
        progressBar.style.width = `${progress}%`;
        // Hide the progress wrapper on the welcome screen
        if (progressWrapper) {
            progressWrapper.style.display = (currentStep === 0) ? 'none' : 'block';
        }
    }

    // Start button
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            showStep(1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Next buttons
    const nextButtons = document.querySelectorAll('.next-btn');
    nextButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Validate current step before advancing
            if (!validateCurrentStep()) {
                // Show a gentle message instead of an alert
                const stepEl = steps[currentStep];
                if (stepEl) {
                    let msg = stepEl.querySelector('.error-message');
                    if (!msg) {
                        msg = document.createElement('div');
                        msg.className = 'error-message';
                        msg.style.color = '#c0392b';
                        msg.style.marginTop = '0.5rem';
                        stepEl.appendChild(msg);
                    }
                    msg.textContent = 'Please complete all questions in this section before proceeding.';
                }
                return;
            }
            const nextIndex = currentStep + 1;
            if (nextIndex < steps.length) {
                showStep(nextIndex);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Previous buttons
    const prevButtons = document.querySelectorAll('.prev-btn');
    prevButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const prevIndex = currentStep - 1;
            if (prevIndex >= 0) {
                showStep(prevIndex);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Handle depends details visibility (question 7)
    const openDirectRadios = document.querySelectorAll('input[name="open_direct"]');
    const dependsTextarea = document.querySelector('textarea.depends-details');
    openDirectRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'Depends' && radio.checked) {
                dependsTextarea.style.display = 'block';
            } else {
                dependsTextarea.style.display = 'none';
                dependsTextarea.value = '';
            }
        });
    });
    // Hide depends textarea by default
    if (dependsTextarea) dependsTextarea.style.display = 'none';

    // Other inputs show/hide based on checkbox/radio selection
    function getNamedInputs(name) {
        // Prefer bracketed [] inputs if present (multi-select groups)
        const withBrackets = document.querySelectorAll(`input[name="${name}[]"]`);
        if (withBrackets && withBrackets.length) return withBrackets;
        return document.querySelectorAll(`input[name="${name}"]`);
    }

    function toggleOtherInput(groupName, inputSelector) {
        const options = getNamedInputs(groupName);
        const input = document.querySelector(inputSelector);
        if (!options.length || !input) return;
        function check() {
            let show = false;
            options.forEach(opt => {
                // Accept common variants for Other-like choices
                if ((opt.value === 'Other' || opt.value === 'Others' || opt.value === 'Custom') && opt.checked) {
                    show = true;
                }
            });
            input.style.display = show ? 'block' : 'none';
            if (!show) input.value = '';
        }
        options.forEach(opt => opt.addEventListener('change', check));
        check();
    }
    // For shipment frequency other
    toggleOtherInput('shipment_frequency', 'input[name="shipment_frequency_other"]');
    // For supplier services other and packaging custom
    toggleOtherInput('supplier_services', 'input[name="supplier_services_other"]');
    toggleOtherInput('packaging', 'input[name="custom_packaging"]');

    // For business nature other
    toggleOtherInput('business_nature', 'input[name="business_nature_other"]');
    // For current sourcing other
    toggleOtherInput('current_sources', 'input[name="current_sources_other"]');
    // For Yemeni coffee perception other
    toggleOtherInput('yemen_perception', 'input[name="yemen_perception_other"]');
    // For flavour notes other
    toggleOtherInput('flavour_notes', 'input[name="flavour_notes_other"]');
    // For demand factors other
    toggleOtherInput('demand_factors', 'input[name="demand_factors_other"]');
    // For price range other
    toggleOtherInput('price_range', 'input[name="price_range_other"]');
    // For interest in other mocha type: show text when any rating selected
    (function handleInterestOther() {
        const radios = getNamedInputs('interest_other');
        const input = document.querySelector('input[name="other_mocha"]');
        if (!radios.length || !input) return;
        const update = () => {
            const anyChecked = Array.from(radios).some(r => r.checked);
            input.style.display = anyChecked ? 'block' : 'none';
            if (!anyChecked) input.value = '';
        };
        radios.forEach(r => r.addEventListener('change', update));
        update();
    })();

    // Receive info details enabling/disabling survey contact fields (Step 6 only)
    // Scope this behavior strictly to the survey's final step so we don't affect
    // the standalone Contact Us form in the intro section.
    const step6 = document.querySelector('.step[data-step="6"]');
    if (step6) {
        const receiveInfoRadios = step6.querySelectorAll('input[name="receive_info"]');
        const surveyContactFields = step6.querySelectorAll('.contact-grid input');
        receiveInfoRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'Yes' && radio.checked) {
                    surveyContactFields.forEach(field => field.removeAttribute('disabled'));
                } else {
                    surveyContactFields.forEach(field => {
                        field.setAttribute('disabled', 'disabled');
                        field.value = '';
                    });
                }
            });
        });
        // Disable survey contact fields initially
        surveyContactFields.forEach(field => field.setAttribute('disabled', 'disabled'));
    }

    /**
     * Validate all required questions in the current step.
     * This function checks that each radio group has a selected option,
     * each checkbox group has at least one checked box, and that
     * visible text/number/email inputs are not empty. It also
     * validates the contact section when the user opts to receive
     * more information.
     * @returns {boolean} true if all questions are answered; false otherwise
     */
    function validateCurrentStep() {
        const stepEl = steps[currentStep];
        if (!stepEl) return true;
        let valid = true;
        // For each question or rating table in the current step
        const questionContainers = stepEl.querySelectorAll('.question, .rating-table');
        questionContainers.forEach(container => {
            // Radio groups
            const radios = container.querySelectorAll('input[type="radio"]');
            if (radios.length > 0) {
                // group by name and ensure at least one selected per group
                const groups = {};
                radios.forEach(r => {
                    if (!groups[r.name]) groups[r.name] = [];
                    groups[r.name].push(r);
                });
                Object.values(groups).forEach(group => {
                    const anyChecked = group.some(r => r.checked);
                    if (!anyChecked) valid = false;
                });
            }
            // Checkbox groups (for multi-select questions)
            const checkboxes = container.querySelectorAll('input[type="checkbox"]');
            if (checkboxes.length > 0) {
                const anyChecked = Array.from(checkboxes).some(cb => cb.checked);
                if (!anyChecked) valid = false;
            }
            // Textual inputs (text, email, tel, number, textarea)
            const textInputs = container.querySelectorAll('input[type="text"], input[type="email"], input[type="number"], input[type="tel"], textarea');
            textInputs.forEach(input => {
                const style = window.getComputedStyle(input);
                if (input.disabled) return;
                if (style.display === 'none' || style.visibility === 'hidden') return;
                if (input.value.trim() === '') valid = false;
            });
        });
        // Additional validation for contact details when user wants more info
        if (stepEl.getAttribute('data-step') === '6') {
            const yesRadio = stepEl.querySelector('input[name="receive_info"][value="Yes"]');
            if (yesRadio && yesRadio.checked) {
                const contactInputs = stepEl.querySelectorAll('.contact-grid input');
                contactInputs.forEach(field => {
                    if (field.value.trim() === '') valid = false;
                });
            }
        }
        return valid;
    }

    // Form submission - collect data and send to Netlify function
    // When using Netlify Forms, we allow the form to submit normally to the backend.
    // The submit button on the final step will trigger a standard POST request
    // defined by the form's method and action attributes. Netlify will capture
    // the submission and redirect to the specified thank‑you page.

    // Add validation on submit to ensure final section is complete
    form.addEventListener('submit', (e) => {
        if (!validateCurrentStep()) {
            e.preventDefault();
            // Show friendly message on the last step
            const stepEl = steps[currentStep];
            if (stepEl) {
                let msg = stepEl.querySelector('.error-message');
                if (!msg) {
                    msg = document.createElement('div');
                    msg.className = 'error-message';
                    msg.style.color = '#c0392b';
                    msg.style.marginTop = '0.5rem';
                    stepEl.appendChild(msg);
                }
                msg.textContent = 'Please complete all required fields before submitting the survey.';
            }
        }
    });

    /**
     * Update the disabled state of the Next button in the current step
     */
    function updateNextButtonState() {
        const stepEl = steps[currentStep];
        if (!stepEl) return;
        const nextBtn = stepEl.querySelector('.next-btn');
        if (nextBtn) {
            nextBtn.disabled = !validateCurrentStep();
        }
    }

    // Bind updateNextButtonState to all form inputs
    const interactiveInputs = form.querySelectorAll('input, select, textarea');
    interactiveInputs.forEach(el => {
        el.addEventListener('input', updateNextButtonState);
        el.addEventListener('change', updateNextButtonState);
    });

    // Sidebar and modal logic
    const storytellingLink = document.getElementById('storytelling-link');
    const storytellingModal = document.getElementById('storytelling-modal');
    if (storytellingLink && storytellingModal) {
        const closeButton = storytellingModal.querySelector('.modal-close');
        const closeModal = () => {
            storytellingModal.classList.remove('active');
            storytellingModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        };
        storytellingLink.addEventListener('click', (e) => {
            e.preventDefault();
            storytellingModal.classList.add('active');
            storytellingModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                closeModal();
            });
        }
        // Close modal when clicking backdrop
        storytellingModal.addEventListener('click', (e) => {
            if (e.target === storytellingModal) {
                closeModal();
            }
        });
    }

    // Colour wave effect: track cursor position on interactive elements
    const waveTargets = document.querySelectorAll('.option, .btn, .sidebar a');
    waveTargets.forEach(target => {
        target.addEventListener('mousemove', (e) => {
            const rect = target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            target.style.setProperty('--mx', `${x}px`);
            target.style.setProperty('--my', `${y}px`);
        });
    });

    // Sidebar expand/collapse: toggle a class on the body when the user hovers over
    // the sidebar. This allows us to change body padding to accommodate the wider
    // navigation while keeping the page content centred. Using JS for this ensures
    // that we can target the parent element (body) even though CSS cannot select
    // parents. On focus events, also apply the expanded state for keyboard users.
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.addEventListener('mouseenter', () => {
            document.body.classList.add('sidebar-expanded');
        });
        sidebar.addEventListener('mouseleave', () => {
            document.body.classList.remove('sidebar-expanded');
        });
        // Keyboard accessibility: expand when any link in the sidebar gains focus,
        // collapse when focus leaves the sidebar entirely.
        const sidebarLinks = sidebar.querySelectorAll('a');
        sidebarLinks.forEach(link => {
            link.addEventListener('focus', () => {
                document.body.classList.add('sidebar-expanded');
            });
            link.addEventListener('blur', () => {
                // Use setTimeout to allow focus to move to another link inside the sidebar
                setTimeout(() => {
                    const active = document.activeElement;
                    if (active && !sidebar.contains(active)) {
                        document.body.classList.remove('sidebar-expanded');
                    }
                }, 0);
            });
        });
    }

    // Contact form AJAX submission (stay on same page)
    const contactForm = document.querySelector('form.contact-form');
    if (contactForm) {
        const statusEl = contactForm.querySelector('.form-status');
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            // Basic front-end validation for required fields
            const required = contactForm.querySelectorAll('[required]');
            for (const el of required) {
                if (!el.value || el.value.trim() === '') {
                    el.focus();
                    if (statusEl) {
                        statusEl.style.display = 'block';
                        statusEl.style.color = '#c0392b';
                        statusEl.textContent = 'Please fill in the required fields.';
                    }
                    return;
                }
            }

            // Build FormData
            const formData = new FormData(contactForm);
            // Ensure FormSubmit meta settings
            if (!formData.has('_captcha')) formData.append('_captcha', 'false');
            if (!formData.has('_template')) formData.append('_template', 'table');
            if (!formData.has('_subject')) formData.append('_subject', 'New Contact Message - Arabian Felix');

            const endpoint = 'https://formsubmit.co/ajax/tahadeab201@gmail.com';
            try {
                if (statusEl) {
                    statusEl.style.display = 'block';
                    statusEl.style.color = '#6b7280';
                    statusEl.textContent = 'Sending...';
                }
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: formData
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok) {
                    if (statusEl) {
                        statusEl.style.display = 'block';
                        statusEl.style.color = '#2e7d32';
                        statusEl.textContent = 'Thank you! Your message has been sent successfully.';
                    }
                    contactForm.reset();
                } else {
                    throw new Error(data?.message || 'Failed to send. Please try again later.');
                }
            } catch (err) {
                if (statusEl) {
                    statusEl.style.display = 'block';
                    statusEl.style.color = '#c0392b';
                    statusEl.textContent = err.message || 'An error occurred while sending your message.';
                }
            }
        });
    }
});