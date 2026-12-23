// Wait for DOM ready
document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    initThemeToggle();
    initProjects();
    initImageLightbox();
    initScrollReveal();
    initSmoothScroll();
    setCurrentYear();
});

// ===== NAVBAR =====
function initNavbar() {
    var menuToggle = document.getElementById('mobile-menu');
    var navMenu = document.getElementById('primary-menu') || document.querySelector('.nav-menu');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var navbar = document.querySelector('.navbar');
    var navMore = document.querySelector('.nav-more');
    var navMoreToggle = document.getElementById('nav-more-toggle');
    var navBreakpoint = 768;

    function setMoreState(isOpen) {
        if (!navMore || !navMoreToggle) return;
        navMore.classList.toggle('open', isOpen);
        navMoreToggle.setAttribute('aria-expanded', String(isOpen));
    }

    function setMenuState(isOpen) {
        if (!menuToggle || !navMenu) return;
        menuToggle.classList.toggle('active', isOpen);
        navMenu.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        if (window.innerWidth <= navBreakpoint) {
            navMenu.setAttribute('aria-hidden', String(!isOpen));
            navMenu.toggleAttribute('inert', !isOpen);
        } else {
            navMenu.removeAttribute('aria-hidden');
            navMenu.removeAttribute('inert');
        }
        document.body.classList.toggle('mobile-menu-open', isOpen);
    }

    if (menuToggle && navMenu) {
        setMenuState(false);

        menuToggle.addEventListener('click', function () {
            var isOpen = menuToggle.classList.contains('active');
            setMenuState(!isOpen);
        });

        navLinks.forEach(function (link) {
            if (link === navMoreToggle) return;
            link.addEventListener('click', function () {
                setMenuState(false);
                setMoreState(false);
            });
        });

        if (navMore && navMoreToggle) {
            navMoreToggle.addEventListener('click', function (event) {
                event.stopPropagation();
                setMoreState(!navMore.classList.contains('open'));
            });
        }

        document.addEventListener('click', function (event) {
            var target = event.target;
            if (!(target instanceof Element)) return;
            if (navMore && navMore.classList.contains('open') && !target.closest('.nav-more')) {
                setMoreState(false);
            }
            if (!menuToggle.classList.contains('active')) return;
            if (target.closest('.nav-right')) return;
            setMenuState(false);
        });

        window.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                setMenuState(false);
                setMoreState(false);
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > navBreakpoint) {
                setMenuState(false);
            } else {
                setMoreState(false);
                setMenuState(menuToggle.classList.contains('active'));
            }
        });
    }

    if (navbar) {
        var updateNavbarState = function () {
            navbar.classList.toggle('scrolled', window.scrollY > 24);
        };
        updateNavbarState();
        window.addEventListener('scroll', updateNavbarState, { passive: true });
    }

    initActiveSectionHighlighting(navLinks);
}

function initActiveSectionHighlighting(navLinks) {
    var hashLinks = navLinks.filter(function (link) {
        var href = link.getAttribute('href') || '';
        return href.charAt(0) === '#' && href.length > 1;
    });

    if (!hashLinks.length) return;

    var sectionIds = hashLinks.map(function (link) {
        return (link.getAttribute('href') || '').slice(1);
    });

    var sections = sectionIds
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    if (!sections.length) return;

    function setActiveById(id) {
        var moreHasActive = false;
        hashLinks.forEach(function (link) {
            var active = link.getAttribute('href') === '#' + id;
            link.classList.toggle('active', active);
            if (active) {
                link.setAttribute('aria-current', 'location');
                if (link.closest('.nav-more-menu')) moreHasActive = true;
            } else {
                link.removeAttribute('aria-current');
            }
        });
        var navMoreEl = document.querySelector('.nav-more');
        if (navMoreEl) navMoreEl.classList.toggle('has-active', moreHasActive);
    }

    if ('IntersectionObserver' in window) {
        var visible = new Set();
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    visible.add(entry.target.id);
                } else {
                    visible.delete(entry.target.id);
                }
            });

            for (var i = 0; i < sections.length; i += 1) {
                if (visible.has(sections[i].id)) {
                    setActiveById(sections[i].id);
                    break;
                }
            }
        }, {
            root: null,
            rootMargin: '-42% 0px -42% 0px',
            threshold: 0
        });

        sections.forEach(function (section) {
            observer.observe(section);
        });
    }
}

// ===== THEME TOGGLE =====
function initThemeToggle() {
    var toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    var icon = toggle.querySelector('i');
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (_) { /* Storage may be disabled. */ }
    var darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        var isDark = theme === 'dark';

        if (icon) {
            icon.classList.toggle('fa-sun', isDark);
            icon.classList.toggle('fa-moon', !isDark);
        }

        toggle.setAttribute('aria-pressed', String(isDark));
        toggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    if (saved === 'dark' || saved === 'light') {
        applyTheme(saved);
    } else {
        applyTheme(darkMediaQuery.matches ? 'dark' : 'light');
    }

    toggle.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (_) { /* Theme still changes for this page. */ }
    });

    darkMediaQuery.addEventListener('change', function (event) {
        var currentPreference = null;
        try { currentPreference = localStorage.getItem('theme'); } catch (_) { /* Storage may be disabled. */ }
        if (!currentPreference) {
            applyTheme(event.matches ? 'dark' : 'light');
        }
    });
}

// ===== PROJECTS =====
function initProjects() {
    var accordionContainer = document.querySelector('.projects-accordion');
    if (!accordionContainer) return;

    var projects = [
        {
            title: 'Agentic AI Eval Harness',
            shortDesc: 'CI regression gates for multi-step AI agents.',
            problem: 'Multi-step AI agents can fail silently due to prompt adjustments and non-deterministic model responses, requiring systematic trajectory regression testing.',
            constraint: 'The suite must be repeatable, cover multiple orchestration patterns, and flag regressions in CI without depending on a paid LLM for every run.',
            approach: 'Adapters capture agent trajectories; deterministic checks, behavioral verifiers and optional LLM judges score them. The CLI compares regressions and supports fail-closed CI gates.',
            numbers: '280 generated, hash-pinned cases (56 per pattern): ReAct 50/56, Plan-and-Execute 41/56, Supervisor 45/56, Swarm 46/56, Map-Reduce 43/56. These are scripted-backend results; they do not establish live-model effectiveness.',
            improve: 'Compare live models on human-reviewed cases, with repeated runs and cost and latency measurements.',
            impact: [
                { number: '280', label: 'Golden Cases' },
                { number: '50/56', label: 'ReAct · Scripted' },
                { number: '1', label: 'Runtime Dep (PyYAML)' }
            ],
            tags: ['Agentic AI', 'AI Evaluation', 'LangGraph', 'pytest', 'CI/CD Gate', 'LLM-as-a-Judge', 'Python'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/Agentic-AI-Eval-Harness',
            badge: 'AI Evaluation'
        },
        {
            title: 'Agentic RAG Platform',
            shortDesc: 'A reference implementation of document retrieval with access controls and citation checks.',
            problem: 'Document retrieval systems risk retrieval degradation, uncited statements, and unauthorized cross-tenant document exposure.',
            constraint: 'Requires dynamic query decomposition, SQL-layer tenant filtering in integration test suite, citation verification against retrieved chunks, and structured telemetry.',
            approach: 'Reference implementation: Next.js + FastAPI with query planning, hybrid retrieval (dense pgvector + lexical Postgres full-text search fused via Reciprocal Rank Fusion), BGE cross-encoder reranking, and citation checks against retrieved evidence.',
            numbers: 'Hybrid RAG (dense vectors + PostgreSQL full-text search via RRF) · Cross-Encoder Reranking · Pre-retrieval SQL filtering (tenant isolation tested in integration tests) · OpenTelemetry & Langfuse tracing',
            improve: 'Test retrieval and citation quality on a representative corpus, then measure latency and cost under live workloads.',
            impact: [
                { number: 'RRF', label: 'Hybrid Fusion' },
                { number: 'SQL-layer', label: 'RBAC (Tested)' },
                { number: 'OTel', label: 'Telemetry' }
            ],
            tags: ['Agentic RAG', 'FastAPI', 'pgvector', 'PostgreSQL FTS', 'Cross-Encoder', 'OpenTelemetry', 'Langfuse', 'Docker'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/Agentic-RAG-Platform',
            badge: 'Reference Implementation'
        },
        {
            title: 'Bangla Diarizz',
            shortDesc: 'Bengali speaker diarization for long-form audio.',
            problem: 'Exploring speaker diarization for Bengali long-form audio where off-the-shelf models encounter elevated error rates on conversational in-domain audio.',
            constraint: 'Limited labeled Bengali conversational data; evaluated under CPU execution conditions.',
            approach: 'Fine-tuned the pyannote segmentation model on the challenge dataset, replaced speaker embeddings with WeSpeaker ResNet34-LM, and stitched short within-speaker gaps to reduce fragmentation.',
            numbers: 'On 14 test files, runtime fell from 82 to 36 minutes (56% reduction). The manuscript reports diarization error and the evaluation conditions.',
            improve: 'Extend labeled data via semi-supervised bootstrapping using high-confidence outputs. Explore streaming inference for conversational audio.',
            impact: [
                { number: '56%', label: 'Less Runtime' },
                { number: '14', label: 'Test Files' },
                { number: 'Speech', label: 'Bengali Domain' }
            ],
            tags: ['PyTorch', 'pyannote', 'WeSpeaker', 'Speaker Diarization'],
            paper: 'https://www.researchgate.net/publication/401194830_Bangla_Diarizz_Domain-Adapted_Speaker_Diarization_for_Bengali_Long-Form_Audio',
            model: 'https://huggingface.co/AdilShamim8/Bangla_Diarizz/tree/main',
            code: null,
            demo: null,
            badge: 'Speech AI'
        },
        {
            title: 'QuantScope',
            shortDesc: 'Stock analysis with replaceable LLM providers and fallback handling.',
            problem: 'Financial analysis tools relying on a single LLM API risk disruption when that provider encounters downtime or rate limits.',
            constraint: 'Core analysis modules must function independently of any single LLM vendor, with automated tests covering calculations and provider fallbacks.',
            approach: 'Separation of concerns: core calculation layer (indicators, risk metrics, data) has zero LLM dependencies. Built an orchestration layer with provider fallback chains and template-based fallback handling.',
            numbers: 'Documented provider fallback and template fallback keep explanations available when an LLM is down. No claim of trading performance.',
            improve: 'Exercise provider failure paths with controlled faults, and measure response quality, latency, and stale-data handling.',
            impact: [
                { number: 'LLM', label: 'Provider Fallback' },
                { number: 'Template', label: 'Offline Explanation' },
                { number: 'Core', label: 'Decoupled' }
            ],
            tags: ['Python', 'FastAPI', 'LangChain', 'Docker', 'pytest', 'Multi-LLM'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/QuantScope',
            badge: 'AI and Finance'
        },
        {
            title: 'Production ML Pipeline',
            shortDesc: 'A reproducible price-prediction pipeline with experiment tracking and API serving.',
            problem: 'Machine learning workflows kept solely in notebooks lack automated stage transitions, reproducible runs, and versioned experiment tracking.',
            constraint: 'Separate data preparation, training, evaluation, and model deployment into reproducible stages.',
            approach: 'ZenML orchestrates data ingestion, cleaning, feature engineering, outlier handling, train/test split, model training and evaluation. MLflow tracks metrics and supplies the model deployment service.',
            numbers: 'The reference pipeline records MSE and R² in MLflow and includes deployment and inference scripts.',
            improve: 'Record a reproducible held-out baseline, verify training/serving parity and add tests for data drift.',
            impact: [
                { number: 'ZenML', label: 'Orchestration' },
                { number: 'MLflow', label: 'Experiment Tracking' },
                { number: 'MSE / R²', label: 'Model Metrics' }
            ],
            tags: ['ZenML', 'MLflow', 'Python', 'MLOps'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/Prices_Predictor_System',
            badge: 'Reference Implementation'
        },
        {
            title: 'Training Data Bot',
            shortDesc: 'Document processing for fine-tuning dataset preparation.',
            problem: 'Preparing fine-tuning datasets from varied source formats requires parsing, chunking, and formatting into instruction-response pairs.',
            constraint: 'Handle PDF, text, directories and URLs consistently and preserve structured records for training.',
            approach: 'Collect and process source documents, generate QA, classification and summarization examples, score quality, optionally filter records, then export datasets.',
            numbers: 'Supports JSONL, JSON and CSV export, quality reports, and optional training, validation and test splits. The docs do not establish downstream model improvements.',
            improve: 'Compare quality scores against human-reviewed samples and check duplicate or leaked records before training.',
            impact: [
                { number: '3', label: 'Task Types' },
                { number: '3', label: 'Export Formats' },
                { number: 'Quality', label: 'Scoring & Filtering' }
            ],
            tags: ['LLM Engineering', 'Fine-Tuning', 'PDF Ingestion', 'Quality Scoring', 'Python'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/Training_Data_Bot',
            badge: 'Data Preparation'
        },
        {
            title: 'NeuroBridge',
            shortDesc: 'Middleware that adapts AI responses to cognitive and reading preferences.',
            problem: 'A single presentation style can make AI output difficult to read or navigate for people with different cognitive preferences.',
            constraint: 'Support configurable user preferences, multiple response formats and integration with existing LLM applications.',
            approach: 'A profile engine and transformation layer adapt response structure, tone and complexity; memory and format adapters preserve preferences and connect to the application.',
            numbers: 'The repository includes a cognitive profile engine, response transformations, persistence, integrations and demos. User outcome improvements have not been established.',
            improve: 'Evaluate comprehension and usability with consenting users, with attention to accessibility, privacy and user control.',
            impact: [
                { number: 'Profile', label: 'Preferences' },
                { number: 'Transform', label: 'Response Layer' },
                { number: 'Memory', label: 'Persistence' }
            ],
            tags: ['Python', 'Cognitive Accessibility', 'LangChain', 'Middleware'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/NeuroBridge',
            badge: 'Accessibility'
        },
        {
            title: 'Transformer Architecture',
            shortDesc: 'A PyTorch reproduction of GPT-2 based on nanoGPT.',
            problem: 'Using LLMs exclusively through APIs abstracts away fundamental architecture, limiting low-level inspection and custom model training.',
            constraint: 'Reconstruct core transformer blocks from first principles in PyTorch, referencing Andrej Karpathy\'s educational nanoGPT implementation.',
            approach: 'Step-by-step educational reproduction: implemented custom multi-head causal self-attention, layer normalization, residual connections, and training loop in PyTorch.',
            numbers: 'GPT-2 architecture (124M parameter configuration) · Educational reproduction · Credited to Andrej Karpathy\'s nanoGPT',
            improve: 'Publish a reproducible training run with loss curves and generation samples, separating model configuration from training results.',
            impact: [
                { number: 'PyTorch', label: 'From Scratch' },
                { number: '124M', label: 'Param Config' },
                { number: 'nanoGPT', label: 'Original Source' }
            ],
            tags: ['PyTorch', 'Transformers', 'Deep Learning', 'Custom Training'],
            paper: null,
            demo: null,
            code: 'https://github.com/AdilShamim8/GPT',
            badge: 'Learning Project'
        }
    ];

    accordionContainer.innerHTML = '';
    var fragment = document.createDocumentFragment();

    projects.forEach(function (project, index) {
        var item = document.createElement('div');
        item.className = 'accordion-item reveal';
        
        var projectNum = (index + 1).toString().padStart(2, '0');

        // Build Links
        var linksHtml = '';
        if (project.paper) {
            linksHtml += '<a href="' + project.paper + '" class="accordion-link" target="_blank" rel="noopener noreferrer"><i class="fas fa-file-alt"></i> View manuscript <i class="fas fa-arrow-up-right-from-square link-arrow"></i></a>';
        }
        if (project.model) {
            linksHtml += '<a href="' + project.model + '" class="accordion-link" target="_blank" rel="noopener noreferrer">Trained model <i class="fas fa-arrow-up-right-from-square link-arrow"></i></a>';
        }
        if (project.demo) {
            linksHtml += '<a href="' + project.demo + '" class="accordion-link" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> Live Demo <i class="fas fa-arrow-up-right-from-square link-arrow"></i></a>';
        }
        if (project.code) {
            linksHtml += '<a href="' + project.code + '" class="accordion-link" target="_blank" rel="noopener noreferrer"><i class="fab fa-github"></i> Code <i class="fas fa-arrow-up-right-from-square link-arrow"></i></a>';
        }

        // Build Impact Metrics
        var impactHtml = '';
        if (project.impact && project.impact.length) {
            impactHtml = '<div class="accordion-metrics">';
            project.impact.forEach(function(stat) {
                impactHtml += '<div class="metric-item"><span class="metric-number">' + stat.number + '</span><span class="metric-label">' + stat.label + '</span></div>';
            });
            impactHtml += '</div>';
        }

        var badgeHtml = project.badge ? '<span class="accordion-badge">' + project.badge + '</span>' : '';

        // Display standardized short description
        var headerDescription = project.shortDesc || project.problem.split('—')[0] || project.problem;

        item.innerHTML = 
            '<button class="accordion-header" id="acc-btn-' + index + '" aria-expanded="false" aria-controls="acc-panel-' + index + '">' +
                '<span class="accordion-num">' + projectNum + '</span>' +
                '<div class="accordion-title-wrap">' +
                    '<h3 class="accordion-title">' + project.title + '</h3>' +
                    badgeHtml +
                '</div>' +
                '<span class="accordion-desc-short">' + headerDescription + '</span>' +
                '<span class="accordion-icon"><i class="fas fa-chevron-down"></i></span>' +
            '</button>' +
            '<div class="accordion-body" id="acc-panel-' + index + '" role="region" aria-labelledby="acc-btn-' + index + '">' +
                '<div class="accordion-body-inner">' +
                    '<div class="accordion-col-left">' +
                        '<div class="accordion-section">' +
                            '<h4 class="accordion-section-title">Problem</h4>' +
                            '<p>' + project.problem + '</p>' +
                        '</div>' +
                        '<div class="accordion-section">' +
                            '<h4 class="accordion-section-title">Constraint</h4>' +
                            '<p>' + project.constraint + '</p>' +
                        '</div>' +
                        '<div class="accordion-section">' +
                            '<h4 class="accordion-section-title">Approach</h4>' +
                            '<p>' + project.approach + '</p>' +
                        '</div>' +
                        '<div class="accordion-section">' +
                            '<h4 class="accordion-section-title">Result</h4>' +
                            '<p>' + project.numbers + '</p>' +
                        '</div>' +
                        (project.improve ? '<div class="accordion-section"><h4 class="accordion-section-title">What I\'d Improve Next</h4><p>' + project.improve + '</p></div>' : '') +
                        (project.thesis ? '<div class="accordion-section accordion-thesis"><p class="accordion-thesis-text"><i class="fas fa-lightbulb" aria-hidden="true"></i> ' + project.thesis + '</p></div>' : '') +
                        '<div class="accordion-tags">' +
                            project.tags.map(function(tag) { return '<span class="accordion-tag">' + tag + '</span>'; }).join('') +
                        '</div>' +
                        '<div class="accordion-links">' + linksHtml + '</div>' +
                    '</div>' +
                    '<div class="accordion-col-right">' +
                        '<h4 class="accordion-section-title">Impact</h4>' +
                        impactHtml +
                    '</div>' +
                '</div>' +
            '</div>';

        var header = item.querySelector('.accordion-header');
        header.addEventListener('click', function() {
            var isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            // Close all other accordions
            var allItems = accordionContainer.querySelectorAll('.accordion-item');
            allItems.forEach(function(otherItem) {
                if (otherItem !== item) {
                    var otherBody = otherItem.querySelector('.accordion-body');
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
                    if (otherBody) {
                        otherBody.setAttribute('inert', '');
                        otherBody.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(function(el) {
                            el.setAttribute('tabindex', '-1');
                        });
                    }
                    var icon = otherItem.querySelector('.accordion-icon i');
                    icon.classList.remove('fa-chevron-up');
                    icon.classList.add('fa-chevron-down');
                }
            });

            // Toggle current accordion
            var body = item.querySelector('.accordion-body');
            if (!isExpanded) {
                item.classList.add('active');
                this.setAttribute('aria-expanded', 'true');
                if (body) {
                    body.removeAttribute('inert');
                    body.querySelectorAll('[tabindex="-1"]').forEach(function(el) {
                        el.removeAttribute('tabindex');
                    });
                }
                var icon = this.querySelector('.accordion-icon i');
                icon.classList.remove('fa-chevron-down');
                icon.classList.add('fa-chevron-up');
            } else {
                item.classList.remove('active');
                this.setAttribute('aria-expanded', 'false');
                if (body) {
                    body.setAttribute('inert', '');
                    body.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(function(el) {
                        el.setAttribute('tabindex', '-1');
                    });
                }
                var icon = this.querySelector('.accordion-icon i');
                icon.classList.remove('fa-chevron-up');
                icon.classList.add('fa-chevron-down');
            }
        });

        // Ensure focusable children in closed panels start hidden
        var initialBody = item.querySelector('.accordion-body');
        if (initialBody) {
            initialBody.setAttribute('inert', '');
            initialBody.querySelectorAll('a, button, input, select, textarea').forEach(function(el) {
                el.setAttribute('tabindex', '-1');
            });
        }

        fragment.appendChild(item);
    });

    accordionContainer.appendChild(fragment);
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
    var elements = Array.prototype.slice.call(document.querySelectorAll('.reveal, .exp-item, .skill-group, .blog-item, .cert-item, .philosophy-content, .sj-kaggle-cta'));
    if (!elements.length) return;

    elements.forEach(function (element) {
        if (!element.classList.contains('reveal')) {
            element.classList.add('reveal');
        }
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        elements.forEach(function (element) {
            element.classList.add('visible');
        });
        return;
    }

    if ('IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            });
        }, {
            root: null,
            threshold: 0.12,
            rootMargin: '0px 0px -30px 0px'
        });

        elements.forEach(function (element) {
            revealObserver.observe(element);
        });
        return;
    }

    function revealByScroll() {
        elements.forEach(function (element) {
            var rect = element.getBoundingClientRect();
            if (rect.top < window.innerHeight - 60) {
                element.classList.add('visible');
            }
        });
    }

    window.addEventListener('scroll', revealByScroll, { passive: true });
    revealByScroll();
}

// ===== YEAR =====
function setCurrentYear() {
    var element = document.getElementById('current-year');
    if (element) {
        element.textContent = new Date().getFullYear();
    }
}

// ===== IMAGE LIGHTBOX =====
function initImageLightbox() {
    var selector = '.hero-photo, .project-card-image, .story-photo';
    if (document.querySelector('.image-lightbox')) return;

    var overlay = document.createElement('div');
    overlay.className = 'image-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-label', 'Expanded image viewer');
    overlay.innerHTML =
        '<button class="lightbox-close" type="button" aria-label="Close expanded image">&times;</button>' +
        '<img class="lightbox-image" alt="Expanded image">';

    document.body.appendChild(overlay);

    var lightboxImage = overlay.querySelector('.lightbox-image');
    var closeButton = overlay.querySelector('.lightbox-close');
    var lastFocusedElement = null;

    function openLightbox(sourceImage) {
        lastFocusedElement = document.activeElement;
        lightboxImage.src = sourceImage.getAttribute('src') || '';
        lightboxImage.alt = sourceImage.getAttribute('alt') || 'Expanded image';
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeButton.focus();
    }

    function closeLightbox() {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocusedElement instanceof HTMLElement) {
            lastFocusedElement.focus();
        }
    }

    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!(target instanceof Element)) return;
        if (target.matches(selector)) {
            openLightbox(target);
        }
    });

    document.querySelectorAll(selector).forEach(function (image) {
        image.setAttribute('tabindex', '0');
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', 'Open image in full screen');
        image.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openLightbox(image);
            }
        });
    });

    closeButton.addEventListener('click', closeLightbox);

    overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && overlay.classList.contains('active')) {
            closeLightbox();
        }
    });
}

// ===== SMOOTH SCROLL =====
function initSmoothScroll() {
    var anchors = document.querySelectorAll('a[href^="#"]');

    anchors.forEach(function (anchor) {
        anchor.addEventListener('click', function (event) {
            var hash = anchor.getAttribute('href') || '';
            if (hash.length < 2) return;

            var target = document.getElementById(hash.slice(1));
            if (!target) return;

            event.preventDefault();
            window.scrollTo({
                top: target.getBoundingClientRect().top + window.scrollY - 80,
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
            });
            history.replaceState(null, '', hash);
        });
    });
}
