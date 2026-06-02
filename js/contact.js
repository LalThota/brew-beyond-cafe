(function() {
    if (typeof emailjs !== 'undefined') {
        // Replace with your actual EmailJS Public Key
        emailjs.init("YOUR_PUBLIC_KEY");
    } else {
        console.warn("EmailJS library is not loaded. Form will operate in simulation mode.");
    }
})();

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const btn = this.querySelector('button');
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        if (typeof emailjs !== 'undefined') {
            // These IDs should be replaced with your actual Service and Template IDs from EmailJS
            const serviceID = 'default_service';
            const templateID = 'template_id';

            emailjs.sendForm(serviceID, templateID, this)
                .then(() => {
                    btn.textContent = originalText;
                    btn.disabled = false;
                    showToast('Message sent successfully!');
                    this.reset();
                }, (err) => {
                    btn.textContent = originalText;
                    btn.disabled = false;
                    showToast('Failed to send message. Please try again.');
                    console.error('EmailJS Error:', err);
                });
        } else {
            // Fallback simulation mode if EmailJS is blocked or offline
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
                showToast('Reservation request sent successfully (Demo)!');
                this.reset();
            }, 1200);
        }
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.textContent = message;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}
