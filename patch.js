const fs = require('fs');

async function patch() {
  const filePath = 'c:/Users/PS/OneDrive/Documents/squid comapny/squid-project/servigo/src/App.js';
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Replace the CSS constant
  const oldCssStart = content.indexOf('const CSS = `');
  const oldCssEnd = content.indexOf('`;', oldCssStart) + 2;
  
  const newCss = "const CSS = `\n" +
"@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&display=swap');\n" +
"*{margin:0;padding:0;box-sizing:border-box;}\n" +
"html{scroll-behavior:smooth;}\n" +
"body{background:#05050a;color:#f4f4f8;font-family:'DM Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}\n" +
"input,select,textarea,button{font-family:'DM Sans',system-ui,sans-serif;}\n" +
"::-webkit-scrollbar{width:4px;height:4px;}\n" +
"::-webkit-scrollbar-track{background:transparent;}\n" +
"::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:4px;}\n" +
"@keyframes fadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}\n" +
"@keyframes fadeIn{from{opacity:0;}to{opacity:1;}}\n" +
"@keyframes slideIn{from{opacity:0;transform:translateX(100px);}to{opacity:1;transform:translateX(0);}}\n" +
"@keyframes slideDown{from{opacity:0;transform:translateY(-20px);}to{opacity:1;transform:translateY(0);}}\n" +
"@keyframes pulse{0%,100%{opacity:1;}50%{opacity:.5;}}\n" +
"@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}\n" +
"@keyframes shimmer{0%{background-position:-200px 0;}100%{background-position:200px 0;}}\n" +
"@keyframes toastIn{from{transform:translateY(20px) scale(.95);opacity:0;}to{transform:translateY(0) scale(1);opacity:1;}}\n" +
".animate-fadeup{animation:fadeUp .5s ease both;}\n" +
".animate-fadein{animation:fadeIn .3s ease both;}\n" +
".page-wrap{animation:fadeIn .3s ease;}\n" +
"/* ── HAMBURGER MENU ── */\n" +
".hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;border:none;background:transparent;-webkit-tap-highlight-color:transparent;}\n" +
".hamburger span{display:block;width:22px;height:2px;background:currentColor;border-radius:2px;transition:all .3s ease;}\n" +
".hamburger.open span:nth-child(1){transform:rotate(45deg) translate(5px,5px);}\n" +
".hamburger.open span:nth-child(2){opacity:0;transform:translateX(-10px);}\n" +
".hamburger.open span:nth-child(3){transform:rotate(-45deg) translate(5px,-5px);}\n" +
"/* ── MOBILE MENU OVERLAY ── */\n" +
".mobile-menu{display:none;position:fixed;inset:0;top:60px;background:rgba(5,5,10,0.98);backdrop-filter:blur(20px);z-index:99;padding:24px;animation:slideDown .3s ease;}\n" +
".mobile-menu.open{display:flex;flex-direction:column;gap:8px;}\n" +
"/* ── BOTTOM NAV (Mobile only) ── */\n" +
".bottom-nav{display:none;position:fixed;bottom:0;left:0;right:0;background:rgba(14,14,24,0.98);backdrop-filter:blur(20px);border-top:1px solid rgba(255,255,255,0.08);z-index:200;padding:8px 0 env(safe-area-inset-bottom,8px);}\n" +
".bottom-nav-items{display:flex;justify-content:space-around;}\n" +
".bottom-nav-item{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 12px;cursor:pointer;-webkit-tap-highlight-color:transparent;border:none;background:none;color:inherit;min-width:60px;}\n" +
".bottom-nav-item .bni-icon{font-size:20px;}\n" +
".bottom-nav-item .bni-label{font-size:10px;font-weight:600;letter-spacing:0.3px;}\n" +
"/* ── LAPTOP / TABLET (1024px) ── */\n" +
"@media (max-width:1200px){\n" +
"  nav{padding:0 28px !important;}\n" +
"  .hero-section{padding:80px 28px 70px !important;}\n" +
"  .section-pad{padding:70px 28px !important;}\n" +
"}\n" +
"@media (max-width:1024px){\n" +
"  nav{padding:0 20px !important;}\n" +
"  main{padding:20px !important;}\n" +
"  .service-grid{padding:40px 20px !important;}\n" +
"  .hero-section{padding:70px 20px 60px !important;}\n" +
"  .section-pad{padding:60px 20px !important;}\n" +
"  .booking-grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr)) !important;}\n" +
"}\n" +
"/* ── TABLET (768px) ── */\n" +
"@media (max-width:768px){\n" +
"  body{font-size:15px;}\n" +
"  nav{height:60px !important;padding:0 16px !important;}\n" +
"  .nav-desktop-items{display:none !important;}\n" +
"  .hamburger{display:flex !important;}\n" +
"  main{padding:16px 14px !important;}\n" +
"  .service-grid{padding:30px 14px !important;}\n" +
"  .hero-section{padding:60px 16px 50px !important;}\n" +
"  .section-pad{padding:50px 16px !important;}\n" +
"  .input-grid{grid-template-columns:1fr !important;}\n" +
"  .booking-grid{grid-template-columns:1fr !important;}\n" +
"  .stats-grid{grid-template-columns:repeat(2,1fr) !important;}\n" +
"  .sidebar{width:100% !important;max-width:none !important;border-right:none !important;border-bottom:1px solid rgba(255,255,255,0.07) !important;padding:8px 6px !important;display:flex !important;flex-direction:row !important;gap:4px !important;overflow-x:auto !important;flex-shrink:0 !important;}\n" +
"  .sidebar-item{flex-direction:column !important;align-items:center !important;gap:3px !important;padding:8px 10px !important;min-width:70px !important;flex:1;font-size:11px !important;text-align:center;}\n" +
"  .sidebar-text{font-size:10px !important;}\n" +
"  .main-content{width:100% !important;}\n" +
"  .dashboard{display:flex !important;flex-direction:column !important;}\n" +
"  .dashboard-main{padding:14px !important;}\n" +
"  .service-picker-grid{grid-template-columns:repeat(auto-fill,minmax(100px,1fr)) !important;}\n" +
"  .responsive-grid{grid-template-columns:1fr 1fr !important;}\n" +
"}\n" +
"/* ── MOBILE (480px) ── */\n" +
"@media (max-width:480px){\n" +
"  body{font-size:14px;}\n" +
"  nav{padding:0 12px !important;height:56px !important;}\n" +
"  main{padding:12px !important;padding-bottom:80px !important;}\n" +
"  .dashboard-main{padding:12px !important;padding-bottom:80px !important;}\n" +
"  .hero-section{padding:48px 14px 40px !important;}\n" +
"  .hero h1{font-size:clamp(1.8rem,8vw,2.4rem) !important;line-height:1.15 !important;letter-spacing:-1px !important;}\n" +
"  .hero p{font-size:14px !important;}\n" +
"  .hero-cta-wrap{flex-direction:column !important;gap:12px !important;}\n" +
"  .hero-cta-wrap button{width:100% !important;padding:14px !important;font-size:14px !important;}\n" +
"  .section-pad{padding:36px 14px !important;}\n" +
"  .service-grid{padding:24px 12px !important;}\n" +
"  .service-picker-grid{grid-template-columns:repeat(3,1fr) !important;}\n" +
"  .stats-grid{grid-template-columns:repeat(2,1fr) !important;gap:12px !important;}\n" +
"  .input-grid{grid-template-columns:1fr !important;}\n" +
"  .booking-grid{grid-template-columns:1fr !important;gap:14px !important;}\n" +
"  .booking-card{border-radius:14px !important;}\n" +
"  .booking-card-footer{flex-direction:column !important;gap:8px !important;}\n" +
"  .booking-card-footer button{width:100% !important;}\n" +
"  .responsive-grid{grid-template-columns:1fr !important;}\n" +
"  .profile-card{padding:18px !important;}\n" +
"  .auth-card{padding:28px 18px !important;}\n" +
"  .days-grid{grid-template-columns:repeat(4,1fr) !important;gap:5px !important;}\n" +
"  .toast-wrap{bottom:80px !important;right:12px !important;left:12px !important;max-width:none !important;}\n" +
"  .bottom-nav{display:block !important;}\n" +
"  .sidebar{display:none !important;}\n" +
"  .main-content{padding-bottom:72px !important;}\n" +
"  .hero-stats{grid-template-columns:repeat(3,1fr) !important;gap:16px !important;}\n" +
"  .hero-stats .stat-num{font-size:22px !important;}\n" +
"  .feature-grid{grid-template-columns:1fr !important;}\n" +
"  .footer-inner{flex-direction:column !important;gap:12px !important;}\n" +
"}\n" +
"/* ── VERY SMALL (360px) ── */\n" +
"@media (max-width:360px){\n" +
"  .service-picker-grid{grid-template-columns:repeat(2,1fr) !important;}\n" +
"  .days-grid{grid-template-columns:repeat(3,1fr) !important;}\n" +
"  .bottom-nav-item{padding:6px 6px !important;min-width:50px !important;}\n" +
"  .hero h1{font-size:1.7rem !important;}\n" +
"}\n" +
"/* ── TOUCH IMPROVEMENTS ── */\n" +
"@media (hover:none){\n" +
"  button{-webkit-tap-highlight-color:transparent;}\n" +
"  input,select,textarea{font-size:16px !important;}\n" +
"}\n`";

  content = content.substring(0, oldCssStart) + newCss + content.substring(oldCssEnd);
  
  // Clean up remaining issues with Nav or Hamburger if they were missed.
  // Using pure regex replace is super safe.
  
  const hamburgerJSX = `\n      {/* Hamburger (mobile) */}\n      <button\n        className={\`hamburger \${menuOpen ? "open" : ""}\`}\n        onClick={() => setMenuOpen(o => !o)}\n        style={{ color: themeColors.text }}\n        aria-label="Menu"\n      >\n        <span /><span /><span />\n      </button>\n    </nav>\n\n    {/* Mobile dropdown menu */}\n    {menuOpen && (\n      <div className="mobile-menu open" style={{ background: theme === "dark" ? "rgba(5,5,10,0.98)" : "rgba(255,255,255,0.98)", borderBottom: \`1px solid \${themeColors.border}\` }}>\n        {/* Theme + Language row */}\n        <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>\n          <button onClick={() => { setTheme(theme === "dark" ? "light" : "dark"); closeMenu(); }} style={{ flex: 1, background: themeColors.accentDim, border: \`1px solid \${themeColors.accent}\`, color: themeColors.accent, borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>\n            {theme === "dark" ? "🌙 Day Mode" : "☀️ Night Mode"}\n          </button>\n        </div>\n        {!user && <>\n          <button onClick={() => { onNav("login"); closeMenu(); }} style={{ width: "100%", background: themeColors.card, border: \`1px solid \${themeColors.border}\`, color: themeColors.text, borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 600, cursor: "pointer", textAlign: "left" }}>{t.login}</button>\n          <button onClick={() => { onNav("register"); closeMenu(); }} style={{ width: "100%", background: themeColors.accent, border: "none", color: "#fff", borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: \`0 4px 20px \${themeColors.accentGlow}\` }}>{t.signUp} →</button>\n        </>}\n        {user && <>\n          <div style={{ fontSize: 13, color: themeColors.muted, padding: "10px 4px", fontWeight: 600 }}>👤 {user.fname}</div>\n          <button onClick={() => { onLogout(); closeMenu(); }} style={{ width: "100%", background: "rgba(255,71,87,0.12)", border: "1px solid rgba(255,71,87,0.3)", color: "#ff4757", borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>{t.logout}</button>\n        </>}\n      </div>\n    )}\n    </>`;

  content = content.replace("    </nav>\n  );\n}", hamburgerJSX);
  content = content.replace("  return (\n    <nav", "  const [menuOpen, setMenuOpen] = useState(false);\n  const closeMenu = () => setMenuOpen(false);\n\n  return (\n    <>\n    <nav")
  content = content.replace('className="dashboard"', 'className="dashboard" style={{flexDirection:"row"}}');
  content = content.replace(' className="sidebar"', ' className="sidebar" style={{display:"flex", flexDirection:"column"}}');
  content = content.replace('       </aside>', '        </aside>\n      <nav className="bottom-nav"><div className="bottom-nav-items">{sideItems.map(item => <button key={item.id} className="bottom-nav-item" onClick={() => setTab(item.id)} style={{ color: tab === item.id ? themeColors.accent : themeColors.muted }}><span className="bni-icon">{item.icon}</span><span className="bni-label">{item.label.split(" ")[0]}</span></button>)}</div></nav>');

  fs.writeFileSync(filePath, content, 'utf8');
}

patch();
