
/* =========================
   1. PARTICLE BACKGROUND
========================= */

const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let particles = [];
let width = 0;
let height = 0;

const particleCount = 65;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createParticles() {
    particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 2 + 0.5,
            speedX: (Math.random() - 0.5) * 0.35,
            speedY: (Math.random() - 0.5) * 0.35,
            opacity: Math.random() * 0.5 + 0.2
        });
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(particle => {

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < 0 || particle.x > width) {
            particle.speedX *= -1;
        }

        if (particle.y < 0 || particle.y > height) {
            particle.speedY *= -1;
        }

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(180, 160, 255, ${particle.opacity})`;

        ctx.fill();

    });

    requestAnimationFrame(animateParticles);
}

resizeCanvas();
createParticles();
animateParticles();

window.addEventListener("resize", () => {
    resizeCanvas();
    createParticles();
});


/* =========================
   2. MUSIC PLAYER
========================= */

const music = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");

musicButton.addEventListener("click", async () => {

    if (music.paused) {

        try {
            await music.play();

            musicButton.textContent = "Ⅱ";
            musicButton.setAttribute("aria-label", "Pause music");
            musicButton.setAttribute("aria-pressed", "true");

        } catch (error) {

            console.error("Không thể phát nhạc:", error);
            musicButton.textContent = "▶";

        }

    } else {

        music.pause();

        musicButton.textContent = "▶";
        musicButton.setAttribute("aria-label", "Play music");
        musicButton.setAttribute("aria-pressed", "false");

    }

});
