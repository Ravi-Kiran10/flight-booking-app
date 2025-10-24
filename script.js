// Wait for the DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {

    // --- LOGIC FOR HOME PAGE (index.html) ---
    const mainSearchForm = document.getElementById("search-form");

    if (mainSearchForm) {
        const oneWayRadio = document.getElementById("one-way");
        const roundTripRadio = document.getElementById("round-trip");
        const returnDateGroup = document.getElementById("return-date-group");
        const returnDateInput = document.getElementById("return-date");
        const departDateInput = document.getElementById("depart-date");
        const errorMessage = document.getElementById("error-message");

        // Toggle return date visibility
        oneWayRadio.addEventListener("change", () => {
            if (oneWayRadio.checked) {
                returnDateGroup.classList.add("hidden");
                returnDateInput.required = false;
                returnDateInput.value = "";
            }
        });

        roundTripRadio.addEventListener("change", () => {
            if (roundTripRadio.checked) {
                returnDateGroup.classList.remove("hidden");
                returnDateInput.required = true;
            }
        });

        // Handle form submission
        mainSearchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            errorMessage.textContent = "";

            // Validation
            const from = document.getElementById("from").value;
            const to = document.getElementById("to").value;
            const departDate = departDateInput.value;
            const returnDate = returnDateInput.value;

            if (!from || !to || !departDate) {
                showError("Please fill out all required fields.");
                return;
            }
            if (roundTripRadio.checked && !returnDate) {
                showError("Please select a return date for a round-trip.");
                return;
            }
            const today = new Date().toISOString().split('T')[0];
            if (departDate < today) {
                showError("Depart date cannot be in the past.");
                return;
            }
            if (roundTripRadio.checked && returnDate < departDate) {
                showError("Return date must be on or after the depart date.");
                return;
            }
            
            // --- Success ---
            console.log("Form is valid! Redirecting to results...");
            
            // In a real app, you'd pass search params:
            // window.location.href = `results.html?from=${from}&to=${to}&depart=${departDate}`;
            
            // For Phase 1, just redirect:
            window.location.href = "results.html";
        });

        function showError(message) {
            errorMessage.textContent = message;
        }

        // Initial state
        if(returnDateInput) returnDateInput.required = true;
    }


    // --- LOGIC FOR RESULTS PAGE (results.html) ---
    const resultsContainer = document.getElementById("flight-results-container");

    if (resultsContainer) {
        console.log("Results page script loaded.");

        // Get all filter inputs
        const filters = document.querySelectorAll('.filters-sidebar input');
        // Get all flight cards
        const flightCards = resultsContainer.querySelectorAll('.flight-card');

        // Add event listener to all filters
        filters.forEach(filter => {
            filter.addEventListener('change', filterFlights);
        });

        function filterFlights() {
            // Get current filter values
            const selectedStops = Array.from(document.querySelectorAll('input[name="stops"]:checked')).map(el => el.value);
            const selectedAirlines = Array.from(document.querySelectorAll('input[name="airline"]:checked')).map(el => el.value);
            const maxPrice = document.getElementById('price-range').value;

            console.log("Filtering by:", { selectedStops, selectedAirlines, maxPrice });

            // Loop through each flight card and decide to show or hide it
            flightCards.forEach(card => {
                let showCard = true; // Assume we show the card by default

                // --- 1. Get data from the hardcoded card ---
                // In a real app, this data would be in JS objects.
                // For now, we "read" it from the card's text.
                const cardStopsText = card.querySelector('.duration-block small:last-child').textContent; // "Non-stop" or "1 stop (BOS)"
                const cardAirline = card.querySelector('.airline-details strong').textContent; // "Delta Airlines"
                const cardPrice = parseInt(card.querySelector('.price-details h2').textContent.replace('$', '')); // 580

                // --- 2. Apply filters ---
                
                // Price Filter
                if (cardPrice > maxPrice) {
                    showCard = false;
                }

                // Stops Filter (if any stop filters are checked)
                if (selectedStops.length > 0) {
                    let stopMatch = false;
                    if (selectedStops.includes("0") && cardStopsText.includes("Non-stop")) stopMatch = true;
                    if (selectedStops.includes("1") && cardStopsText.includes("1 stop")) stopMatch = true;
                    if (selectedStops.includes("2+") && cardStopsText.includes("2+ stops")) stopMatch = true; // (We don't have this example, but it shows the logic)
                    
                    if (!stopMatch) showCard = false;
                }

                // Airline Filter (if any airline filters are checked)
                if (selectedAirlines.length > 0) {
                    if (!selectedAirlines.includes(cardAirline)) {
                        showCard = false;
                    }
                }

                // --- 3. Show or Hide Card ---
                if (showCard) {
                    card.style.display = 'flex'; // Show card
                } else {
                    card.style.display = 'none'; // Hide card
                }
            });
        }

        // Also add logic for sort buttons (optional for now)
        const sortButtons = document.querySelectorAll('.sort-btn');
        sortButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Deactivate all buttons
                sortButtons.forEach(btn => btn.classList.remove('active'));
                // Activate clicked button
                button.classList.add('active');
                // We'll add the actual sorting logic in Phase 3 (React)
                // as it's much easier than re-ordering DOM elements.
                console.log(`Sorting by: ${button.textContent}`);
            });
        });
    }

});
// --- LOGIC FOR DETAILS PAGE (details.html) ---
const infoTabsContainer = document.querySelector(".info-tabs");

if (infoTabsContainer) {
    const tabButtons = infoTabsContainer.querySelectorAll(".tab-btn");
    const tabContents = infoTabsContainer.querySelectorAll(".tab-content");

    tabButtons.forEach(button => {
        button.addEventListener("click", () => {
            // Get the target tab ID from the data-tab attribute
            const targetId = button.dataset.tab;
            const targetContent = document.getElementById(targetId);

            // 1. Remove 'active' from all buttons and content
            tabButtons.forEach(btn => btn.classList.remove("active"));
            tabContents.forEach(content => content.classList.remove("active"));

            // 2. Add 'active' to the clicked button and target content
            button.classList.add("active");
            targetContent.classList.add("active");
        });
    });
}
// --- LOGIC FOR BOOKING PAGE (booking.html) ---
const bookingForm = document.getElementById("booking-form");

if (bookingForm) {
    const errorElement = document.getElementById("booking-error");

    bookingForm.addEventListener("submit", (event) => {
        // We are using a real form submission to go to payment.html,
        // but we still want to validate first.
        
        // Clear previous errors
        errorElement.textContent = "";
        
        // Get all required inputs within this form
        const requiredInputs = bookingForm.querySelectorAll("input[required], select[required]");
        
        let allValid = true;
        
        requiredInputs.forEach(input => {
            if (!input.value) {
                allValid = false;
                // Highlight the invalid field's label
                const label = input.closest('.form-group').querySelector('label');
                if(label) {
                    label.style.color = 'var(--error-color)';
                }
            } else {
                // Reset label color if valid
                const label = input.closest('.form-group').querySelector('label');
                if(label) {
                    label.style.color = 'var(--text-light)';
                }
            }
        });

        if (!allValid) {
            // Prevent the form from submitting
            event.preventDefault(); 
            errorElement.textContent = "Please fill out all required fields.";
        } else {
            // All good, let the form submit and go to payment.html
            console.log("Booking form is valid. Proceeding to payment...");
        }
    });
}
// --- LOGIC FOR PAYMENT PAGE (payment.html) ---
const paymentContainer = document.querySelector(".payment-container");

if (paymentContainer) {
    const tabButtons = paymentContainer.querySelectorAll(".payment-tab-btn");
    const tabContents = paymentContainer.querySelectorAll(".payment-tab-content");
    const paymentForm = document.getElementById("payment-form");
    const errorElement = document.getElementById("payment-error");

    let activeTab = 'credit-card'; // Keep track of the active tab

    // 1. Tab switching logic
    tabButtons.forEach(button => {
        button.addEventListener("click", (e) => {
            // This is a button, not a link, so prevent default form submission
            e.preventDefault(); 
            
            activeTab = button.dataset.tab;
            const targetContent = document.getElementById(activeTab);

            // Remove 'active' from all buttons and content
            tabButtons.forEach(btn => btn.classList.remove("active"));
            tabContents.forEach(content => content.classList.remove("active"));

            // Add 'active' to the clicked button and target content
            button.classList.add("active");
            targetContent.classList.add("active");

            // Update required attributes
            updateRequiredFields(activeTab);
        });
    });

    // 2. Form validation logic
    paymentForm.addEventListener("submit", (event) => {
        event.preventDefault(); // Stop submission to validate
        errorElement.textContent = "";
        
        // Find all required inputs *only* within the active tab
        const activeContent = document.getElementById(activeTab);
        const requiredInputs = activeContent.querySelectorAll("input[required], select[required]");
        
        let allValid = true;

        requiredInputs.forEach(input => {
            if (!input.value) {
                allValid = false;
                const label = input.closest('.form-group').querySelector('label');
                if(label) label.style.color = 'var(--error-color)';
            } else {
                const label = input.closest('.form-group').querySelector('label');
                if(label) label.style.color = 'var(--text-light)';
            }
        });

        if (allValid) {
            // Validation passed!
            console.log(`Payment form (${activeTab}) is valid. Submitting...`);
            // Manually submit the form (which redirects to confirmation.html)
            paymentForm.submit();
        } else {
            // Validation failed
            errorElement.textContent = "Please fill out all required fields in the active tab.";
        }
    });

    // 3. Helper function to update which fields are 'required'
    function updateRequiredFields(activeTabId) {
        // Loop through all tab contents
        tabContents.forEach(content => {
            const inputs = content.querySelectorAll("input, select");
            if (content.id === activeTabId) {
                // This is the active tab, set its fields as required (if they should be)
                // Note: We're only doing this for the credit card tab in this example
                if (activeTabId === 'credit-card') {
                    content.querySelectorAll('#card-number, #expiry-date, #cvv, #card-holder').forEach(i => i.required = true);
                }
                if (activeTabId === 'upi') {
                     // Example: make UPI ID required if this tab is active
                    content.querySelector('#upi-id').required = true; 
                }
                 if (activeTabId === 'net-banking') {
                    content.querySelector('#bank-select').required = true;
                }
            } else {
                // This is an inactive tab, remove 'required' so they don't block submission
                inputs.forEach(input => input.required = false);
            }
        });
    }

    // Initialize the required fields on page load
    updateRequiredFields(activeTab);
}
// --- LOGIC FOR DASHBOARD PAGE (dashboard.html) ---
const dashboardLayout = document.querySelector(".dashboard-layout");

if (dashboardLayout) {
    const navLinks = dashboardLayout.querySelectorAll(".dashboard-nav-link");
    const contentTabs = dashboardLayout.querySelectorAll(".dashboard-tab-content");

    navLinks.forEach(link => {
        link.addEventListener("click", (event) => {
            event.preventDefault(); // Stop the link from navigating
            
            const targetTab = link.dataset.tab; // Get "bookings", "settings", etc.
            
            // 1. Update Nav Links
            navLinks.forEach(nav => nav.classList.remove("active"));
            link.classList.add("active");
            
            // 2. Update Content Panes
            contentTabs.forEach(tab => {
                if (tab.id === `${targetTab}-content`) {
                    tab.classList.add("active");
                } else {
                    tab.classList.remove("active");
                }
            });
        });
    });
}
// --- LOGIC FOR ABOUT/CONTACT PAGE (about.html) ---
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const successMessage = document.getElementById("contact-success");

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault(); // Stop the form from reloading
        
        // In a real app, you'd send this data to a backend.
        // For Phase 1, we just show a success message.
        
        successMessage.textContent = "Thank you for your message! We'll get back to you soon.";
        successMessage.style.display = "block";
        
        contactForm.reset(); // Clear the form fields
    });
}
// --- LOGIC FOR ADMIN PAGE (admin.html) ---
const adminLayout = document.querySelector(".admin-layout");

if (adminLayout) {
    const navLinks = adminLayout.querySelectorAll(".admin-nav-link");
    const contentTabs = adminLayout.querySelectorAll(".admin-tab-content");

    navLinks.forEach(link => {
        // Don't add listener to the "Back to Main Site" link
        if (link.classList.contains('admin-nav-link-bottom')) {
            return;
        }

        link.addEventListener("click", (event) => {
            event.preventDefault(); // Stop the link from navigating
            
            const targetTab = link.dataset.tab; // Get "dashboard", "flights", etc.
            
            // 1. Update Nav Links
            navLinks.forEach(nav => nav.classList.remove("active"));
            link.classList.add("active");
            
            // 2. Update Content Panes
            contentTabs.forEach(tab => {
                if (tab.id === `${targetTab}-content`) {
                    tab.classList.add("active");
                } else {
                    tab.classList.remove("active");
                }
            });
        });
    });
}