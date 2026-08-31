document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initReveal();
  initCopyButtons();
  initContactForm();
  initBackToTop();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

function initTheme() {
  const toggle = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const saved = localStorage.getItem("akilesh_theme") || "dark";

  applyTheme(saved);

  if (toggle) {
    toggle.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme;
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("akilesh_theme", theme);

    if (icon) {
      icon.textContent = theme === "dark" ? "☀" : "☾";
    }
  }
}

function initNavigation() {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");
  const linksContainer = document.getElementById("navLinks");
  const links = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 30);
  });

  if (toggle && linksContainer) {
    toggle.addEventListener("click", () => {
      const open = linksContainer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });

    links.forEach(link => {
      link.addEventListener("click", () => {
        linksContainer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    }, { threshold: 0.35 });

    sections.forEach(section => observer.observe(section));
  }
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(item => item.classList.add("in-view"));
    return;
  }

  if (!("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  items.forEach(item => observer.observe(item));
}

function initCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy;
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast("Phone number copied!");
      } catch {
        showToast("Unable to copy automatically.");
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  if (!form) return;

  const WEB3FORMS_ACCESS_KEY = "618cfcd3-c2b6-4160-8f57-4b7793fe7667";

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const nameInput = document.getElementById("formName");
    const emailInput = document.getElementById("formEmail");
    const messageInput = document.getElementById("formMessage");

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const message = messageInput ? messageInput.value.trim() : "";

    if (!name || !email || !message) {
      showToast("Please fill in all fields.");
      return;
    }

    const originalBtnText = submitBtn ? submitBtn.innerHTML : "Send Message";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `Sending... <span class="spinner" aria-hidden="true">⏳</span>`;
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: name,
          email: email,
          message: message,
          from_name: name,
          subject: `Portfolio Contact from ${name}`
        })
      });

      const data = await response.json();

      if (response.status === 200 && data.success) {
        showToast("Message sent successfully! Thank you.");
        form.reset();
      } else {
        showToast(data.message || "Failed to send message. Please try again.");
      }
    } catch (err) {
      showToast("Network error. Please try again or email directly.");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    }
  });
}

function initBackToTop() {
  const button = document.getElementById("backToTop");
  if (!button) return;

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

let toastTimer;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}