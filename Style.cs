:root {
  --green:#073b35; --green2:#087b50; --gold:#d6a83f;
  --light:#f4f7f5; --dark:#172b27; --white:#fff; --gray:#64736e;
}
* { box-sizing:border-box; margin:0; padding:0; }
html { scroll-behavior:smooth; }
body { font-family:Arial,sans-serif; background:var(--light); color:var(--dark); line-height:1.6; }
a { text-decoration:none; color:inherit; }
button,input,select,textarea { font:inherit; }
button { cursor:pointer; }
button:disabled { cursor:not-allowed; opacity:.65; }
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
.topbar { background:var(--green); color:white; text-align:center; padding:9px; font-size:13px; }
header { background:white; padding:17px 5%; display:flex; justify-content:space-between; align-items:center; gap:15px; flex-wrap:wrap; border-bottom:1px solid #e6ece8; }
.logo { font-size:27px; font-weight:900; color:var(--green); }
.logo span { color:var(--gold); }
.logo small { display:block; font-size:10px; letter-spacing:2px; color:var(--gray); }
.header-actions { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
.btn { display:inline-block; padding:11px 19px; border:0; border-radius:7px; font-weight:bold; text-align:center; }
.btn-green { background:var(--green2); color:white; }
.btn-gold { background:var(--gold); color:var(--green); }
.btn-outline { border:1px solid var(--green); color:var(--green); background:white; }
.cart-link { display:inline-flex; align-items:center; justify-content:center; gap:8px; }
.cart-icon { width:22px; height:22px; flex-shrink:0; }
.cart-count { background:var(--gold); color:var(--green); border-radius:999px; padding:2px 7px; min-width:24px; text-align:center; }
nav { display:flex; justify-content:center; gap:25px; padding:15px; background:var(--green); color:white; flex-wrap:wrap; font-size:14px; }
nav a:hover { color:var(--gold); }
.hero { background:linear-gradient(120deg,#073b35,#116b4c); color:white; padding:75px 7%; text-align:center; }
.hero h1 { font-size:clamp(30px,5vw,48px); margin-bottom:15px; }
.hero h1 span { color:var(--gold); }
.hero p { max-width:700px; margin:0 auto 25px; color:#e4eee9; }
.hero-buttons { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; }
.hero-note { margin-top:25px; font-size:13px; color:#dce9e3; }
.search-area { background:white; padding:22px 5%; display:flex; justify-content:center; gap:10px; flex-wrap:wrap; }
.search-area input { width:m
