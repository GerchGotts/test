(function () {
  "use strict";

  // ===== Текущий год в футере =====
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }/

  // ===== Тема (тёмная/светлая) =====
  var THEME_KEY = "gap-theme";
  var themeToggle = document.querySelector("[data-theme-toggle]");

  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
      if (themeToggle) themeToggle.textContent = "☀";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeToggle) themeToggle.textContent = "☾";
    }
  }

  var STORE = (function () {
    try {
      var s = window["local" + "Storage"];
      return s ? s : null;
    } catch (e) {
      return null;
    }
  })();

  function storeGet(key) {
    try {
      return STORE ? STORE.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function storeSet(key, val) {
    try {
      if (STORE) STORE.setItem(key, val);
    } catch (e) {}
  }

  var savedTheme = storeGet(THEME_KEY);
  if (!savedTheme) {
    savedTheme = "dark";
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current =
        document.documentElement.getAttribute("data-theme") === "light"
          ? "dark"
          : "light";
      applyTheme(current);
      storeSet(THEME_KEY, current);
    });
  }

  // ===== Мобильное меню =====
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  function closeNav() {
    if (!nav) return;
    nav.setAttribute("data-open", "false");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", String(!isOpen));
      navToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    // Закрытие по клику на ссылку (моб.)
    nav.addEventListener("click", function (e) {
      if (e.target && e.target.closest(".nav__link")) {
        closeNav();
      }
    });

    // Закрытие по Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  // ===== Копирование IP =====
  var copyBtn = document.getElementById("copyIp");
  var ipValue = document.getElementById("ipValue");
  var toast = document.getElementById("copyToast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg || "IP скопирован";
    toast.classList.add("is-visible");
    setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 1800);
  }

  if (copyBtn && ipValue) {
    copyBtn.addEventListener("click", function () {
      var ip = ipValue.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ip).then(
          function () {
            showToast("IP скопирован: " + ip);
          },
          function () {
            fallbackCopy(ip);
          }
        );
      } else {
        fallbackCopy(ip);
      }
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("IP скопирован: " + text);
    } catch (e) {
      showToast("Скопируй вручную: " + text);
    }
    document.body.removeChild(ta);
  }
(function () {
  "use strict";

  const canvas = document.getElementById("voidEyesCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  // Отслеживание курсора
  let mouse = { x: w / 2, y: h / 2 };
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Класс одной пары жутких вертикальных глаз из темноты
  class CreepyEyePair {
    constructor() {
      this.reset();
    }

    reset() {
      // Случайное положение по краям или в темноте экрана
      this.x = Math.random() * (w - 200) + 100;
      this.y = Math.random() * (h - 200) + 100;

      // Размер глаз (вертикально вытянутые, как на референсе)
      this.rx = 12 + Math.random() * 10; // полуширина
      this.ry = this.rx * (1.7 + Math.random() * 0.5); // полувысота (вытянутость)
      this.distance = this.rx * (2.2 + Math.random() * 0.8); // расстояние между глазами

      // Жизненный цикл появления и исчезновения
      this.alpha = 0;
      this.maxAlpha = 0.5 + Math.random() * 0.45; // прозрачность
      this.state = "fade-in"; // 'fade-in', 'watching', 'fade-out'
      this.watchDuration = 120 + Math.random() * 240; // кадров наблюдения (2-5 сек)
      this.timer = 0;
      this.fadeSpeed = 0.008 + Math.random() * 0.015;

      // Редкое судорожное дрожание (глитч-нерв)
      this.jitterX = 0;
      this.jitterY = 0;
    }

    update() {
      if (this.state === "fade-in") {
        this.alpha += this.fadeSpeed;
        if (this.alpha >= this.maxAlpha) {
          this.alpha = this.maxAlpha;
          this.state = "watching";
        }
      } else if (this.state === "watching") {
        this.timer++;
        // Случайный микродрожь от взгляда
        if (Math.random() < 0.08) {
          this.jitterX = (Math.random() - 0.5) * 3;
          this.jitterY = (Math.random() - 0.5) * 3;
        } else {
          this.jitterX = 0;
          this.jitterY = 0;
        }

        if (this.timer >= this.watchDuration) {
          this.state = "fade-out";
        }
      } else if (this.state === "fade-out") {
        this.alpha -= this.fadeSpeed * 1.5;
        if (this.alpha <= 0) {
          this.reset();
        }
      }
    }

    drawSingleEye(centerX, centerY) {
      ctx.save();
      ctx.translate(centerX + this.jitterX, centerY + this.jitterY);

      // 1. Черная обводка/впадина вокруг глаза
      ctx.beginPath();
      ctx.ellipse(0, 0, this.rx + 4, this.ry + 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 0, 0, ${this.alpha * 0.9})`;
      ctx.fill();

      // 2. Внешнее тусклое свечение вокруг белка
      ctx.shadowColor = `rgba(255, 255, 255, ${this.alpha * 0.4})`;
      ctx.shadowBlur = 12;

      // 3. Белок глаза (вытянутый вертикальный овал, грязно-белый)
      ctx.beginPath();
      ctx.ellipse(0, 0, this.rx, this.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 235, 230, ${this.alpha})`;
      ctx.fill();
      ctx.shadowBlur = 0; // сброс тени

      // 4. Тонкие красные кровеносные прожилки по краям
      ctx.strokeStyle = `rgba(180, 20, 20, ${this.alpha * 0.5})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-this.rx * 0.8, -this.ry * 0.5);
      ctx.lineTo(-this.rx * 0.3, -this.ry * 0.2);
      ctx.moveTo(this.rx * 0.8, this.ry * 0.4);
      ctx.lineTo(this.rx * 0.3, this.ry * 0.2);
      ctx.stroke();

      // 5. Вычисление слежения зрачка за курсором
      const globalX = centerX + this.jitterX;
      const globalY = centerY + this.jitterY;
      const dx = mouse.x - globalX;
      const dy = mouse.y - globalY;
      const angle = Math.atan2(dy, dx);

      // Ограничение смещения зрачка внутри вытянутого эллипса
      const maxDistX = this.rx * 0.5;
      const maxDistY = this.ry * 0.6;
      const currentDist = Math.hypot(dx, dy);
      const intensity = Math.min(1, currentDist / 120);

      const pupilX = Math.cos(angle) * maxDistX * intensity;
      const pupilY = Math.sin(angle) * maxDistY * intensity;

      // 6. Зрачок (жуткий суженный вертикальный кошачий/демонический срез)
      const pupilWidth = this.rx * 0.28;
      const pupilHeight = this.ry * 0.65;

      ctx.beginPath();
      ctx.ellipse(pupilX, pupilY, pupilWidth, pupilHeight, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(5, 5, 5, ${this.alpha * 0.98})`;
      ctx.fill();

      // 7. Маленький мертвенно-белый блик
      ctx.beginPath();
      ctx.arc(pupilX - 2, pupilY - pupilHeight * 0.25, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha * 0.9})`;
      ctx.fill();

      ctx.restore();
    }

    draw() {
      if (this.alpha <= 0.01) return;
      // Левый глаз и правый глаз
      this.drawSingleEye(this.x - this.distance / 2, this.y);
      this.drawSingleEye(this.x + this.distance / 2, this.y);
    }
  }

  // Создаем пул пар глаз (одновременно в темноте живет от 4 до 7 пар)
  const eyesCount = 6;
  const eyesPool = [];
  for (let i = 0; i < eyesCount; i++) {
    const pair = new CreepyEyePair();
    // Чтобы они не появлялись все разом в первую секунду
    pair.timer = -Math.floor(Math.random() * 300);
    pair.state = "fade-in";
    eyesPool.push(pair);
  }

  // Главный цикл анимации
  function loop() {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < eyesPool.length; i++) {
      eyesPool[i].update();
      eyesPool[i].draw();
    }

    requestAnimationFrame(loop);
  }

  loop();
})();

  // ===== Статус сервера (mcsrvstat / api.mcsrvstat.us) =====
  var statusText = document.getElementById("statusText");
  var statusPlayers = document.getElementById("statusPlayers");
  var statusDot = document.getElementById("statusDot");
  var SERVER_IP = "play.gap-3.ru";

  function setStatusOnline(players, max) {
    if (statusDot) statusDot.classList.remove("status-dot--offline");
    if (statusText) statusText.textContent = "Сервер онлайн";
    if (statusPlayers) {
      statusPlayers.textContent =
        (players != null ? players : "?") +
        (max != null ? " / " + max : "") +
        " игроков";
    }
  }

  function setStatusOffline() {
    if (statusDot) statusDot.classList.add("status-dot--offline");
    if (statusText) statusText.textContent = "Сервер офлайн";
    if (statusPlayers) statusPlayers.textContent = "";
  }

  function checkServerStatus() {
    if (!statusText) return;
    var api = "https://api.mcsrvstat.us/3/" + SERVER_IP;
    fetch(api)
      .then(function (r) {
        if (!r.ok) throw new Error("network");
        return r.json();
      })
      .then(function (data) {
        if (data && data.online) {
          setStatusOnline(
            data.players ? data.players.online : null,
            data.players ? data.players.max : null
          );
        } else {
          setStatusOffline();
        }
      })
      .catch(function () {
        setStatusOffline();
      });
  }

  // Статус только на главной (там есть #statusText)
  if (statusText) {
    checkServerStatus();
    setInterval(checkServerStatus, 60000);
  }
})();
