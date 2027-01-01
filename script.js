document.addEventListener("DOMContentLoaded", function () {
    loadComponents();
});

// Sitenin kök adresini otomatik bulan fonksiyon
function getSiteRoot() {
    const scriptTag = document.querySelector('script[src*="script.js"]');
    if (scriptTag) {
        const src = scriptTag.getAttribute('src');
        if (src.includes("../")) {
            const depth = (src.match(/\.\.\//g) || []).length;
            const pathSegments = window.location.pathname.split('/').filter(Boolean);
            const rootPath = pathSegments.slice(0, pathSegments.length - depth).join('/');
            return window.location.origin + '/' + rootPath;
        }
        return window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/'));
    }
    return window.location.origin;
}

async function loadComponents() {
    // 1. Kök dizini ve yolları ayarla
    const repoName = "/hasbierdogmus.github.io";
    const rootUrl = window.location.origin;

    // Script dosyasının olduğu yeri kök kabul et (en garanti yöntem)
    const scriptEl = document.querySelector('script[src*="script.js"]');
    let baseUrl = "";

    if (scriptEl && scriptEl.src) {
        baseUrl = scriptEl.src.replace('/script.js', '');
    } else {
        baseUrl = rootUrl + repoName;
    }

    // --- 1 & 2. HEADER VE FOOTER'I PARALEL YÜKLE ---
    const fetchHeader = fetch(baseUrl + '/components/header.html')
        .then(res => (res.ok ? res.text() : null))
        .catch(e => {
            console.log("Header yüklenemedi", e);
            return null;
        });

    const fetchFooter = fetch(baseUrl + '/components/footer.html')
        .then(res => (res.ok ? res.text() : null))
        .catch(e => {
            console.log("Footer yüklenemedi", e);
            return null;
        });

    const bannerDiv = document.getElementById('global-banner');
    const fetchBanner = bannerDiv
        ? fetch(baseUrl + '/components/banner.html')
            .then(res => (res.ok ? res.text() : null))
            .catch(e => {
                console.log("Banner yüklenemedi", e);
                return null;
            })
        : Promise.resolve(null);

    const [headerText, footerText, bannerText] = await Promise.all([
        fetchHeader,
        fetchFooter,
        fetchBanner
    ]);

    const headerEl = document.getElementById('global-header');
    if (headerEl && headerText && !headerText.includes("404")) {
        headerEl.innerHTML = headerText;

        // Menü geldikten sonra fonksiyonları çalıştır
        setActiveLink();
        initMenu();
        initTheme(); // Tema modunu başlat
        initLanguage(); // Dil desteğini başlat
    }

    const footerEl = document.getElementById('global-footer');
    if (footerEl && footerText && !footerText.includes("404")) {
        footerEl.innerHTML = footerText;
    }

    if (bannerDiv && bannerText && !bannerText.includes("404") && bannerText.trim().length > 5) {
        bannerDiv.innerHTML = bannerText;
    }

    // Geriye dönük uyumluluk için sınıfı koru
    document.body.classList.add('page-loaded');
}

/* =========================================
   TEMA YÖNETİMİ (DARK MODE)
   ========================================= */
function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');

    // 1. Kayıtlı tema varsa uygula
    if (currentTheme === 'dark' || currentTheme === 'light') {
        applyTheme(currentTheme);
    } else {
        applyTheme('light');
    }

    // 2. Inline onclick olmayan senaryolarda event bağla
    if (toggleBtn && !toggleBtn.getAttribute('onclick')) {
        toggleBtn.addEventListener('click', toggleTheme);
    }
}

function applyTheme(theme) {
    const icon = document.querySelector('#theme-toggle i');
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    if (icon) {
        icon.classList.toggle('fa-sun', theme === 'dark');
        icon.classList.toggle('fa-moon', theme !== 'dark');
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
}

// --- MENÜ VE LİNK FONKSİYONLARI ---
function setActiveLink() {
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const menuLinks = document.querySelectorAll('.nav-menu a');

    menuLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPath || linkHref.endsWith("/" + currentPath)) {
            link.classList.add('active');
            const parentDropdown = link.closest('.dropdown');
            if (parentDropdown) {
                const dropdownLink = parentDropdown.querySelector('a');
                if (dropdownLink) {
                    dropdownLink.classList.add('active');
                }
            }
        }
    });
}

function initMenu() {
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.getElementById('hamburgerBtn') || document.querySelector('.hamburger');

    if (hamburger && navMenu) {
        // Hamburger menüsünü aç/kapat
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Menüdeki linklere tıklama olayları
        navMenu.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;

            const isDropdownToggle = link.classList.contains('dropdown-toggle');

            if (isDropdownToggle) {
                e.preventDefault(); // Sayfanın başına gitmesini engelle (Masaüstü, tahta ve mobil için)
                e.stopPropagation();
                const dropdown = link.parentElement;
                const isOpen = dropdown.classList.toggle('open');
                link.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            } else {
                // Normal bir linke veya alt menüdeki bir linke tıklandıysa açık menüleri kapat
                closeDropdowns();
                closeMenu();
            }
        });

        // Menü dışına dokunulduğunda / tıklandığında veya ESC tuşunda açık dropdown ve mobil menüyü kapat
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#navMenu') && !e.target.closest('.hamburger')) {
                closeDropdowns();
                closeMenu();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeDropdowns();
                closeMenu();
            }
        });
    }
}

function closeDropdowns() {
    document.querySelectorAll('.dropdown.open').forEach(dd => {
        dd.classList.remove('open');
        const toggle = dd.querySelector('.dropdown-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
}

function toggleMenu() {
    const hamburger = document.getElementById('hamburgerBtn') || document.querySelector('.hamburger');
    const navMenu = document.getElementById('navMenu');

    if (!hamburger || !navMenu) {
        return;
    }

    hamburger.classList.toggle('active');
    const isOpen = navMenu.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

function closeMenu() {
    const hamburger = document.getElementById('hamburgerBtn') || document.querySelector('.hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    }
}

function closeBanner() {
    const banner = document.getElementById('global-banner');
    if (banner) {
        banner.style.display = 'none';
    }
}

/* =========================================
   DİL YÖNETİMİ (i18n)
   ========================================= */
function initLanguage() {
    const toggleBtn = document.getElementById('lang-toggle');
    const currentLang = localStorage.getItem('language') || 'tr';

    // Eğer translations yüklü değilse dinamik olarak yükle
    if (typeof translations === 'undefined') {
        const scriptEl = document.querySelector('script[src*="script.js"]');
        let baseUrl = "";
        if (scriptEl && scriptEl.src) {
            baseUrl = scriptEl.src.replace('/script.js', '');
        } else {
            baseUrl = window.location.origin + "/hasbierdogmus.github.io";
        }

        const script = document.createElement('script');
        script.src = baseUrl + '/translations.js';
        script.onload = () => {
            applyLanguage(currentLang);
            bindLanguageToggle(toggleBtn);
        };
        document.head.appendChild(script);
    } else {
        // Mevcut dili uygula
        applyLanguage(currentLang);
        bindLanguageToggle(toggleBtn);
    }
}

function bindLanguageToggle(toggleBtn) {
    if (toggleBtn && !toggleBtn.getAttribute('data-listener')) {
        toggleBtn.addEventListener('click', toggleLanguage);
        toggleBtn.setAttribute('data-listener', 'true');
    }
}

function applyLanguage(lang) {
    if (typeof translations === 'undefined') {
        console.warn("translations.js yüklenemedi.");
        return;
    }

    const dict = translations[lang];
    if (!dict) return;

    // Tüm data-i18n etiketli elementleri bul
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
            el.innerHTML = dict[key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key]) {
            el.placeholder = dict[key];
        }
    });

    // Html lang özelliğini güncelle
    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);

    // Buton metnini güncelle (Türkçe'deyken 'EN', İngilizce'deyken 'TR' göster)
    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) {
        toggleBtn.textContent = lang === 'tr' ? 'EN' : 'TR';
    }
}

function toggleLanguage() {
    const currentLang = localStorage.getItem('language') || 'tr';
    const nextLang = currentLang === 'tr' ? 'en' : 'tr';
    applyLanguage(nextLang);
}