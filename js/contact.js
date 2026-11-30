/**
 * CONTACT.JS - Form Validation and Asynchronous Handling
 * Client-side validation, Formspree submission, error & success toast states.
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const statusMsg = document.getElementById('form-status-msg');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();

    if (!name || !email || !message) {
      showStatus('Please fill in all required fields.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showStatus('Please enter a valid email address.', 'error');
      return;
    }

    // Submit state
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Transmitting...</span>';
    showStatus('', '');

    try {
      const formData = new FormData(form);
      const endpoint = form.getAttribute('action') || 'https://formspree.io/f/mqakvjzp'; // Replace with user Formspree ID or fallback

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        showStatus('Message transmitted successfully! Saravan will respond within 24 hours.', 'success');
        form.reset();
      } else {
        const data = await response.json().catch(() => ({}));
        showStatus(data.error || 'Transmission failed. You can reach me directly at saravanprasanna.10@gmail.com.', 'error');
      }
    } catch (err) {
      showStatus('Network connection error. Please email directly: saravanprasanna.10@gmail.com', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  function showStatus(text, type) {
    if (!statusMsg) return;
    if (!text) {
      statusMsg.className = 'form-status-msg';
      statusMsg.textContent = '';
      statusMsg.style.display = 'none';
      return;
    }

    statusMsg.textContent = text;
    statusMsg.className = `form-status-msg is-${type}`;
    statusMsg.style.display = 'block';
  }
});
