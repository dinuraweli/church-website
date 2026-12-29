// ── CONFIG ──────────────────────────────────────────────────────────────────
// Replace XXXXXXXX with your own Formspree form ID (https://formspree.io).
// Create a form, copy its endpoint, and paste it below. Until this is a real
// endpoint the form is switched off and shows the parish phone and email instead.
const PRAYER_ENDPOINT = 'https://formspree.io/f/XXXXXXXX';
// ─────────────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('prayerRequestForm');
    const anonymousCheckbox = document.getElementById('anonymous');
    const nameEmailFields = document.getElementById('nameEmailFields');
    const submitBtn = form.querySelector('.btn-submit');

    if (PRAYER_ENDPOINT.includes('XXXXXXXX')) {
        showFormNotReady(form);
        return;
    }

    // "Clear Form" ticks the anonymous box again, so hide the name fields too
    form.addEventListener('reset', () => { nameEmailFields.style.display = 'none'; });

    // Toggle name/email fields
    anonymousCheckbox.addEventListener('change', function() {
        nameEmailFields.style.display = this.checked ? 'none' : 'block';
    });
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Disable submit button and show loading
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
        
        // Get form data
        const formData = {
            prayerRequest: document.getElementById('prayerRequest').value,
            anonymous: anonymousCheckbox.checked,
            name: anonymousCheckbox.checked ? 'Anonymous' : document.getElementById('name').value || 'Anonymous',
            email: anonymousCheckbox.checked ? 'Not provided' : document.getElementById('email').value || 'Not provided',
            timestamp: new Date().toLocaleString()
        };
        
        // Validate
        if (!formData.prayerRequest.trim()) {
            alert('Please enter your prayer request.');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
        }
        
        // Send to Formspree (works on any static host, no backend required)
        try {
            const response = await fetch(PRAYER_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            // Formspree returns HTTP 200 with { ok: true } on success
            if (response.ok) {
                // Show success message
                showSuccessMessage();
                trackEvent('prayer_request_sent'); // counts it only, never the content
                form.reset();
                nameEmailFields.style.display = 'none';
            } else {
                const result = await response.json().catch(() => ({}));
                const message = result.errors ? result.errors.map(e => e.message).join(', ') : 'Submission failed';
                throw new Error(message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Sorry, there was an error submitting your prayer request. Please try again or contact us directly.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Success message function
    function showSuccessMessage() {
        // Create modal
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        modal.innerHTML = `
            <div style="background: white; padding: 40px; border-radius: 10px; text-align: center; max-width: 500px; width: 90%;">
                <div style="font-size: 3rem; color: #4CAF50; margin-bottom: 20px;">🙏</div>
                <h3 style="color: var(--primary-color); margin-bottom: 15px;">Prayer Request Received</h3>
                <p>Thank you for sharing your prayer intention. Our community will pray for you.</p>
                <p style="font-size: 0.9rem; color: var(--text-light); margin-top: 15px;">
                    "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God." - Philippians 4:6
                </p>
                <button type="button"
                        style="margin-top: 25px; padding: 10px 30px; background: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Continue
                </button>
            </div>
        `;
        
        modal.querySelector('button').addEventListener('click', () => modal.remove());
        document.body.appendChild(modal);
    }
});
