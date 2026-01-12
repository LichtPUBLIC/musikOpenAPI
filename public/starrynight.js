// StarryNight Theme - Dynamic Star Generation
// Based on: https://github.com/spicetify/spicetify-themes/tree/master/StarryNight

(function initStarryNight() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createStarryNight);
    } else {
        createStarryNight();
    }

    function createStarryNight() {
        // Create background container
        const bgContainer = document.createElement('div');
        bgContainer.className = 'starrynight-bg';
        document.body.insertBefore(bgContainer, document.body.firstChild);

        // Calculate number of stars based on screen size
        const canvasSize = window.innerWidth * window.innerHeight;
        const starCount = Math.floor(canvasSize / 4000);

        // Create static stars
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';

            // Random size (1px or 2px)
            const size = Math.random() < 0.5 ? 1 : 2;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;

            // Random position
            star.style.left = `${random(0, 100)}%`;
            star.style.top = `${random(0, 100)}%`;

            // Random opacity
            star.style.opacity = random(0.3, 1);

            // Some stars twinkle (20% chance)
            if (Math.random() < 0.2) {
                const twinkleType = Math.floor(Math.random() * 4) + 1;
                star.style.animation = `twinkle${twinkleType} 5s infinite`;
            }

            bgContainer.appendChild(star);
        }

        // Create shooting stars (4 of them)
        for (let i = 0; i < 4; i++) {
            const shootingStar = document.createElement('span');
            shootingStar.className = 'shootingstar';

            // Random starting position
            if (Math.random() < 0.75) {
                shootingStar.style.top = '-4px';
                shootingStar.style.right = `${random(0, 90)}%`;
            } else {
                shootingStar.style.top = `${random(0, 50)}%`;
                shootingStar.style.right = '-4px';
            }

            // Random animation duration and delay
            shootingStar.style.animationDuration = `${Math.floor(Math.random() * 3) + 3}s`;
            shootingStar.style.animationDelay = `${Math.floor(Math.random() * 7)}s`;

            bgContainer.appendChild(shootingStar);

            // Reset position after animation ends
            shootingStar.addEventListener('animationend', () => {
                if (Math.random() < 0.75) {
                    shootingStar.style.top = '-4px';
                    shootingStar.style.right = `${random(0, 90)}%`;
                } else {
                    shootingStar.style.top = `${random(0, 50)}%`;
                    shootingStar.style.right = '-4px';
                }

                // Reset animation
                shootingStar.style.animation = 'none';
                void shootingStar.offsetWidth; // Trigger reflow
                shootingStar.style.animation = '';
                shootingStar.style.animationDuration = `${Math.floor(Math.random() * 4) + 3}s`;
            });
        }

        // Handle window resize - recreate stars
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // Remove old stars
                bgContainer.innerHTML = '';

                // Recalculate and create new stars
                const newCanvasSize = window.innerWidth * window.innerHeight;
                const newStarCount = Math.floor(newCanvasSize / 4000);

                for (let i = 0; i < newStarCount; i++) {
                    const star = document.createElement('div');
                    star.className = 'star';

                    const size = Math.random() < 0.5 ? 1 : 2;
                    star.style.width = `${size}px`;
                    star.style.height = `${size}px`;
                    star.style.left = `${random(0, 100)}%`;
                    star.style.top = `${random(0, 100)}%`;
                    star.style.opacity = random(0.3, 1);

                    if (Math.random() < 0.2) {
                        const twinkleType = Math.floor(Math.random() * 4) + 1;
                        star.style.animation = `twinkle${twinkleType} 5s infinite`;
                    }

                    bgContainer.appendChild(star);
                }

                // Recreate shooting stars
                for (let i = 0; i < 4; i++) {
                    const shootingStar = document.createElement('span');
                    shootingStar.className = 'shootingstar';

                    if (Math.random() < 0.75) {
                        shootingStar.style.top = '-4px';
                        shootingStar.style.right = `${random(0, 90)}%`;
                    } else {
                        shootingStar.style.top = `${random(0, 50)}%`;
                        shootingStar.style.right = '-4px';
                    }

                    shootingStar.style.animationDuration = `${Math.floor(Math.random() * 3) + 3}s`;
                    shootingStar.style.animationDelay = `${Math.floor(Math.random() * 7)}s`;

                    bgContainer.appendChild(shootingStar);

                    shootingStar.addEventListener('animationend', () => {
                        if (Math.random() < 0.75) {
                            shootingStar.style.top = '-4px';
                            shootingStar.style.right = `${random(0, 90)}%`;
                        } else {
                            shootingStar.style.top = `${random(0, 50)}%`;
                            shootingStar.style.right = '-4px';
                        }

                        shootingStar.style.animation = 'none';
                        void shootingStar.offsetWidth;
                        shootingStar.style.animation = '';
                        shootingStar.style.animationDuration = `${Math.floor(Math.random() * 4) + 3}s`;
                    });
                }
            }, 200);
        });
    }

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }
})();
