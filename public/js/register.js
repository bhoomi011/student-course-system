// Register form interactions
(function() {
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const form = document.getElementById('registerForm');
  const submitBtn = document.getElementById('submitBtn');

  const speeches = {
    idle: "Hey there! Ready to join? 👋",
    name: "Nice to meet you! 😊",
    email: "Your email looks great! ✉️",
    phone: "Got your number! 📱",
    password: "Shh, I'm not looking! 🙈",
    confirm: "Almost there! 🎯",
    valid: "You're all set! Let's go! 🚀",
    error: "Oops, check your details! 😅"
  };

  if (nameInput) {
    nameInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('typing');
      window.characterSetSpeech && window.characterSetSpeech(speeches.name);
    });
    nameInput.addEventListener('input', () => {
      if (nameInput.value.length > 2) {
        window.characterSetState && window.characterSetState('happy');
        window.characterSetSpeech && window.characterSetSpeech(`Hi ${nameInput.value.split(' ')[0]}! 👋`);
      }
    });
  }

  if (emailInput) {
    emailInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('typing');
      window.characterSetSpeech && window.characterSetSpeech(speeches.email);
    });
  }

  if (phoneInput) {
    phoneInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('typing');
      window.characterSetSpeech && window.characterSetSpeech(speeches.phone);
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('password');
      window.characterSetSpeech && window.characterSetSpeech(speeches.password);
    });
    passwordInput.addEventListener('blur', () => {
      window.characterSetState && window.characterSetState('idle');
      window.characterSetSpeech && window.characterSetSpeech(speeches.idle);
    });
  }

  if (confirmPasswordInput) {
    confirmPasswordInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('password');
      window.characterSetSpeech && window.characterSetSpeech(speeches.confirm);
    });
    confirmPasswordInput.addEventListener('input', () => {
      if (confirmPasswordInput.value === passwordInput.value && confirmPasswordInput.value.length > 0) {
        window.characterSetState && window.characterSetState('happy');
        window.characterSetSpeech && window.characterSetSpeech(speeches.valid);
      }
    });
    confirmPasswordInput.addEventListener('blur', () => {
      window.characterSetState && window.characterSetState('idle');
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      submitBtn.classList.add('loading');
      window.characterSetState && window.characterSetState('happy');
      window.characterSetSpeech && window.characterSetSpeech("Submitting! 🚀");
    });
  }

  // Input validation styling
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      if (input.value.trim()) {
        input.style.borderColor = '#43A047';
        input.style.background = '#f0fff4';
      }
    });
    input.addEventListener('focus', () => {
      input.style.borderColor = '';
      input.style.background = '';
    });
  });
})();

function togglePass(id) {
  const input = document.getElementById(id);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  if (isPassword) {
    window.characterSetState && window.characterSetState('idle');
    window.characterSetSpeech && window.characterSetSpeech("I can look now? 👀");
  } else {
    window.characterSetState && window.characterSetState('password');
    window.characterSetSpeech && window.characterSetSpeech("Shh, I'm not looking! 🙈");
  }
}
