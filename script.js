/* ==========================================================================
   ECE Sci-Fi HUD Interaction Engine - Dharani Dharan Cyberpunk Portfolio
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    
    // ----------------------------------------------------------------------
    // 1. Web Audio API Sci-Fi Sound Synthesizer
    // ----------------------------------------------------------------------
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    // Generic beep synthesizer (low footprint, high sci-fi impact)
    function playBeep(freq = 800, type = 'sine', duration = 0.08, volume = 0.05) {
        try {
            initAudio();
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
            // Quick linear ramp down to prevent clicky sound artifacts
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            // Audio context not allowed or failed silently
        }
    }

    // Sequence for boot sequence
    function playBootSound() {
        const notes = [440, 554, 659, 880];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                playBeep(freq, 'triangle', 0.12, 0.04);
            }, index * 100);
        });
    }

    // Quick hover click/chirp
    function playHoverSound() {
        playBeep(1200, 'sine', 0.03, 0.02);
    }

    // Success secured chime
    function playSuccessSound() {
        const chord = [523.25, 659.25, 783.99, 1046.50]; // C Major chord
        chord.forEach((freq, idx) => {
            setTimeout(() => {
                playBeep(freq, 'sine', 0.35, 0.03);
            }, idx * 60);
        });
    }

    // Deep theme warp sweeping pitch
    function playThemeWarpSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.45);
            
            gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.45);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.45);
        } catch (e) {}
    }


    // ----------------------------------------------------------------------
    // 2. Custom Cursor Spring Tracking Engine
    // ----------------------------------------------------------------------
    const dotCursor = document.getElementById("custom-cursor-dot");
    const ringCursor = document.getElementById("custom-cursor-ring");
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    
    let ringX = window.innerWidth / 2;
    let ringY = window.innerHeight / 2;
    
    // Physics variables for spring motion
    const easeFactor = 0.15; // interpolation weight
    
    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Fast move dot instantly
        if (dotCursor) {
            dotCursor.style.left = `${mouseX}px`;
            dotCursor.style.top = `${mouseY}px`;
        }
    });

    // Spring loop running in requestAnimationFrame
    function updateCursorPhysics() {
        ringX += (mouseX - ringX) * easeFactor;
        ringY += (mouseY - ringY) * easeFactor;
        
        if (ringCursor) {
            ringCursor.style.left = `${ringX}px`;
            ringCursor.style.top = `${ringY}px`;
        }
        
        requestAnimationFrame(updateCursorPhysics);
    }
    updateCursorPhysics();

    // Attach interactive hover states for nodes
    const interactiveElements = document.querySelectorAll(
        "a, button, input, textarea, select, .social-icon, .cert-zoom-btn, #theme-switch"
    );
    
    interactiveElements.forEach((el) => {
        el.addEventListener("mouseenter", () => {
            document.body.classList.add("cursor-hovering");
            playHoverSound();
        });
        el.addEventListener("mouseleave", () => {
            document.body.classList.remove("cursor-hovering");
        });
        el.addEventListener("mousedown", () => {
            document.body.classList.add("cursor-click");
            playBeep(600, 'triangle', 0.05, 0.04);
        });
        el.addEventListener("mouseup", () => {
            document.body.classList.remove("cursor-click");
        });
    });


    // ----------------------------------------------------------------------
    // 3. Dynamic Electrostatic Particle Canvas
    // ----------------------------------------------------------------------
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");
    
    let particlesArray = [];
    const maxConnectionDistance = 115;
    
    // Dynamic density by screen size
    let densityCount = window.innerWidth < 768 ? 35 : 75;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        densityCount = window.innerWidth < 768 ? 35 : 75;
        initParticles();
    }
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.45; // slow space drift
            this.vy = (Math.random() - 0.5) * 0.45;
            this.baseRadius = Math.random() * 2.2 + 0.8;
            this.radius = this.baseRadius;
            
            // Neon teal or magenta color points
            this.color = Math.random() > 0.6 
                ? "rgba(0, 240, 255, 0.5)"   // cyan glow
                : "rgba(189, 0, 255, 0.45)"; // purple glow
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
        
        update() {
            // Collision bounce borders
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
            
            // Electrostatic interaction with mouse (repulsion radius)
            let dx = mouseX - this.x;
            let dy = mouseY - this.y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 130) {
                // Shift coordinates away from cursor coordinates
                let force = (130 - dist) / 130;
                let angle = Math.atan2(dy, dx);
                let pushX = Math.cos(angle) * force * 1.5;
                let pushY = Math.sin(angle) * force * 1.5;
                
                this.x -= pushX;
                this.y -= pushY;
                
                // Increase radius points near cursor
                this.radius = this.baseRadius * 1.8;
            } else {
                // Return back to normal drift velocity
                this.x += this.vx;
                this.y += this.vy;
                this.radius = this.baseRadius;
            }
        }
    }

    function initParticles() {
        particlesArray = [];
        for (let i = 0; i < densityCount; i++) {
            particlesArray.push(new Particle());
        }
    }

    function connectParticles() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < maxConnectionDistance) {
                    let opacity = 1 - (dist / maxConnectionDistance);
                    ctx.strokeStyle = `rgba(0, 240, 255, ${opacity * 0.12})`;
                    ctx.lineWidth = 0.7;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particlesArray.forEach((p) => {
            p.update();
            p.draw();
        });
        
        connectParticles();
        requestAnimationFrame(animateParticles);
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    animateParticles();


    // ----------------------------------------------------------------------
    // 4. Terminal Diagnostics Bootloader Screen
    // ----------------------------------------------------------------------
    const terminalBody = document.getElementById("boot-terminal-body");
    const progressPerc = document.getElementById("boot-progress-percentage");
    const progressBar = document.getElementById("boot-progress-bar");
    const bootBtn = document.getElementById("boot-enter-btn");
    
    /* 
       ======================================================================
       EASY EDIT: BOOTLOADER CONSOLE LOGS
       Change the sentences inside the double quotes ("...") below to change 
       what logs display on your cinematic loading screen!
       - Keep the layout style: "terminal-info", "terminal-success", "terminal-warning", or "terminal-dim"
       ======================================================================
    */
    const diagnosticLogs = [
        { text: "INITIALIZING SECURE DATAGRAM LINK...", style: "terminal-info" },
        { text: "ACCESSING ECE BOARD NODE CONFIGS... PORT 8080 VERIFIED", style: "terminal-success" },
        { text: "CHECKING DEVICE REGISTERS... STACK_SIZE = 4096KB... OK", style: "terminal-dim" },
        { text: "WARNING: FIRMWARE CACHE CONTAINS UNTRANSMITTED CREATIVE DATA", style: "terminal-warning" },
        { text: "COMPILING DHARANI DHARAN PARAMETERS...", style: "terminal-info" },
        { text: "ACADEMICS: Anna Univ Affiliate BE [CGPA 8.45]", style: "terminal-success" },
        { text: "CORE INTERFACES Interfacing: Arduino, Keil uVision, Proteus", style: "terminal-success" },
        { text: "PROGRAMMING MATRICES Interfacing: C, C++, Python, JavaScript, Tailwind, React", style: "terminal-success" },
        { text: "VOLTAGE MONITOR CHECK... 5.00V... REGULATION NOMINAL", style: "terminal-dim" },
        { text: "SECURE CORE COMPILING COMPLETELY SUCCESSFUL", style: "terminal-success" },
        { text: "TELEMETRY STRUCTURES SYNCED. core_ready = true", style: "terminal-success" }
    ];

    let logIndex = 0;
    let bootProgress = 0;

    // Simulate typing logs
    function printBootLog() {
        if (logIndex < diagnosticLogs.length && terminalBody) {
            const data = diagnosticLogs[logIndex];
            const div = document.createElement("div");
            div.className = `font-mono leading-relaxed ${data.style}`;
            div.innerHTML = `> <span class="typed-log-chars"></span>`;
            terminalBody.appendChild(div);
            
            // Auto scroll to bottom
            terminalBody.scrollTop = terminalBody.scrollHeight;
            
            const charSpan = div.querySelector(".typed-log-chars");
            let charIdx = 0;
            
            function typeLogChar() {
                if (charIdx < data.text.length) {
                    charSpan.textContent += data.text.charAt(charIdx);
                    charIdx++;
                    // Play subtle clicking micro beep occasionally for sci-fi immersive audio
                    if (charIdx % 4 === 0) playBeep(2400, 'sine', 0.01, 0.005);
                    setTimeout(typeLogChar, 8);
                } else {
                    logIndex++;
                    setTimeout(printBootLog, 220);
                }
            }
            typeLogChar();
        }
    }

    // Tick the progress percentage
    function tickProgressPercentage() {
        if (bootProgress <= 100) {
            if (progressPerc) progressPerc.textContent = `${bootProgress}%`;
            if (progressBar) progressBar.style.width = `${bootProgress}%`;
            
            // Slightly random step speed for realistic boot diagnostic feeling
            bootProgress += Math.floor(Math.random() * 4) + 1;
            
            if (bootProgress > 100) {
                bootProgress = 100;
                if (progressPerc) progressPerc.textContent = "100%";
                if (progressBar) progressBar.style.width = "100%";
                unlockCoreAccess();
            } else {
                setTimeout(tickProgressPercentage, 60);
            }
        }
    }

    function unlockCoreAccess() {
        if (bootBtn) {
            bootBtn.removeAttribute("disabled");
            bootBtn.classList.remove("opacity-50", "pointer-events-none");
            bootBtn.classList.add("shadow-[0_0_20px_var(--neon-glow-cyan)]");
            
            const textSpan = bootBtn.querySelector(".btn-text");
            if (textSpan) {
                textSpan.textContent = "ENGAGE SYSTEM CORE";
                textSpan.style.color = "var(--neon-cyan)";
                textSpan.style.textShadow = "0 0 10px var(--neon-cyan)";
            }
            
            playSuccessSound();
        }
    }

    // Immediately display navigation HUD and initialize reveals (Loader Bypassed)
    const navBar = document.getElementById("navbar-hud");
    if (navBar) {
        navBar.style.top = "0";
    }
    initializeScrollReveals();


    // ----------------------------------------------------------------------
    // 5. GSAP ScrollTrigger Reveals & Numeric Count-up
    // ----------------------------------------------------------------------
    function initializeScrollReveals() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            // Fallback: If GSAP or ScrollTrigger fails to load (offline or CDN blocked)
            // Make all sections fully visible immediately
            const sections = document.querySelectorAll("section:not(#boot-loader)");
            sections.forEach((sec) => {
                sec.style.opacity = "1";
                sec.style.transform = "none";
            });
            
            // Instantly fill skill progress bars
            const progressBars = document.querySelectorAll(".skill-progress-bar");
            progressBars.forEach((bar) => {
                const percent = bar.getAttribute("data-percent") || "80%";
                bar.style.width = percent;
            });
            
            // Set stat counter numbers
            const statCounters = document.querySelectorAll(".counter-number");
            statCounters.forEach((counter) => {
                const targetVal = counter.getAttribute("data-target") || "10";
                counter.textContent = targetVal;
            });
            return;
        }

        try {
            gsap.registerPlugin(ScrollTrigger);

            // Core page sections slide-in
            const sections = document.querySelectorAll("section:not(#boot-loader)");
            sections.forEach((sec) => {
                gsap.fromTo(sec, 
                    { opacity: 0, y: 50 },
                    { 
                        opacity: 1, 
                        y: 0, 
                        duration: 0.9, 
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: sec,
                            start: "top 80%",
                            toggleActions: "play none none none"
                        }
                    }
                );
            });

            // Trigger stats rollups
            const statCounters = document.querySelectorAll(".counter-number");
            statCounters.forEach((counter) => {
                const targetVal = parseInt(counter.getAttribute("data-target"), 10);
                
                gsap.fromTo(counter, 
                    { textContent: 0 },
                    {
                        textContent: targetVal,
                        duration: 2.2,
                        snap: { textContent: 1 },
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: counter,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        }
                    }
                );
            });

            // Skill cards progress bars filling
            const progressBars = document.querySelectorAll(".skill-progress-bar");
            progressBars.forEach((bar) => {
                const val = bar.getAttribute("data-percent");
                
                gsap.fromTo(bar, 
                    { width: "0%" },
                    {
                        width: val,
                        duration: 1.6,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: bar,
                            start: "top 92%"
                        }
                    }
                );
            });
        } catch (e) {
            console.warn("GSAP Initialization failed: ", e);
        }
    }


    // ----------------------------------------------------------------------
    // 6. Interactive Card Mouse Spotlight & 3D Tilt Mechanics
    // ----------------------------------------------------------------------
    const glassPanels = document.querySelectorAll(".glass-panel");
    
    glassPanels.forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        });
    });

    // 3D perspective Tilt on skill cards
    const tiltCards = document.querySelectorAll(".tilt-card");
    
    tiltCards.forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Calculate rotational math ratios (-10deg to 10deg)
            const rotateX = -((y - (rect.height / 2)) / (rect.height / 2)) * 8;
            const rotateY = ((x - (rect.width / 2)) / (rect.width / 2)) * 8;
            
            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        card.addEventListener("mouseleave", () => {
            card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
        });
    });


    // ----------------------------------------------------------------------
    // 7. Hero Section Typewriter (Disabled)
    // ----------------------------------------------------------------------


    // ----------------------------------------------------------------------
    // 8. Sleek Dual Cyber Theme Toggle Switch
    // ----------------------------------------------------------------------
    const themeBtn = document.getElementById("theme-switch");
    const htmlNode = document.documentElement;

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            playThemeWarpSound();
            
            // Toggle HTML classes for dark/light themes
            if (htmlNode.classList.contains("dark")) {
                htmlNode.classList.remove("dark");
                htmlNode.classList.add("light");
                document.body.classList.add("light-theme");
            } else {
                htmlNode.classList.remove("light");
                htmlNode.classList.add("dark");
                document.body.classList.remove("light-theme");
            }
            
            // Quick glitch pulse trigger
            document.body.style.animation = "glitchText 0.2s ease";
            setTimeout(() => {
                document.body.style.animation = "none";
            }, 250);
        });
    }


    // ----------------------------------------------------------------------
    // 9. Mobile Sidebar Menu Drawer
    // ----------------------------------------------------------------------
    const hamburger = document.getElementById("mobile-hamburger");
    const drawer = document.getElementById("mobile-drawer");
    const drawerLinks = document.querySelectorAll(".mobile-nav-item");

    if (hamburger && drawer) {
        hamburger.addEventListener("click", () => {
            const bars = hamburger.querySelectorAll("span");
            
            if (drawer.classList.contains("hidden")) {
                drawer.classList.remove("hidden");
                setTimeout(() => { drawer.style.opacity = "1"; }, 20);
                
                // Animate bars to X close cross symbol
                bars[0].style.transform = "translateY(8px) rotate(45deg)";
                bars[1].style.opacity = "0";
                bars[2].style.transform = "translateY(-8px) rotate(-45deg)";
            } else {
                drawer.style.opacity = "0";
                setTimeout(() => { drawer.classList.add("hidden"); }, 300);
                
                // Revert bars
                bars[0].style.transform = "none";
                bars[1].style.opacity = "1";
                bars[2].style.transform = "none";
            }
        });
        
        drawerLinks.forEach((link) => {
            link.addEventListener("click", () => {
                drawer.style.opacity = "0";
                setTimeout(() => { drawer.classList.add("hidden"); }, 300);
                
                const bars = hamburger.querySelectorAll("span");
                bars[0].style.transform = "none";
                bars[1].style.opacity = "1";
                bars[2].style.transform = "none";
            });
        });
    }


    // ----------------------------------------------------------------------
    // 10. Nav HUD Section Highlighting & Live Ticking Clock
    // ----------------------------------------------------------------------
    const navItems = document.querySelectorAll(".nav-hud-item");
    const sectionsNodeList = document.querySelectorAll("section:not(#boot-loader)");
    
    window.addEventListener("scroll", () => {
        let currentSecId = "";
        
        sectionsNodeList.forEach((sec) => {
            const top = sec.offsetTop - 150;
            const height = sec.clientHeight;
            const scrollY = window.scrollY;
            
            if (scrollY >= top && scrollY < (top + height)) {
                currentSecId = sec.getAttribute("id");
            }
        });

        navItems.forEach((item) => {
            item.classList.remove("active", "text-cyan-400");
            item.classList.add("text-slate-300");
            
            if (item.getAttribute("href") === `#${currentSecId}`) {
                item.classList.add("active", "text-cyan-400");
                item.classList.remove("text-slate-300");
            }
        });

        // Show/hide Back-to-top buttons
        const topBtn = document.getElementById("scroll-to-top");
        if (topBtn) {
            if (window.scrollY > 400) {
                topBtn.classList.remove("opacity-0", "invisible");
                topBtn.classList.add("opacity-100", "visible");
            } else {
                topBtn.classList.remove("opacity-100", "visible");
                topBtn.classList.add("opacity-0", "invisible");
            }
        }
    });

    const topBtn = document.getElementById("scroll-to-top");
    if (topBtn) {
        topBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Live Clock telemetry ticking
    const clockNode = document.getElementById("nav-system-time");
    function updateClock() {
        if (!clockNode) return;
        const now = new Date();
        const timeStr = now.toLocaleTimeString();
        clockNode.textContent = `SYS_TIME: ${timeStr}`;
    }
    setInterval(updateClock, 1000);
    updateClock();


    // ----------------------------------------------------------------------
    // 11. Image Zoom Lightbox modal triggers
    // ----------------------------------------------------------------------
    const lightbox = document.getElementById("lightbox-modal");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = document.querySelector(".lightbox-close");
    const certButtons = document.querySelectorAll(".cert-zoom-btn");

    certButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const imgSrc = btn.getAttribute("data-img");
            const title = btn.getAttribute("data-title");
            
            if (lightbox && lightboxImg && lightboxCaption) {
                lightboxImg.src = imgSrc;
                lightboxCaption.textContent = `TELEMETRY MATRIX: ${title}`;
                lightbox.classList.add("active");
                document.body.classList.add("no-scroll");
            }
        });
    });

    function closeLightbox() {
        if (lightbox) {
            lightbox.classList.remove("active");
            document.body.classList.remove("no-scroll");
        }
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", closeLightbox);
    }
    if (lightbox) {
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeLightbox();
    });


    // ----------------------------------------------------------------------
    // 12. Futuristic Contact Transmission Datagrams
    // ----------------------------------------------------------------------
    const contactForm = document.getElementById("cyber-contact-form");
    const formFeedback = document.getElementById("form-validation-feedback");
    const formSubmit = document.getElementById("form-submit-btn");

    if (contactForm && formSubmit) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            // Play typing diagnostic sound
            playBeep(900, 'sine', 0.25, 0.05);
            
            // Visual indicators loading
            formSubmit.setAttribute("disabled", "true");
            formSubmit.classList.add("opacity-50", "pointer-events-none");
            
            const origHTML = formSubmit.innerHTML;
            formSubmit.innerHTML = `<span>TRANSMITTING...</span> <i class="fa-solid fa-satellite-dish animate-spin"></i>`;
            
            if (formFeedback) {
                formFeedback.textContent = "TRANSMITTING DATAGRAM MATRIX PACKETS...";
                formFeedback.style.color = "var(--neon-purple)";
            }
            
            // Latency delay emulation
            setTimeout(() => {
                playSuccessSound();
                
                if (formFeedback) {
                    formFeedback.textContent = "TRANSMISSION SECURED // ID 4082 OK";
                    formFeedback.style.color = "#10b981"; // Emerald
                }
                
                formSubmit.innerHTML = `<span>SECURED</span> <i class="fa-solid fa-circle-check"></i>`;
                
                // Clear fields
                contactForm.reset();
                
                setTimeout(() => {
                    formSubmit.removeAttribute("disabled");
                    formSubmit.classList.remove("opacity-50", "pointer-events-none");
                    formSubmit.innerHTML = origHTML;
                    if (formFeedback) {
                        formFeedback.textContent = "STANDBY // READY FOR TRANSMISSION";
                        formFeedback.style.color = "var(--text-dim)";
                    }
                }, 3500);
                
            }, 1800);
        });
    }
});
