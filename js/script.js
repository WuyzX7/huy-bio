/* ========================================
   1. PARTICLE BACKGROUND
======================================== */

const canvas = document.getElementById("particles");

if (canvas) {
    const ctx = canvas.getContext("2d");

    if (ctx) {
        let particles = [];
        let width = 0;
        let height = 0;
        let animationId = null;

        const isMobile = window.matchMedia("(max-width: 600px)");
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        function getParticleCount() {
            const area = width * height;
            const count = Math.floor(area / 14000);

            return Math.max(
                25,
                Math.min(count, isMobile.matches ? 45 : 100)
            );
        }

        function createParticles() {
            particles = [];

            for (let i = 0; i < getParticleCount(); i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    size: Math.random() * 1.5 + 0.5,
                    speedX: (Math.random() - 0.5) * 0.4,
                    speedY: (Math.random() - 0.5) * 0.4,
                    opacity: Math.random() * 0.5 + 0.2
                });
            }
        }

        function resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            createParticles();
            drawParticles();
        }

        function drawParticles() {
            ctx.clearRect(0, 0, width, height);

            particles.forEach((particle, index) => {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                // Đảo hướng và giữ hạt bên trong khung hình.
                if (particle.x < 0 || particle.x > width) {
                    particle.speedX *= -1;
                    particle.x = Math.max(0, Math.min(width, particle.x));
                }

                if (particle.y < 0 || particle.y > height) {
                    particle.speedY *= -1;
                    particle.y = Math.max(0, Math.min(height, particle.y));
                }

                ctx.beginPath();
                ctx.arc(
                    particle.x,
                    particle.y,
                    particle.size,
                    0,
                    Math.PI * 2
                );
                ctx.fillStyle = `rgba(190, 170, 255, ${particle.opacity})`;
                ctx.fill();

                for (let j = index + 1; j < particles.length; j++) {
                    const other = particles[j];
                    const dx = particle.x - other.x;
                    const dy = particle.y - other.y;
                    const distance = Math.hypot(dx, dy);
                    const maxDistance = 125;

                    if (distance < maxDistance) {
                        const opacity = (1 - distance / maxDistance) * 0.2;

                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.strokeStyle = `rgba(150, 130, 255, ${opacity})`;
                        ctx.lineWidth = 0.7;
                        ctx.stroke();
                    }
                }
            });
        }

        function animateParticles() {
            animationId = null;

            if (document.hidden || reduceMotion.matches) {
                return;
            }

            drawParticles();
            animationId = requestAnimationFrame(animateParticles);
        }

        function startParticles() {
            if (
                animationId !== null ||
                document.hidden ||
                reduceMotion.matches
            ) {
                return;
            }

            animationId = requestAnimationFrame(animateParticles);
        }

        function stopParticles() {
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        resizeCanvas();

        if (!reduceMotion.matches) {
            startParticles();
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                stopParticles();
            } else {
                startParticles();
            }
        });

        let resizeTimer = null;

window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        startParticles();
    }, 120);
});

        reduceMotion.addEventListener("change", () => {
            if (reduceMotion.matches) {
                stopParticles();
                ctx.clearRect(0, 0, width, height);
            } else {
                resizeCanvas();
                startParticles();
            }
        });

        isMobile.addEventListener("change", () => {
            resizeCanvas();
            startParticles();
        });
    }
}


/* ========================================
   2. MUSIC PLAYER
======================================== */

const music = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");
const musicPlayer = document.querySelector(".music-player");
const musicSeek = document.getElementById("music-seek");
const currentTimeLabel = document.getElementById("music-current-time");
const durationLabel = document.getElementById("music-duration");

if (music && musicButton) {
    let isSeeking = false;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) {
            return "0:00";
        }

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    }

    function updateMusicProgress() {
        if (!musicSeek || !Number.isFinite(music.duration)) {
            return;
        }

        if (!isSeeking) {
            const progress = music.duration > 0
                ? (music.currentTime / music.duration) * 100
                : 0;

            musicSeek.value = String(progress);
        }

        if (currentTimeLabel) {
            currentTimeLabel.textContent = formatTime(music.currentTime);
        }

        if (durationLabel) {
            durationLabel.textContent = formatTime(music.duration);
        }
    }

    function updateMusicState() {
        const isPlaying = !music.paused;

        musicButton.innerHTML = isPlaying
            ? '<span class="play-symbol" aria-hidden="true">Ⅱ</span>'
            : '<span class="play-symbol" aria-hidden="true">▶</span>';

        musicButton.setAttribute(
            "aria-label",
            isPlaying ? "Pause music" : "Play music"
        );

        musicButton.setAttribute(
            "aria-pressed",
            String(isPlaying)
        );

        if (musicPlayer) {
            musicPlayer.classList.toggle("is-playing", isPlaying);
        }
    }

    music.addEventListener("play", updateMusicState);
    music.addEventListener("pause", updateMusicState);
    music.addEventListener("timeupdate", updateMusicProgress);
    music.addEventListener("loadedmetadata", () => {
        if (musicSeek) {
            musicSeek.disabled = !Number.isFinite(music.duration);
        }
        updateMusicProgress();
    });

    music.addEventListener("error", () => {
    console.error("Không thể tải file nhạc. Kiểm tra assets/music.mp3.");

    musicButton.disabled = true;
    musicButton.setAttribute("aria-label", "Music unavailable");

    updateMusicState();
});

music.addEventListener("canplay", () => {
    musicButton.disabled = false;
    updateMusicState();
});

    musicButton.addEventListener("click", async () => {
        if (music.paused) {
            try {
                await music.play();
            } catch (error) {
                console.error("Không thể phát nhạc:", error);
            }
        } else {
            music.pause();
        }
    });

    if (musicSeek) {
        musicSeek.addEventListener("input", () => {
            isSeeking = true;

            if (Number.isFinite(music.duration)) {
                const previewTime = (Number(musicSeek.value) / 100) * music.duration;

                if (currentTimeLabel) {
                    currentTimeLabel.textContent = formatTime(previewTime);
                }
            }
        });

        musicSeek.addEventListener("change", () => {
            if (Number.isFinite(music.duration)) {
                music.currentTime =
                    (Number(musicSeek.value) / 100) * music.duration;
            }

            isSeeking = false;
            updateMusicProgress();
        });
    }

    updateMusicState();
}


/* ========================================
   3. COPY PROFILE URL
======================================== */

const copyButton = document.getElementById("copy-link");
const copyLabel = document.getElementById("copy-label");
const copyFeedback = document.getElementById("copy-feedback");

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }

    // Fallback cho môi trường không hỗ trợ Clipboard API.
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    const copied = document.execCommand("copy");
    temporaryInput.remove();

    if (!copied) {
        throw new Error("Trình duyệt không cho phép sao chép.");
    }
}

let copyTimeout = null;
if (copyButton && copyLabel) {
    copyButton.addEventListener("click", async () => {
        const originalLabel = "Copy link";

        try {
            await copyText(window.location.href);

            copyLabel.textContent = "Copied!";
            copyButton.classList.add("is-copied");

            if (copyFeedback) {
                copyFeedback.textContent = "Đã sao chép liên kết hồ sơ.";
            }
        } catch (error) {
            console.error("Không thể sao chép liên kết:", error);

            copyLabel.textContent = "Copy failed";

            if (copyFeedback) {
                copyFeedback.textContent =
                    "Không thể sao chép. Hãy sao chép đường dẫn trên thanh địa chỉ.";
            }
        }

        window.clearTimeout(copyTimeout);
                copyTimeout = window.setTimeout(() => {
            copyLabel.textContent = originalLabel;
            copyButton.classList.remove("is-copied");
        }, 1800);
    });
}



/* =========================
   REVEAL ANIMATION
========================= */

const revealElements = document.querySelectorAll(".reveal");

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

// Luôn hiển thị nếu không cần hoặc không thể chạy animation
function showAllRevealElements() {
    revealElements.forEach((element) => {
        element.classList.add("is-visible");
    });
}

if (
    prefersReducedMotion.matches ||
    !("IntersectionObserver" in window)
) {
    showAllRevealElements();
} else {
    try {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -20px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

        // Chỉ bật trạng thái ẩn sau khi Observer khởi tạo thành công
        document.documentElement.classList.add("reveal-enabled");

        // Dự phòng: không để nội dung bị ẩn mãi
        window.setTimeout(() => {
            showAllRevealElements();
            revealObserver.disconnect();
        }, 3000);

    } catch (error) {
        console.error("Reveal animation error:", error);
        showAllRevealElements();
    }
}
