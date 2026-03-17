// Dashboard interactivity
(function() {
  // Set current date
  const dateEl = document.getElementById('currentDate');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  // Auto-dismiss toast
  const toast = document.getElementById('toastMsg');
  if (toast) {
    setTimeout(() => {
      toast.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-8px)';
      setTimeout(() => toast.remove(), 500);
    }, 4000);
  }

  // Sidebar hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.querySelector('.sidebar');
  if (hamburger && sidebar) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !hamburger.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  // Course search filter
  const searchInput = document.getElementById('courseSearch');
  const coursesGrid = document.getElementById('coursesGrid');
  if (searchInput && coursesGrid) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const cards = coursesGrid.querySelectorAll('.course-card');
      cards.forEach(card => {
        const name = card.dataset.name || '';
        const instructor = card.dataset.instructor || '';
        const match = !q || name.includes(q) || instructor.includes(q);
        card.style.display = match ? '' : 'none';
        if (match) {
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = '';
        }
      });
    });
  }

  // Smooth scroll for nav links
  document.querySelectorAll('.nav-item[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = link.dataset.section;
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      // Update active state
      document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      // Close sidebar on mobile
      if (sidebar) sidebar.classList.remove('open');
    });
  });

  // Animate capacity bars on load
  const bars = document.querySelectorAll('.capacity-fill');
  bars.forEach((bar, i) => {
    const targetW = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => {
      bar.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
      bar.style.width = targetW;
    }, 300 + i * 80);
  });

  // Animate stat values (count up)
  const statValues = document.querySelectorAll('.stat-value');
  statValues.forEach(el => {
    const target = parseInt(el.textContent, 10);
    if (isNaN(target) || target === 0) return;
    el.textContent = '0';
    let current = 0;
    const step = Math.ceil(target / 25);
    const interval = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(interval);
    }, 40);
  });

  // Stagger course cards animation
  const courseCards = document.querySelectorAll('.course-card');
  courseCards.forEach((card, i) => {
    card.style.animationDelay = `${i * 0.06}s`;
  });

})();
