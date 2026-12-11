
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  /* =========================================
     1. LOADING SCREEN - MINIMUM 3.5 SECONDS
  ========================================= */

  const preloader = $("#preloader");
  const progressBar = $("#loader-progress");
  const percentText = $("#loader-percent");
  const statusText = $("#loader-status");

  const minimumLoadingTime = 3500;
  const loadingStarted = Date.now();

  let pageIsReady = document.readyState === "complete";
  let loadingComplete = false;
  let progress = 0;

  const loadingMessages = [
    "Initializing portfolio",
    "Preparing your experience",
    "Loading interactive components",
    "Preparing project showcase",
    "Almost ready"
  ];

  function updateLoader() {
    if (progressBar) progressBar.style.width = `${progress}%`;
    if (percentText) percentText.textContent = `${progress}%`;

    if (statusText) {
      const index = Math.min(
        Math.floor(progress / 20),
        loadingMessages.length - 1
      );
      statusText.textContent = loadingMessages[index];
    }
  }

  const loadingInterval = setInterval(() => {
    if (loadingComplete || progress >= 90) return;

    progress = Math.min(90, progress + 2);
    updateLoader();
  }, 65);

  function finishLoading() {
    if (!pageIsReady || loadingComplete) return;

    loadingComplete = true;

    const elapsed = Date.now() - loadingStarted;
    const remaining = Math.max(0, minimumLoadingTime - elapsed);

    setTimeout(() => {
      clearInterval(loadingInterval);

      progress = 100;
      updateLoader();

      if (statusText) {
        statusText.textContent = "Welcome to my portfolio";
      }

      setTimeout(() => {
        preloader?.classList.add("hide");
        document.body.classList.remove("loading");
      }, 350);
    }, remaining);
  }

  window.addEventListener("load", () => {
    pageIsReady = true;
    finishLoading();
  }, { once: true });

  // Fallback for unusually slow external resources.
  setTimeout(() => {
    if (!pageIsReady) {
      pageIsReady = true;
      finishLoading();
    }
  }, 12000);

  updateLoader();

  if (pageIsReady) finishLoading();


  /* =========================================
     2. LIGHT AND DARK THEME
  ========================================= */

  const themeToggle = $("#theme-toggle");
  const themeIcon = $("#theme-icon");

  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("suzan-theme") || "light";
  } catch (error) {
    savedTheme = "light";
  }

  let radarChart = null;

  function updateRadarTheme() {
    if (!radarChart) return;

    const dark = document.documentElement.dataset.theme === "dark";
    const labelColor = dark ? "#d6d3ee" : "#59617b";
    const gridColor = dark
      ? "rgba(190,180,255,.16)"
      : "rgba(105,95,160,.15)";

    radarChart.options.scales.r.pointLabels.color = labelColor;
    radarChart.options.scales.r.grid.color = gridColor;
    radarChart.options.scales.r.angleLines.color = gridColor;
    radarChart.options.scales.r.ticks.color = labelColor;
    radarChart.update();
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;

    if (themeIcon) {
      themeIcon.className = theme === "dark"
        ? "fa-solid fa-sun"
        : "fa-solid fa-moon";
    }

    themeToggle?.setAttribute(
      "aria-label",
      theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme"
    );

    try {
      localStorage.setItem("suzan-theme", theme);
    } catch (error) {
      // Theme still works for this page if storage is unavailable.
    }

    updateRadarTheme();
  }

  applyTheme(savedTheme === "dark" ? "dark" : "light");

  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    applyTheme(current === "dark" ? "light" : "dark");
  });


  /* =========================================
     3. HERO ROLE TYPING ANIMATION
  ========================================= */

  const typedRole = $("#typed-role");

  const roles = [
    "AI/ML Developer",
    "Python Developer",
    "AI/ML Intern"
  ];

  let roleIndex = 0;
  let characterIndex = 0;
  let deleting = false;

  function typeRole() {
    if (!typedRole) return;

    const currentRole = roles[roleIndex];

    if (!deleting) {
      characterIndex++;
      typedRole.textContent = currentRole.substring(0, characterIndex);

      if (characterIndex >= currentRole.length) {
        deleting = true;
        setTimeout(typeRole, 1500);
        return;
      }
    } else {
      characterIndex--;
      typedRole.textContent = currentRole.substring(0, characterIndex);

      if (characterIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }

    setTimeout(typeRole, deleting ? 45 : 85);
  }

  if (typedRole) typeRole();


  /* =========================================
     4. MOBILE NAVIGATION
  ========================================= */

  const menuToggle = $("#menu-toggle");
  const navLinks = $("#nav-links");

  menuToggle?.addEventListener("click", () => {
    navLinks?.classList.toggle("open");

    const icon = $("i", menuToggle);

    if (icon) {
      icon.className = navLinks?.classList.contains("open")
        ? "fa-solid fa-xmark"
        : "fa-solid fa-bars";
    }
  });

  $$(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      navLinks?.classList.remove("open");

      const icon = $("i", menuToggle || document);
      if (icon) icon.className = "fa-solid fa-bars";
    });
  });


  /* =========================================
     5. FOOTER, HEADER AND BACK TO TOP
  ========================================= */

  const yearElement = $("#current-year");
  const header = $("#site-header");
  const backToTop = $("#back-to-top");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  const sections = $$("main section[id]");
  const navigationLinks = $$(".nav-link");

  function updateActiveNavigation() {
    let activeId = "home";

    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 160) {
        activeId = section.id;
      }
    });

    navigationLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${activeId}`
      );
    });
  }

  function handleScroll() {
    const position = window.scrollY;

    header?.classList.toggle("scrolled", position > 30);
    backToTop?.classList.toggle("show", position > 450);

    updateActiveNavigation();
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });


  /* =========================================
     6. SAFE SCROLL REVEAL
     Content is never hidden by default.
  ========================================= */

  const revealElements = $$(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.animate(
          [
            { opacity: 0.65, transform: "translateY(12px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          {
            duration: 550,
            easing: "ease-out"
          }
        );

        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  }


  /* =========================================
     7. SKILLS RADAR CHART
  ========================================= */

  const radarCanvas = $("#skillsRadar");

  if (radarCanvas && window.Chart) {
    const dark = document.documentElement.dataset.theme === "dark";
    const labelColor = dark ? "#d6d3ee" : "#59617b";
    const gridColor = dark
      ? "rgba(190,180,255,.16)"
      : "rgba(105,95,160,.15)";

    radarChart = new Chart(radarCanvas, {
      type: "radar",

      data: {
        labels: [
          "Python",
          "Web",
          "AI / ML",
          "Backend",
          "Database",
          "Tools"
        ],

        datasets: [{
          label: "Illustrative skill overview",
          data: [80, 65, 60, 75, 65, 70],
          fill: true,
          backgroundColor: "rgba(126,91,230,.18)",
          borderColor: "#8060e8",
          borderWidth: 2,
          pointBackgroundColor: "#39b7d8",
          pointBorderColor: "#ffffff",
          pointRadius: 4
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: true,

        plugins: {
          legend: { display: false }
        },

        scales: {
          r: {
            min: 0,
            max: 100,

            ticks: {
              display: false,
              stepSize: 20
            },

            pointLabels: {
              color: labelColor,
              font: {
                family: "Inter",
                size: 10,
                weight: "600"
              }
            },

            grid: { color: gridColor },
            angleLines: { color: gridColor }
          }
        }
      }
    });
  }


  /* =========================================
     8. INTERACTIVE TERMINAL
  ========================================= */

  const terminalForm = $("#terminal-form");
  const terminalInput = $("#terminal-input");
  const terminalOutput = $("#terminal-output");
  const terminalClear = $("#terminal-clear");

  function terminalPrint(message, className = "") {
    if (!terminalOutput) return;

    const line = document.createElement("p");
    line.textContent = message;

    if (className) line.className = className;

    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function runTerminalCommand(rawCommand) {
    if (!terminalOutput) return;

    const command = rawCommand.trim().toLowerCase();
    if (!command) return;

    terminalPrint(`visitor@portfolio ~ $ ${rawCommand}`);

    const commands = {
      help: () => {
        terminalPrint("Available commands:");
        terminalPrint("about       - Learn about Suzan");
        terminalPrint("skills      - View technical skills");
        terminalPrint("projects    - View portfolio projects");
        terminalPrint("experience  - View internship experience");
        terminalPrint("education   - View education");
        terminalPrint("contact     - Display contact details");
        terminalPrint("github      - Open GitHub profile");
        terminalPrint("linkedin    - Open LinkedIn profile");
        terminalPrint("date        - Show current date");
        terminalPrint("clear       - Clear terminal");
      },

      about: () => {
        terminalPrint("Suzan Ajmeri is a BCA (Honours) student interested in Python, AI/ML and backend development.");
      },

      skills: () => {
        terminalPrint("Programming: Python, JavaScript, SQL");
        terminalPrint("AI/ML: Scikit-learn, NLP, TF-IDF, Text Classification");
        terminalPrint("Backend: Flask, FastAPI, REST APIs");
        terminalPrint("Data: Pandas, NumPy, SQLite, MySQL");
        terminalPrint("Web: HTML, CSS, JavaScript");
      },

      projects: () => {
        terminalPrint("01. Fake News Detection System - Python, NLP, TF-IDF");
        terminalPrint("02. AI Tech Career Copilot - Flask, JavaScript, REST APIs");
        terminalPrint("03. AutoAudit-AI - FastAPI, React, SQLite");
        terminalPrint("See the Projects section for live links.");
      },

      experience: () => {
        terminalPrint("AI/ML Intern - Jinarth Infotech");
        terminalPrint("28 September 2026 to 06 November 2026");
        terminalPrint("Worked on invoice auditing, GST validation and backend integration.");
      },

      education: () => {
        terminalPrint("BCA (Honours)");
        terminalPrint("Shree P M Patel College of Computer Science & Technology, Anand");
        terminalPrint("Sardar Patel University | 2023 - 2027");
      },

      contact: () => {
        terminalPrint("Email: suzanajmeri986@gmail.com");
        terminalPrint("GitHub: github.com/suzanajmeri");
        terminalPrint("LinkedIn: linkedin.com/in/suzanajmeri");
      },

      date: () => {
        terminalPrint(new Date().toLocaleString());
      },

      github: () => {
        window.open("https://github.com/suzanajmeri", "_blank", "noopener");
        terminalPrint("Opening GitHub profile...");
      },

      linkedin: () => {
        window.open("https://linkedin.com/in/suzanajmeri", "_blank", "noopener");
        terminalPrint("Opening LinkedIn profile...");
      },

      clear: () => {
        terminalOutput.innerHTML = "";
      }
    };

    if (commands[command]) {
      commands[command]();
    } else {
      terminalPrint(`Command not found: ${command}. Type "help" to see available commands.`);
    }
  }

  terminalForm?.addEventListener("submit", event => {
    event.preventDefault();

    const command = terminalInput?.value || "";
    runTerminalCommand(command);

    if (terminalInput) {
      terminalInput.value = "";
      terminalInput.focus();
    }
  });

  terminalClear?.addEventListener("click", () => {
    if (!terminalOutput) return;

    terminalOutput.innerHTML = "";
    terminalPrint("Terminal cleared. Type help to begin.");
  });

  $$(".terminal-shortcuts button").forEach(button => {
    button.addEventListener("click", () => {
      const command = button.dataset.command;
      if (command) runTerminalCommand(command);
    });
  });


  /* =========================================
     9. 3D EFFECT ON EVERY PROJECT CARD
  ========================================= */

  $$(".project-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;

      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 7;
      const rotateX = ((rect.height / 2 - y) / (rect.height / 2)) * 7;

      card.style.transform =
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    function resetCard() {
      card.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
    }

    card.addEventListener("pointerleave", resetCard);
    card.addEventListener("pointerup", resetCard);
    card.addEventListener("pointercancel", resetCard);
  });


  /* =========================================
     10. PORTFOLIO ASSISTANT
     Local portfolio knowledge base
  ========================================= */

  const assistantButton = $("#assistant-button");
  const assistantWindow = $("#assistant-window");
  const assistantClose = $("#assistant-close");
  const assistantForm = $("#assistant-form");
  const assistantInput = $("#assistant-input");
  const assistantMessages = $("#assistant-messages");

  let assistantBusy = false;

  assistantButton?.addEventListener("click", () => {
    assistantWindow?.classList.toggle("open");

    if (assistantWindow?.classList.contains("open")) {
      assistantInput?.focus();
    }
  });

  assistantClose?.addEventListener("click", () => {
    assistantWindow?.classList.remove("open");
  });

  function addMessage(message, sender) {
    if (!assistantMessages) return null;

    const wrapper = document.createElement("div");
    wrapper.className = `chat-message ${sender === "user" ? "user-message" : "assistant-message"}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.innerHTML = sender === "user"
      ? '<i class="fa-solid fa-user"></i>'
      : '<i class="fa-solid fa-robot"></i>';

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message;

    wrapper.append(avatar, bubble);
    assistantMessages.appendChild(wrapper);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;

    return bubble;
  }

  function showTypingIndicator() {
    const wrapper = document.createElement("div");
    wrapper.className = "chat-message assistant-message";
    wrapper.id = "assistant-typing";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.innerHTML = '<i class="fa-solid fa-robot"></i>';

    const dots = document.createElement("div");
    dots.className = "typing-indicator";

    for (let i = 0; i < 3; i++) {
      const dot = document.createElement("span");
      dots.appendChild(dot);
    }

    wrapper.append(avatar, dots);
    assistantMessages?.appendChild(wrapper);

    if (assistantMessages) {
      assistantMessages.scrollTop = assistantMessages.scrollHeight;
    }
  }

  function getAssistantAnswer(question) {
    const q = question.toLowerCase().trim();

    if (!q) {
      return "Please enter a question. I can help you explore Suzan's portfolio.";
    }

    if (/\b(hi|hello|hey|good morning|good evening)\b/.test(q)) {
      return "Hello! Welcome to Suzan Ajmeri's portfolio. I'm here to explain her background, technical skills, projects, internship and education. What would you like to know?";
    }

    if (/who is suzan|about suzan|introduce|tell me about|about her|about you/.test(q)) {
      return "Suzan Ajmeri is a BCA (Honours) student at Shree P M Patel College of Computer Science & Technology, Anand. She has practical exposure to Python, Machine Learning, NLP, backend development and web technologies. Her projects include Fake News Detection, AI Tech Career Copilot and AutoAudit-AI.";
    }

    if (/fake news|news detection|tf.?idf|logistic regression/.test(q)) {
      return "Fake News Detection System is a machine learning project built with Python. It processes news text, applies text preprocessing and TF-IDF feature extraction, and uses Logistic Regression to classify the input as likely authentic or fake. The project uses Streamlit for its interface. Live demo: https://fake-news-detection-system-q1x1.onrender.com/";
    }

    if (/techpilot|career copilot|career guidance|career recommendation/.test(q)) {
      return "AI Tech Career Copilot (TechPilot) is a career guidance application built using Python, Flask, JavaScript and REST APIs. It helps users explore technology career paths, receive career recommendations and follow learning roadmaps. Live demo: https://techpilot-ai-vhm3.onrender.com";
    }

    if (/auto.?audit|invoice|gstin|gst validation|duplicate invoice/.test(q)) {
      return "AutoAudit-AI is an invoice auditing and compliance platform developed using Python, FastAPI, React, TypeScript and SQLite. Its features include invoice processing, GSTIN validation, duplicate invoice detection and audit record management. It was developed as part of Suzan's AI/ML internship work. Live frontend: https://autoaudit-ai-frontend.onrender.com";
    }

    if (/project|projects|portfolio work|what has she built/.test(q)) {
      return "Suzan has three featured projects:\n\n1. Fake News Detection System - Python, NLP, TF-IDF and Logistic Regression.\n2. AI Tech Career Copilot - Python, Flask, JavaScript and REST APIs.\n3. AutoAudit-AI - Python, FastAPI, React and SQLite.\n\nYou can open their live demos from the Projects section.";
    }

    if (/skill|technology|tech stack|programming language/.test(q)) {
      return "Suzan's technical toolkit includes:\n\nProgramming: Python, JavaScript and SQL.\nWeb: HTML and CSS.\nFrameworks: Flask and FastAPI.\nMachine Learning: Scikit-learn, NLP, TF-IDF and text classification.\nData: Pandas and NumPy.\nDatabases: SQLite and MySQL.\nTools: Git, GitHub, VS Code and PyCharm.";
    }

    if (/python/.test(q)) {
      return "Python is Suzan's primary programming language. She has used it for machine learning, NLP, text classification, backend development, invoice processing and API development. Her project stack includes Flask, FastAPI, Pandas, NumPy and Scikit-learn.";
    }

    if (/machine learning|ml|nlp|artificial intelligence|ai knowledge/.test(q)) {
      return "Suzan has practical exposure to Machine Learning fundamentals, Natural Language Processing, text preprocessing, TF-IDF feature extraction, Logistic Regression and text classification. These concepts were used in her Fake News Detection project.";
    }

    if (/intern|jinarth|work experience|experience/.test(q)) {
      return "Suzan completed an AI/ML internship at Jinarth Infotech from 28 September 2026 to 6 November 2026. She worked on AutoAudit-AI, including invoice processing, GST validation, duplicate detection, SQLite integration and frontend/backend API integration.";
    }

    if (/education|college|university|degree|bca/.test(q)) {
      return "Suzan is pursuing BCA (Honours) at Shree P M Patel College of Computer Science & Technology, Anand, affiliated with Sardar Patel University. Her expected completion is May 2027.";
    }

    if (/resume|cv/.test(q)) {
      return "You can use the Download Resume button in the Home section. The PDF should be saved in your project folder at assets/resume/Suzan_Ajmeri_Resume.pdf.";
    }

    if (/contact|email|reach|phone/.test(q)) {
      return "You can contact Suzan by email at suzanajmeri986@gmail.com. Her LinkedIn profile is linkedin.com/in/suzanajmeri and her GitHub profile is github.com/suzanajmeri.";
    }

    if (/github|repository|source code/.test(q)) {
      return "Suzan's GitHub profile is https://github.com/suzanajmeri. The project repositories include TechPilot-AI and AutoAudit-AI.";
    }

    if (/linkedin/.test(q)) {
      return "You can connect with Suzan on LinkedIn: https://linkedin.com/in/suzanajmeri";
    }

    if (/location|where is she|city/.test(q)) {
      return "The portfolio lists Anand, Gujarat as Suzan's location.";
    }

    if (/hire|job|opportunity|available|recruit/.test(q)) {
      return "Suzan is interested in Python development, AI/ML and backend development opportunities. You can contact her at suzanajmeri986@gmail.com to discuss an opportunity.";
    }

    if (/thank|thanks/.test(q)) {
      return "You're welcome! Feel free to ask me about another project, skill or experience.";
    }

    if (/help|what can you do|what can i ask/.test(q)) {
      return "You can ask me questions such as:\n\n• Tell me about Suzan.\n• Explain the Fake News Detection project.\n• What is AutoAudit-AI?\n• Which Python technologies does she use?\n• Tell me about her internship.\n• How can I contact her?";
    }

    return "I don't have enough information in Suzan's portfolio to answer that accurately. Try asking about her projects, Python skills, AI/ML experience, internship, education or contact details.";
  }

  function typeAssistantAnswer(bubble, answer) {
    return new Promise(resolve => {
      let index = 0;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) {
        bubble.textContent = answer;
        resolve();
        return;
      }

      const step = () => {
        index = Math.min(index + 3, answer.length);
        bubble.textContent = answer.substring(0, index);

        if (assistantMessages) {
          assistantMessages.scrollTop = assistantMessages.scrollHeight;
        }

        if (index < answer.length) {
          setTimeout(step, 13);
        } else {
          resolve();
        }
      };

      step();
    });
  }

  async function sendAssistantMessage(message) {
    const cleanMessage = message.trim();

    if (!cleanMessage || assistantBusy || !assistantMessages) return;

    assistantBusy = true;

    addMessage(cleanMessage, "user");

    if (assistantInput) {
      assistantInput.value = "";
      assistantInput.disabled = true;
    }

    $$(".assistant-suggestions button").forEach(button => {
      button.disabled = true;
    });

    showTypingIndicator();

    // Short thinking pause before the response starts.
    await new Promise(resolve => setTimeout(resolve, 650));

    $("#assistant-typing")?.remove();

    const answer = getAssistantAnswer(cleanMessage);
    const bubble = addMessage("", "assistant");

    if (bubble) {
      await typeAssistantAnswer(bubble, answer);
    }

    assistantBusy = false;

    if (assistantInput) {
      assistantInput.disabled = false;
      assistantInput.focus();
    }

    $$(".assistant-suggestions button").forEach(button => {
      button.disabled = false;
    });
  }

  assistantForm?.addEventListener("submit", event => {
    event.preventDefault();

    if (assistantInput) {
      sendAssistantMessage(assistantInput.value);
    }
  });

  $$(".assistant-suggestions button").forEach(button => {
    button.addEventListener("click", () => {
      const question = button.dataset.question || button.textContent;
      sendAssistantMessage(question);
    });
  });


  /* =========================================
     11. INITIALIZATION
  ========================================= */

  console.log(
    "%cSuzan Ajmeri Portfolio Loaded Successfully",
    "color:#8060e8;font-size:15px;font-weight:bold;"
  );
});
