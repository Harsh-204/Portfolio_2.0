/* ============================================
   PAGES — Section content rendering
   ============================================ */

const Pages = (() => {
  // Page metadata — titles, subtitles, icons, and color accents
  const PAGE_META = {
    about: {
      title: 'The Knowledge Kingdom',
      subtitle: 'About Me — Personal Story & Background',
      icon: '🏰',
      accent: '#6b8e5a',
    },
    skills: {
      title: 'The Technology Fortress',
      subtitle: 'Skills — Tools, Languages & Expertise',
      icon: '⚔️',
      accent: '#4a7ab5',
    },
    projects: {
      title: 'The Innovation Capital',
      subtitle: 'Projects — Creations & Achievements',
      icon: '📖',
      accent: '#c9a84c',
    },
    experience: {
      title: 'The Harbor City',
      subtitle: 'Experience — Professional Journey',
      icon: '⚓',
      accent: '#7a6a5a',
    },
    certificates: {
      title: 'The Academy District',
      subtitle: 'Certificates — Awards & Accomplishments',
      icon: '🏛️',
      accent: '#8a6ab5',
    },
    contact: {
      title: 'The Grand Gateway',
      subtitle: 'Contact — Connect & Communicate',
      icon: '🚪',
      accent: '#5a8a7a',
    },
  };

  let pageContent = null;
  let pageScrollContent = null;

  function init() {
    pageContent = document.getElementById('page-content');
    pageScrollContent = document.getElementById('page-scroll-content');
  }

  /**
   * Render a section page
   * @param {string} key — location key (about, skills, etc.)
   * @param {Object} loc — location data from MapInteractions
   */
  function renderPage(key, loc) {
    const meta = PAGE_META[key];
    if (!meta || !pageContent) return;

    // Cleanup previous page module if applicable
    if (typeof AboutPage !== 'undefined') AboutPage.destroy();

    // Route to page-specific renderer, or fallback to placeholder
    if (key === 'about') {
      renderAboutPage(meta);
    } else if (key === 'contact') {
      renderContactPage(meta);
    } else if (key === 'certificates') {
      renderCertificatesPage(meta);
    } else if (key === 'experience') {
      renderExperiencePage(meta);
    } else {
      renderPlaceholder(meta);
    }

    // Scroll to top of content
    pageContent.scrollTop = 0;

    // Initialize/Reset Animations for the new page content
    if (typeof Animations !== 'undefined') {
      Animations.reset();
    }
  }

  /* ---- Placeholder (other sections) ---- */
  function renderPlaceholder(meta) {
    pageScrollContent.innerHTML = `
      <header class="page-header">
        <h1 class="page-title">${meta.title}</h1>
        <p class="page-subtitle">${meta.subtitle}</p>
      </header>
      <div class="page-body">
        <div class="page-placeholder">
          <span class="page-placeholder-icon">${meta.icon}</span>
          <p>This region is being constructed...</p>
          <p style="font-size: 0.85rem; margin-top: 0.5rem; opacity: 0.6;">
            Content coming soon, brave traveler.
          </p>
        </div>
      </div>
    `;
  }

  /* ============================================
     EXPERIENCE — The Harbor City
     ============================================ */
  function renderExperiencePage(meta) {
    pageScrollContent.innerHTML = `
      <header class="page-header reveal">
        <h1 class="page-title">${meta.title}</h1>
        <p class="page-subtitle">${meta.subtitle}</p>
      </header>
      <div class="page-body">
        <div class="experience-list">
          
          <div class="experience-card reveal">
            <div class="experience-header">
              <div class="experience-icon">📷</div>
              <div class="experience-title-group">
                <h3 class="experience-title">Photography Team — Core Member</h3>
                <h4 class="experience-company">Matrix Club, VIT Bhopal</h4>
              </div>
            </div>
            <div class="experience-body">
              <p>As a Core Member of the Photography Team at Matrix Club, VIT Bhopal, I play an active role in documenting campus events, workshops, cultural activities, and college fests through photography and visual storytelling. Beyond capturing moments, I specialize in post-production and video editing, creating promotional videos, event highlights, and social media content that effectively showcase the club's activities. Working closely with fellow creatives and organizers, I contribute to building the club's digital presence through engaging visual content, helping increase audience interaction and strengthen the impact of campus events.</p>
            </div>
            <div class="experience-footer">
              <a href="Appointment letters1-22.pdf" target="_blank" rel="noopener noreferrer" class="btn-medieval cert-btn">📜 View Appointment Letter</a>
            </div>
          </div>

          <div class="experience-card reveal">
            <div class="experience-header">
              <div class="experience-icon">⚙️</div>
              <div class="experience-title-group">
                <h3 class="experience-title">ServiceNow Virtual Internship</h3>
                <h4 class="experience-company">ServiceNow University &amp; AICTE</h4>
              </div>
            </div>
            <div class="experience-body">
              <p>During the ServiceNow Virtual Internship Program, organized by ServiceNow University in collaboration with AICTE and SmartBridge, I gained hands-on exposure to enterprise workflow automation and digital transformation technologies. The internship provided practical experience with ServiceNow Administration Fundamentals, platform configuration, user management, and workflow design. I explored Agentic AI concepts, automated business processes using Flow Designer, and learned testing methodologies through the Automated Test Framework (ATF). Additionally, I completed modules focused on reporting, system administration, and CSA examination preparation, developing a strong foundation in modern enterprise service management and workflow automation practices.</p>
            </div>
            <div class="experience-footer">
              <a href="Certificates/certificate.pdf" target="_blank" rel="noopener noreferrer" class="btn-medieval cert-btn">📜 View Certificate</a>
            </div>
          </div>

        </div>
      </div>
    `;
  }

  /* ============================================
     CERTIFICATES — The Hall of Records
     ============================================ */
  function renderCertificatesPage(meta) {
    const certs = [
      { name: 'Applied Machine Learning', file: 'Applied Machine Learning Certificate.pdf', icon: '🤖' },
      { name: 'Cloud Computing (NPTEL)', file: 'cloud computing (NPTEL CERT.).pdf', icon: '☁️' },
      { name: 'Servicenow (internship)', file: 'certificate.pdf', icon: '📜' },
      { name: 'Problem Solving Basic', file: 'problem_solving_basic certificate.pdf', icon: '🧩' },
      { name: 'Python Basic', file: 'python_basic certificate.pdf', icon: '🐍' },
      { name: 'Open Source Software', url: 'https://admin.vityarthi.com/certificate/87bWVPkZLetr', icon: '🎓' },
      { name: 'Programming in Java', url: 'https://admin.vityarthi.com/certificate/JOn61CFT7Wj8', icon: '☕' }
    ];

    let certCards = certs.map(c => {
      const link = c.url ? c.url : `Certificates/${encodeURIComponent(c.file)}`;
      const downloadAttr = c.url ? '' : 'download';
      return `
      <div class="certificate-card">
        <div class="cert-icon">${c.icon}</div>
        <h3 class="cert-name">${c.name}</h3>
        <a href="${link}" ${downloadAttr} class="btn-medieval cert-btn" ${c.url ? 'target="_blank" rel="noopener noreferrer"' : ''}>${c.url ? 'Open Link' : 'Download'}</a>
        <a href="${link}" target="_blank" rel="noopener noreferrer" class="btn-medieval cert-btn">View</a>
      </div>
      `;
    }).join('');

    pageScrollContent.innerHTML = `
      <header class="page-header">
        <h1 class="page-title">${meta.title}</h1>
        <p class="page-subtitle">${meta.subtitle}</p>
      </header>
      <div class="page-body">
        <div class="certificates-grid">
          ${certCards}
        </div>
      </div>
    `;
  }

  /* ============================================
     CONTACT — The Courier's Post
     ============================================ */
  function renderContactPage(meta) {
    pageScrollContent.innerHTML = `
      <header class="page-header">
        <h1 class="page-title">${meta.title}</h1>
        <p class="page-subtitle">${meta.subtitle}</p>
      </header>
      <div class="page-body">
        <div class="contact-section">
          <ul class="contact-links">
            <li>
              <span class="contact-label">Email</span>
              <a href="mailto:harsh.24ml@gmail.com" class="contact-value">harsh.24ml@gmail.com</a>
            </li>
            <li>
              <span class="contact-label">LinkedIn</span>
              <a href="https://www.linkedin.com/in/harshhhsahu/" target="_blank" rel="noopener noreferrer" class="contact-value">Harsh Sahu</a>
            </li>
            <li>
              <span class="contact-label">GitHub</span>
              <a href="https://github.com/Harsh-204" target="_blank" rel="noopener noreferrer" class="contact-value">Harsh-204</a>
            </li>
            <li>
               <span class="contact-label">Contact No.</span>
               <span class="contact-value">8102397247</span>
            </li>
          </ul>
          
          <div class="resume-download-section" style="text-align: center; margin: var(--space-xl) 0;">
            <a href="Harsh_Resume.pdf" download class="btn-medieval">
              <span>📜</span> Download Scroll (Resume)
            </a>
          </div>

          <div class="contact-form-container">
            <h2 class="section-heading" style="margin-bottom: var(--space-md); font-family: var(--font-heading); color: var(--ink-dark); text-align: center;">Send a Message</h2>
            <form class="contact-form" onsubmit="event.preventDefault(); alert('Message sent via raven!');">
              <input type="text" placeholder="Your Name" required class="contact-input" />
              <input type="email" placeholder="Your Email" required class="contact-input" />
              <textarea placeholder="Your Message" required class="contact-textarea" rows="4"></textarea>
              <button type="submit" class="btn-medieval" style="width: 100%; justify-content: center;">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  /* ============================================
     ABOUT ME — The Knowledge Kingdom
     ============================================ */
  function renderAboutPage(meta) {
    pageScrollContent.innerHTML = `

      <!-- ===== HEADER ===== -->
      <header class="about-header reveal">
        <h1 class="page-title">${meta.title}</h1>
        <p class="page-subtitle">Every traveler carries a story. This is mine.</p>
        <div class="ornament-divider"><span>⚜</span></div>
      </header>

      <!-- ===== CYBER CARD ===== -->
      <section class="cyber-card-section reveal" aria-label="Cyber Card">
        <div class="cyber-container noselect">
          <div class="canvas">
            <div class="tracker tr-1"></div>
            <div class="tracker tr-2"></div>
            <div class="tracker tr-3"></div>
            <div class="tracker tr-4"></div>
            <div class="tracker tr-5"></div>
            <div class="tracker tr-6"></div>
            <div class="tracker tr-7"></div>
            <div class="tracker tr-8"></div>
            <div class="tracker tr-9"></div>
            <div class="tracker tr-10"></div>
            <div class="tracker tr-11"></div>
            <div class="tracker tr-12"></div>
            <div class="tracker tr-13"></div>
            <div class="tracker tr-14"></div>
            <div class="tracker tr-15"></div>
            <div class="tracker tr-16"></div>
            <div class="tracker tr-17"></div>
            <div class="tracker tr-18"></div>
            <div class="tracker tr-19"></div>
            <div class="tracker tr-20"></div>
            <div class="tracker tr-21"></div>
            <div class="tracker tr-22"></div>
            <div class="tracker tr-23"></div>
            <div class="tracker tr-24"></div>
            <div class="tracker tr-25"></div>
            <div id="card">
              <div class="card-content">
                <img src="id_card_2.jpeg" alt="Harsh Sahu" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; border-radius: 20px;">
                <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.3); z-index: 1; border-radius: 20px;"></div>
                <div class="card-glare"></div>
                <div class="cyber-lines">
                  <span></span><span></span><span></span><span></span>
                </div>

                <div class="glowing-elements">
                  <div class="glow-1"></div>
                  <div class="glow-2"></div>
                  <div class="glow-3"></div>
                </div>

                <div class="card-particles">
                  <span></span><span></span><span></span> <span></span><span></span><span></span>
                </div>
                <div class="corner-elements">
                  <span></span><span></span><span></span><span></span>
                </div>
                <div class="scan-line"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ===== TRAVELER PROFILE ===== -->
      <section class="profile-section reveal" aria-label="Traveler Profile">
        <div class="section-heading">
          <span class="section-icon" aria-hidden="true">📋</span>
          <h2>Traveler Profile</h2>
        </div>
        <div class="profile-grid reveal-stagger">
          <div class="profile-stat reveal">
            <div class="profile-stat-label">
              <span aria-hidden="true">👤</span> Name
            </div>
            <div class="profile-stat-value">Harsh Sahu</div>
          </div>
          <div class="profile-stat reveal">
            <div class="profile-stat-label">
              <span aria-hidden="true">⚔️</span> Role
            </div>
            <div class="profile-stat-value">Artificial Intelligence &amp; Machine Learning Student</div>
          </div>
          <div class="profile-stat reveal">
            <div class="profile-stat-label">
              <span aria-hidden="true">🏰</span> Current Guild
            </div>
            <div class="profile-stat-value">VIT Bhopal University</div>
          </div>
          <div class="profile-stat reveal">
            <div class="profile-stat-label">
              <span aria-hidden="true">🗺️</span> Current Quest
            </div>
            <div class="profile-stat-value">Building intelligent projects, exploring machine learning, and continuously learning emerging technologies.</div>
          </div>
          <div class="profile-stat full reveal">
            <div class="profile-stat-label">
              <span aria-hidden="true">🎯</span> Mission
            </div>
            <div class="profile-stat-value">To create impactful AI-powered solutions and become a highly skilled engineer through continuous learning and innovation.</div>
          </div>
        </div>
      </section>

      <div class="ornament-divider reveal"><span>✦</span></div>

      <!-- ===== THE TRAVELER'S TALE ===== -->
      <section class="story-section reveal" aria-label="The Traveler's Tale">
        <div class="section-heading">
          <span class="section-icon" aria-hidden="true">📖</span>
          <h2>The Traveler's Tale</h2>
        </div>
        <div class="story-journal reveal">
          <p>Every journey begins with curiosity.</p>
          <p>My interest in technology gradually evolved into a passion for Artificial Intelligence and Machine Learning. What started as learning concepts soon became building real projects and solving real-world problems.</p>
          <p>Currently pursuing B.Tech in Artificial Intelligence and Machine Learning at VIT Bhopal University, I enjoy exploring new technologies, developing innovative solutions, and continuously expanding my knowledge.</p>
          <p>For me, every project is a new adventure, every challenge is a puzzle waiting to be solved, and every lesson learned becomes part of the journey ahead.</p>
        </div>
      </section>

      <div class="ornament-divider reveal"><span>✦</span></div>

      <!-- ===== PERSONALITY TRAITS ===== -->
      <section class="traits-section reveal" aria-label="Personality Traits">
        <div class="section-heading">
          <span class="section-icon" aria-hidden="true">🏅</span>
          <h2>Personality Traits</h2>
        </div>
        <div class="traits-grid reveal-stagger">
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🧭</span> Explorer</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🔨</span> Builder</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">📚</span> Learner</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🧩</span> Problem Solver</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🤖</span> AI Enthusiast</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">💡</span> Creative Thinker</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🔬</span> Technology Explorer</span>
          <span class="trait-badge reveal"><span class="trait-icon" aria-hidden="true">🔄</span> Continuous Learner</span>
        </div>
      </section>

      <div class="ornament-divider reveal"><span>✦</span></div>

      <!-- ===== FUTURE QUESTS ===== -->
      <section class="quests-section reveal" aria-label="Future Quests">
        <div class="section-heading">
          <span class="section-icon" aria-hidden="true">⚔️</span>
          <h2>Future Quests</h2>
        </div>
        <div class="quest-board">
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Master Machine Learning &amp; Deep Learning</span>
            <span class="quest-status">Active</span>
          </div>
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Build impactful AI applications</span>
            <span class="quest-status">Active</span>
          </div>
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Contribute to meaningful projects</span>
            <span class="quest-status">Active</span>
          </div>
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Explore emerging technologies</span>
            <span class="quest-status">Active</span>
          </div>
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Create innovative solutions that solve real-world problems</span>
            <span class="quest-status">Active</span>
          </div>
          <div class="quest-item reveal">
            <span class="quest-icon" aria-hidden="true">⚔</span>
            <span class="quest-text">Continue lifelong learning and growth</span>
            <span class="quest-status">Active</span>
          </div>
        </div>
      </section>

      <!-- ===== FOOTER FLOURISH ===== -->
      <footer class="about-footer reveal">
        <div class="ornament-divider"><span>⚜</span></div>
        <p>The journey continues...</p>
      </footer>
    `;

    // Initialise About-page interactions after DOM is ready
    requestAnimationFrame(() => {
      if (typeof AboutPage !== 'undefined') AboutPage.init();
    });
  }


  function getPageMeta() {
    return PAGE_META;
  }

  return { init, renderPage, getPageMeta };
})();
