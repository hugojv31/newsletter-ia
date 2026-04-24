(function () {
  'use strict';

  const form = document.getElementById('subscribe-form');
  const submitBtn = document.getElementById('submit-btn');
  const serverError = document.getElementById('server-error');
  const formView = document.getElementById('form-view');
  const successView = document.getElementById('success-view');
  const successMessage = document.getElementById('success-message');

  const fields = {
    firstName: {
      el: document.getElementById('firstName'),
      errorEl: document.getElementById('error-firstName'),
      validate(val) {
        if (!val) return 'Le prénom est obligatoire.';
        if (val.length < 2) return 'Au moins 2 caractères.';
        return null;
      },
    },
    lastName: {
      el: document.getElementById('lastName'),
      errorEl: document.getElementById('error-lastName'),
      validate(val) {
        if (!val) return 'Le nom est obligatoire.';
        if (val.length < 2) return 'Au moins 2 caractères.';
        return null;
      },
    },
    email: {
      el: document.getElementById('email'),
      errorEl: document.getElementById('error-email'),
      validate(val) {
        if (!val) return "L'adresse email est obligatoire.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Adresse email invalide.';
        return null;
      },
    },
  };

  function setFieldError(key, message) {
    const { el, errorEl } = fields[key];
    errorEl.textContent = message || '';
    if (message) {
      el.classList.add('is-invalid');
    } else {
      el.classList.remove('is-invalid');
    }
  }

  function validateAll() {
    let valid = true;
    for (const [key, field] of Object.entries(fields)) {
      const error = field.validate(field.el.value.trim());
      setFieldError(key, error);
      if (error) valid = false;
    }
    return valid;
  }

  function showServerError(message) {
    serverError.textContent = message;
    serverError.classList.add('visible');
  }

  function hideServerError() {
    serverError.textContent = '';
    serverError.classList.remove('visible');
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('loading', loading);
  }

  function showSuccess(firstName) {
    formView.hidden = true;
    successView.hidden = false;
    successMessage.textContent = `Merci ${firstName} ! Votre inscription a bien été enregistrée.`;
    successView.style.animation = 'fadeUp 0.5s ease both';
  }

  // Live validation on blur
  for (const [key, field] of Object.entries(fields)) {
    field.el.addEventListener('blur', () => {
      const error = field.validate(field.el.value.trim());
      setFieldError(key, error);
    });

    field.el.addEventListener('input', () => {
      if (field.el.classList.contains('is-invalid')) {
        const error = field.validate(field.el.value.trim());
        setFieldError(key, error);
      }
      hideServerError();
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideServerError();

    if (!validateAll()) return;

    setLoading(true);

    const payload = {
      firstName: fields.firstName.el.value.trim(),
      lastName: fields.lastName.el.value.trim(),
      email: fields.email.el.value.trim(),
    };

    try {
      const res = await fetch('/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        showSuccess(payload.firstName);
      } else {
        showServerError(data.error || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } catch {
      showServerError('Impossible de contacter le serveur. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  });
})();
