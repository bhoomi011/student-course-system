// Login form interactions
(function() {
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const form = document.getElementById('loginForm');
  const submitBtn = document.getElementById('submitBtn');

  if (emailInput) {
    emailInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('typing');
      window.characterSetSpeech && window.characterSetSpeech("Welcome back! 😊");
    });
    emailInput.addEventListener('input', () => {
      if (emailInput.value.includes('@')) {
        window.characterSetState && window.characterSetState('happy');
        window.characterSetSpeech && window.characterSetSpeech("Found you! 🎉");
      }
    });
    emailInput.addEventListener('blur', () => {
      window.characterSetState && window.characterSetState('idle');
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener('focus', () => {
      window.characterSetState && window.characterSetState('password');
      window.characterSetSpeech && window.characterSetSpeech("I won't peek! 🙈");
    });
    passwordInput.addEventListener('blur', () => {
      window.characterSetState && window.characterSetState('idle');
      window.characterSetSpeech && window.characterSetSpeech("All good! Let's go! 💪");
    });
  }

  if (form) {
    form.addEventListener('submit', () => {
      submitBtn.classList.add('loading');
      window.characterSetState && window.characterSetState('happy');
      window.characterSetSpeech && window.characterSetSpeech("Logging you in! 🚀");
    });
  }

  // Auto-focus idle anim
  setTimeout(() => {
    window.characterSetState && window.characterSetState('idle');
    window.characterSetSpeech && window.characterSetSpeech("Welcome back! 😊");
  }, 1200);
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
    window.characterSetSpeech && window.characterSetSpeech("I won't peek! 🙈");
  }
}
