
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

        const isMobile = window.matchMedia(
            "(max-width: 600px)"
        );

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        // Số lượng hạt tùy theo kích thước màn hình
        function getParticleCount() {
            const area = width * height;
            const count = Math.floor(area / 14000);

            return Math.max(
                25,
                Math.min(
                    count,
                    isMobile.matches ? 45 : 100
                )
            );
        }

        // Điều chỉnh kích thước Canvas
        function resizeCanvas() {
            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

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

        // Tạo các hạt
        function createParticles() {
            particles = [];

            const count = getParticleCount();

            for (let i = 0; i < count; i++) {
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

        // Vẽ hạt và đường nối
        function drawParticles() {
            ctx.clearRect(0, 0, width, height);

            particles.forEach((particle, index) => {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                // Giữ hạt trong màn hình
                if (particle.x < 0 || particle.x > width) {
                    particle.speedX *= -1;
                }

                if (particle.y < 0 || particle.y > height) {
                    particle.speedY *= -1;
                }

                // Vẽ hạt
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

                // Nối các hạt ở gần nhau
                for (
                    let j = index + 1;
                    j < particles.length;
                    j++
                ) {
                    const other = particles[j];

                    const dx = particle.x - other.x;
                    const dy = particle.y - other.y;

                    const distance = Math.hypot(dx, dy);
                    const maxDistance = 125;

                    if (distance < maxDistance) {
                        const opacity =
                            (1 - distance / maxDistance) * 0.2;

                        ctx.beginPath();

                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(other.x, other.y);

                        ctx.strokeStyle =
                            `rgba(150, 130, 255, ${opacity})`;

                        ctx.lineWidth = 0.7;
                        ctx.stroke();
                    }
                }
            });
        }

        // Vòng lặp chuyển động
        function animateParticles() {
            animationId = null;

            if (document.hidden || reduceMotion.matches) {
                return;
            }

            drawParticles();

            animationId = requestAnimationFrame(
                animateParticles
            );
        }

        // Bắt đầu animation
        function startParticles() {
            if (
                animationId !== null ||
                document.hidden ||
                reduceMotion.matches
            ) {
                return;
            }

            animationId = requestAnimationFrame(
                animateParticles
            );
        }

        // Dừng animation
        function stopParticles() {
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        // Khởi tạo
        resizeCanvas();

        if (!reduceMotion.matches) {
            startParticles();
        }

        // Khi chuyển tab
        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.hidden) {
                    stopParticles();
                } else {
                    startParticles();
                }
            }
        );

        // Khi thay đổi kích thước màn hình
        window.addEventListener("resize", () => {
            resizeCanvas();

            if (!document.hidden && !reduceMotion.matches) {
                startParticles();
            }
        });

        // Khi thay đổi chế độ giảm chuyển động
        reduceMotion.addEventListener("change", () => {
            if (reduceMotion.matches) {
                stopParticles();
                ctx.clearRect(0, 0, width, height);
            } else {
                resizeCanvas();
                startParticles();
            }
        });

        // Khi chuyển từ điện thoại sang desktop
        isMobile.addEventListener("change", () => {
            resizeCanvas();

            if (!document.hidden && !reduceMotion.matches) {
                startParticles();
            }
        });
    }
}



/* ========================================
   2. MUSIC PLAYER
======================================== */

const music = document.getElementById(
    "background-music"
);

const musicButton = document.getElementById(
    "music-toggle"
);

if (music && musicButton) {

    // Đồng bộ giao diện khi nhạc phát
    music.addEventListener("play", () => {
        musicButton.textContent = "Ⅱ";

        musicButton.setAttribute(
            "aria-label",
            "Pause music"
        );

        musicButton.setAttribute(
            "aria-pressed",
            "true"
        );
    });

    // Đồng bộ giao diện khi nhạc dừng
    music.addEventListener("pause", () => {
        musicButton.textContent = "▶";

        musicButton.setAttribute(
            "aria-label",
            "Play music"
        );

        musicButton.setAttribute(
            "aria-pressed",
            "false"
        );
    });

    // Xử lý khi nhấn nút
    musicButton.addEventListener("click", async () => {

        if (music.paused) {

            try {
                await music.play();

            } catch (error) {
                console.error(
                    "Không thể phát nhạc:",
                    error
                );
            }

        } else {
            music.pause();
        }

    });
}

