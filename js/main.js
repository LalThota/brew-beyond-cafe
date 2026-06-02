document.addEventListener('DOMContentLoaded', () => {
    const hasGSAP = typeof gsap !== 'undefined';
    const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';
    const hasAOS = typeof AOS !== 'undefined';

    // Register GSAP ScrollTrigger
    if (hasGSAP && hasScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Initialize AOS
    if (hasAOS) {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 120
        });
    }

    // --- CUSTOM CURSOR ---
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    
    if (cursor && follower) {
        if (hasGSAP) {
            let mouseX = 0, mouseY = 0;
            let followerX = 0, followerY = 0;

            window.addEventListener('mousemove', (e) => {
                mouseX = e.clientX;
                mouseY = e.clientY;
                
                gsap.to(cursor, {
                    x: mouseX,
                    y: mouseY,
                    duration: 0.1
                });
            });

            // Smooth follower lag (lerp physics)
            gsap.ticker.add(() => {
                followerX += (mouseX - followerX) * 0.12;
                followerY += (mouseY - followerY) * 0.12;
                gsap.set(follower, {
                    x: followerX,
                    y: followerY
                });
            });
        } else {
            // Hide cursor elements if GSAP is not available
            cursor.style.display = 'none';
            follower.style.display = 'none';
        }

        // Hover expand effects on interactive elements
        document.querySelectorAll('a, button, .menu-card, .gallery-item, .tab-btn, .social-icon').forEach(el => {
            el.addEventListener('mouseenter', () => {
                follower.style.transform = 'translate(-50%, -50%) scale(1.8)';
                follower.style.backgroundColor = 'rgba(200, 150, 62, 0.12)';
                follower.style.borderColor = 'transparent';
            });
            el.addEventListener('mouseleave', () => {
                follower.style.transform = 'translate(-50%, -50%) scale(1)';
                follower.style.backgroundColor = 'transparent';
                follower.style.borderColor = 'var(--primary)';
            });
        });
    }

    // --- PRELOADER SPLIT SEQUENCE ---
    const preloader = document.getElementById('preloader');
    if (preloader) {
        let preloaderDone = false;
        const finishPreloader = () => {
            if (preloaderDone) return;
            preloaderDone = true;
            setTimeout(() => {
                preloader.classList.add('finished');
                document.body.style.overflowY = 'auto';
                
                // Animate hero text after preloader finishes
                animateHeroText();
            }, 1500); // 1.5s gold bar load sequence
        };

        // Safety timeout to prevent infinite loader if assets stall
        const safetyTimeout = setTimeout(finishPreloader, 3500);

        if (document.readyState === 'complete') {
            finishPreloader();
            clearTimeout(safetyTimeout);
        } else {
            window.addEventListener('load', () => {
                finishPreloader();
                clearTimeout(safetyTimeout);
            });
        }
    }

    // --- HERO STAGGERED WORD ENTRY ---
    function animateHeroText() {
        const heroTitle = document.getElementById('hero-title');
        if (heroTitle) {
            const text = heroTitle.innerText;
            // Split by space
            heroTitle.innerHTML = text.split(' ').map(word => 
                `<span class="split-word">${word}</span>`
            ).join(' ');

            if (hasGSAP) {
                gsap.to('.split-word', {
                    opacity: 1,
                    y: 0,
                    stagger: 0.08, // 80ms stagger
                    duration: 1.2,
                    ease: "power4.out"
                });
            } else {
                // Instantly display words if GSAP is missing
                document.querySelectorAll('.split-word').forEach(w => {
                    w.style.opacity = '1';
                    w.style.transform = 'translateY(0)';
                });
            }
        }
    }

    // --- PARALLAX SCROLL EFFECT ---
    const parallaxBg = document.querySelector('.parallax-bg');
    if (parallaxBg && hasGSAP && hasScrollTrigger) {
        gsap.to(parallaxBg, {
            y: () => window.innerHeight * 0.4, // moves at 0.4x scroll speed
            ease: "none",
            scrollTrigger: {
                trigger: ".hero",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });
    }

    // --- NAVBAR SCROLL & PROGRESS ---
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        // Scroll Progress indicator
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        const progressBar = document.querySelector(".scroll-progress");
        if (progressBar) progressBar.style.width = scrolled + "%";

        // Navbar scrolled states
        if (currentScroll > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Smart navbar hide on downscroll / show on upscroll
        if (currentScroll > lastScroll && currentScroll > 400) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        lastScroll = currentScroll;
    });

    // --- SPLIT CHARS SCROLL TRIGGERS ---
    document.querySelectorAll('.split-chars').forEach(el => {
        const text = el.innerText;
        el.innerHTML = text.split('').map(char => 
            `<span class="split-char">${char === ' ' ? '&nbsp;' : char}</span>`
        ).join('');

        if (hasGSAP && hasScrollTrigger) {
            gsap.to(el.querySelectorAll('.split-char'), {
                opacity: 1,
                y: 0,
                stagger: 0.03,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 88%",
                    toggleActions: "play none none none"
                }
            });
        } else {
            el.querySelectorAll('.split-char').forEach(c => {
                c.style.opacity = '1';
                c.style.transform = 'translateY(0)';
            });
        }
    });

    // --- MENU TAB FILTERS & INDICATOR ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const indicator = document.querySelector('.tab-indicator');

    if (tabBtns.length > 0 && indicator) {
        const updateIndicator = (btn) => {
            // Only update absolute indicator if screen is wider than tablet breakpoint
            if (window.innerWidth > 768) {
                indicator.style.display = 'block';
                indicator.style.width = `${btn.offsetWidth}px`;
                indicator.style.left = `${btn.offsetLeft}px`;
            } else {
                indicator.style.display = 'none';
            }
        };

        // Initial alignment
        updateIndicator(tabBtns[0]);

        // Responsive alignment on resize
        window.addEventListener('resize', () => {
            const activeBtn = document.querySelector('.tab-btn.active');
            if (activeBtn) updateIndicator(activeBtn);
        });

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                updateIndicator(btn);

                const filter = btn.getAttribute('data-filter');
                
                if (hasGSAP) {
                    // Stagger transition on menu item filter
                    gsap.to(menuItems, {
                        opacity: 0,
                        scale: 0.92,
                        y: 15,
                        duration: 0.25,
                        onComplete: () => {
                            menuItems.forEach(item => {
                                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                                    item.style.display = 'block';
                                } else {
                                    item.style.display = 'none';
                                }
                            });
                            gsap.to(menuItems, {
                                opacity: 1,
                                scale: 1,
                                y: 0,
                                stagger: 0.04,
                                duration: 0.35,
                                ease: "power2.out"
                            });
                        }
                    });
                } else {
                    menuItems.forEach(item => {
                        if (filter === 'all' || item.getAttribute('data-category') === filter) {
                            item.style.display = 'block';
                            item.style.opacity = '1';
                            item.style.transform = 'none';
                        } else {
                            item.style.display = 'none';
                        }
                    });
                }
            });
        });
    }

    // --- COUNTER STATS ---
    document.querySelectorAll('.counter-stat').forEach(stat => {
        const target = +stat.getAttribute('data-target');
        if (hasGSAP && hasScrollTrigger) {
            ScrollTrigger.create({
                trigger: stat,
                start: "top 90%",
                onEnter: () => {
                    gsap.to(stat, {
                        innerText: target,
                        duration: 2.2,
                        snap: { innerText: 1 },
                        onUpdate: function() {
                            stat.innerHTML = Math.ceil(this.targets()[0].innerText) + '+';
                        }
                    });
                }
            });
        } else {
            // Static display if GSAP is missing
            stat.innerHTML = target + '+';
        }
    });

    // --- MOBILE NAV OVERLAY ---
    const hamburger = document.querySelector('.hamburger');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeBtn = document.querySelector('.close-btn');

    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => {
            mobileNav.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        const closeMenu = () => {
            mobileNav.classList.remove('active');
            document.body.style.overflow = 'auto';
        };

        if (closeBtn) closeBtn.addEventListener('click', closeMenu);
        
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });
    }
});
