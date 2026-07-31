/* ===================================================================
   RE:SAJ BANGLADESH — INVESTOR PRESENTATION
   MAIN SCRIPT
   =================================================================== */

/* ============ SCROLL REVEALS, VIDEO PLAY BUTTON, NAV, FORMS, ETC. ============ */
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Problem section video play button ---------- */
  var crisisVideo = document.getElementById('problem-video');
  var crisisPlayBtn = document.getElementById('crisis-video-play');
  if (crisisVideo && crisisPlayBtn) {
    crisisPlayBtn.addEventListener('click', function(){
      crisisVideo.play();
    });
    crisisVideo.addEventListener('play', function(){
      crisisPlayBtn.classList.add('is-playing');
    });
    crisisVideo.addEventListener('pause', function(){
      crisisPlayBtn.classList.remove('is-playing');
    });
  }

  /* ---------- Scroll progress + navbar state ---------- */
  var progress = document.getElementById('scroll-progress');
  var navbar = document.getElementById('navbar');
  function onScroll(){
    var h = document.documentElement;
    var scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progress.style.width = scrolled + '%';
    navbar.classList.toggle('scrolled', h.scrollTop > 30);
  }
  document.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('mobile-menu');
  var backdrop = document.getElementById('menu-backdrop');
  function closeMenu(){ menu.classList.remove('open'); backdrop.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }
  function openMenu(){ menu.classList.add('open'); backdrop.classList.add('open'); toggle.setAttribute('aria-expanded','true'); }
  toggle.addEventListener('click', function(){ menu.classList.contains('open') ? closeMenu() : openMenu(); });
  backdrop.addEventListener('click', closeMenu);
  menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });

  /* ---------- Active nav link on scroll ---------- */
  var navLinks = document.querySelectorAll('#nav-links a');
  var navSections = Array.prototype.map.call(navLinks, function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  function updateActive(){
    var pos = window.scrollY + 140;
    var current = navSections[0];
    navSections.forEach(function(sec){ if (sec.offsetTop <= pos) current = sec; });
    navLinks.forEach(function(a){
      a.classList.toggle('active', a.getAttribute('href') === '#' + current.id);
    });
  }
  document.addEventListener('scroll', updateActive, { passive:true });
  updateActive();

  /* ---------- Counter animation ---------- */
  function animateCount(el){
    var target = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1600, start = null;
    function step(ts){
      if(!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.floor(eased * target);
      el.textContent = prefix + val.toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step); else el.textContent = prefix + target.toLocaleString('en-US') + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- Impact ring animation ---------- */
  function animateRing(svg){
    var fg = svg.querySelector('.fg');
    if(!fg) return;
    var final = fg.getAttribute('data-final');
    fg.style.strokeDashoffset = '314';
    requestAnimationFrame(function(){ setTimeout(function(){ fg.style.strokeDashoffset = final; }, 60); });
  }

  /* ---------- Intersection Observer: reveal + counters + rings ---------- */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting){
        entry.target.classList.add('is-visible');
        var counter = entry.target.matches('.stat-num[data-count]') ? entry.target : entry.target.querySelector('.stat-num[data-count]');
        if (counter && !counter.dataset.done){ counter.dataset.done = '1'; animateCount(counter); }
        var ring = entry.target.matches('.ring-svg') ? entry.target : entry.target.querySelector('.ring-svg');
        if (ring && !ring.dataset.done){ ring.dataset.done = '1'; animateRing(ring); }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  /* ---------- Charts (Chart.js) — illustrative/sample data only ---------- */
  if (window.Chart){
    var revCtx = document.getElementById('revenueChart');
    if (revCtx){
      new Chart(revCtx, {
        type: 'bar',
        data: {
          labels: ['Year 1','Year 2','Year 3','Year 4','Year 5'],
          datasets: [
            { label:'Product Sales', data:[40,70,110,150,190], backgroundColor:'#0F4514', stack:'s' },
            { label:'B2B Materials', data:[20,45,80,120,160], backgroundColor:'#527956', stack:'s' },
            { label:'Service Contracts', data:[15,30,50,70,95], backgroundColor:'#A9790A', stack:'s' },
            { label:'Energy & Compost', data:[8,18,32,48,65], backgroundColor:'#FEC107', stack:'s' }
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins:{ legend:{ position:'bottom', labels:{ boxWidth:12, font:{ family:'Inter', size:12 } } },
                    tooltip:{ callbacks:{ label:function(c){ return c.dataset.label + ': ' + c.parsed.y + ' (index)'; } } } },
          scales:{ x:{ stacked:true, grid:{ display:false } },
                   y:{ stacked:true, title:{ display:true, text:'Illustrative Index (Year 1 = 100 baseline)' }, grid:{ color:'#EDEFEE' } } }
        }
      });
    }
  }

  /* ---------- Contact form (submits to Formspree) ---------- */
var form = document.getElementById('contact-form');
if (form){
  form.addEventListener('submit', function(e){
    e.preventDefault();

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn){ submitBtn.disabled = true; submitBtn.style.opacity = '0.7'; }

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function(response){
      if (response.ok){
        form.style.display = 'none';
        document.getElementById('form-success').classList.add('show');
      } else {
        response.json().then(function(data){
          var errMsg = (data && data.errors) ? data.errors.map(function(er){ return er.message; }).join(', ') : 'Something went wrong. Please try again.';
          alert(errMsg);
          if (submitBtn){ submitBtn.disabled = false; submitBtn.style.opacity = '1'; }
        });
      }
    }).catch(function(){
      alert('Network error — please check your connection and try again.');
      if (submitBtn){ submitBtn.disabled = false; submitBtn.style.opacity = '1'; }
    });
  });
}

});

/* ============ MOBILE APP IFRAME SRC ============ */
  document.addEventListener('DOMContentLoaded', function(){
    var uf = document.getElementById('appFrameUser');
    var cf = document.getElementById('appFrameCollector');
    if (uf) uf.src = 'apps/resaj-app.html';
    if (cf) cf.src = 'apps/resaj-collector-app.html';
  });

/* ============ 360° WHEEL · STREAM ACCORDION · PRODUCT GALLERY ============ */
(function(){
  /* ================= DATA ================= */
  var streams = [
    {
      id:'mlp', num:'01', color:'#A9790A', title:'MLP Plastic', sub:'Multi-Layer Packaging',
      desc:"Chip packets and multi-layer food wrappers are the most toxic, most neglected plastic waste stream in Bangladesh — most recyclers refuse it, and no machinery processes it economically. RE:SAJ is one of the few initiatives in the country with a working solution: traditional handloom artisans and rural women weave these soft plastic strips into fashionable eco bags, pouches and home décor.",
      process:['Collect','Clean strips','Handloom weave','Eco bag / pouch / décor'],
      note:"Processes toxic waste, creates saleable products, and generates dignified employment for rural women — all in one step."
    },
    {
      id:'hard-plastic', num:'02', color:'#0F4514', title:'Hard Plastic', sub:'HDPE, PP, PET · Bottles &amp; Containers',
      desc:"Bottles, containers and packaging move through a structured mechanical process before being routed to the machine that suits the product type.",
      process:['Collect','Sort by colour','Shred','Wash','Dry','Heat press → boards','Extrusion → lumber','3D printer → décor','CNC router → precision products'],
      note:null
    },
    {
      id:'textile', num:'03', color:'#7A3520', title:'Textile Waste', sub:'Household clothing + RMG factory scraps',
      desc:"Collected from households and from small and large Ready-Made Garment (RMG) factories, then transformed into upcycled fashion sold through our store and B2B channels.",
      process:['Collect','Sort by colour','Wash','Design','Cut','Stitch','Shirts / scarves / denim bags / jackets'],
      note:null
    },
    {
      id:'food', num:'04', color:'#4C7A1F', title:'Food Waste', sub:'Household &amp; market organic waste',
      desc:"Collected food waste goes into a biogas digester. The biogas generated powers the entire RE:SAJ recycling plant, making it energy self-sufficient — zero grid dependency, zero fuel cost, zero carbon emissions from operations.",
      process:['Collect','Biogas digester','Plant energy'],
      note:"Zero grid dependency · Zero fuel cost · Zero operational carbon emissions."
    },
    {
      id:'wood-paper', num:'05', color:'#8C6239', title:'Wood &amp; Paper', sub:'Scraps and paper waste',
      desc:"A dual approach: wood scraps become compression-moulded particle boards, while paper waste is pulped and re-formed into recycled notebooks and packaging material.",
      process:['Wood → compression moulding → particle boards','Paper → pulping → notebooks &amp; packaging'],
      note:null
    },
    {
      id:'glass-metal', num:'06', color:'#3F5B66', title:'Glass &amp; Metal', sub:'Bottles, containers &amp; scrap metal',
      desc:"Glass is furnace-cleaned and remoulded into artistic bottles, lampshades and decorative items. Metal is separated and processed for direct sale as raw scrap material into the industrial supply chain.",
      process:['Glass → furnace remoulding → art &amp; décor','Metal → separation → industrial scrap sale'],
      note:null
    }
  ];

  var products = [
    {id:'mlp', icon:'👜', label:'MLP Handloom Eco Bags', desc:'Fashionable eco bags, pouches and home décor handwoven from cleaned MLP plastic strips by rural artisans.'},
    {id:'hard-plastic', icon:'🪑', label:'Hard Plastic Furniture &amp; Décor', desc:'Plastic boards, construction lumber, 3D-printed lamps and showpieces, and CNC-cut design products.'},
    {id:'textile', icon:'👕', label:'Upcycled Textile Fashion', desc:'Upcycled shirts, scarves, denim bags and ladies jackets made from household and RMG textile scraps.'},
    {id:'wood-paper', icon:'📓', label:'Notebooks &amp; Particle Boards', desc:'Recycled notebooks, packaging material and compression-moulded particle boards.'},
    {id:'glass-metal', icon:'🏺', label:'Glass Art &amp; Metal Scrap', desc:'Furnace-remoulded artistic bottles and lampshades, plus processed scrap metal for industrial resale.'}
  ];

  var galleryImages = {};   // streamId -> [found image paths]
  var productImages = {};   // productId -> [found image paths]
  var STREAM_SLOTS = 6;     // looks for images/streams/{id}-1.jpg ... {id}-6.jpg
  var PRODUCT_SLOTS = 8;    // looks for images/products/{id}-1.jpg ... {id}-8.jpg

  function probeImage(src){
    return new Promise(function(resolve){
      var img = new Image();
      img.onload = function(){ resolve(src); };
      img.onerror = function(){ resolve(null); };
      img.src = src;
    });
  }

  /* ================= WHEEL ================= */
  function polar(cx,cy,r,deg){
    var rad = deg*Math.PI/180;
    return {x:cx+r*Math.cos(rad), y:cy+r*Math.sin(rad)};
  }
  function donutSegment(cx,cy,rInner,rOuter,startDeg,endDeg){
    var s1 = polar(cx,cy,rOuter,startDeg), e1 = polar(cx,cy,rOuter,endDeg);
    var s2 = polar(cx,cy,rInner,endDeg), e2 = polar(cx,cy,rInner,startDeg);
    var largeArc = (endDeg-startDeg) > 180 ? 1 : 0;
    return 'M ' + s1.x + ' ' + s1.y + ' A ' + rOuter + ' ' + rOuter + ' 0 ' + largeArc + ' 1 ' + e1.x + ' ' + e1.y +
           ' L ' + s2.x + ' ' + s2.y + ' A ' + rInner + ' ' + rInner + ' 0 ' + largeArc + ' 0 ' + e2.x + ' ' + e2.y + ' Z';
  }
  function buildWheel(){
    var svg = document.getElementById('wheelSvg');
    if(!svg) return;
    var cx=150, cy=150, rOuter=140, rInner=68;
    var n = streams.length, gapDeg = 2.4, html = '';
    streams.forEach(function(s,i){
      var startAngle = (360/n)*i - 90 + gapDeg/2;
      var endAngle = (360/n)*(i+1) - 90 - gapDeg/2;
      var path = donutSegment(cx,cy,rInner,rOuter,startAngle,endAngle);
      var midAngle = (startAngle+endAngle)/2;
      var labelR = (rInner+rOuter)/2;
      var lx = cx + labelR*Math.cos(midAngle*Math.PI/180);
      var ly = cy + labelR*Math.sin(midAngle*Math.PI/180);
      html += '<path class="wheel-seg" id="seg-'+s.id+'" d="'+path+'" fill="'+s.color+'" onclick="reSajFocusStream(\''+s.id+'\')"></path>';
      html += '<text class="wheel-label" x="'+lx+'" y="'+ly+'" text-anchor="middle" dominant-baseline="middle">'+s.num+'</text>';
    });
    svg.innerHTML = html;

    var legend = document.getElementById('wheelLegend');
    if(legend){
      legend.innerHTML = streams.map(function(s){
        return '<button id="leg-'+s.id+'" onclick="reSajFocusStream(\''+s.id+'\')"><span class="dot" style="background:'+s.color+'"></span>'+s.title+'</button>';
      }).join('');
    }
  }
  window.reSajFocusStream = function(id){
    streams.forEach(function(s){
      var seg = document.getElementById('seg-'+s.id), leg = document.getElementById('leg-'+s.id);
      if(seg) seg.classList.remove('active');
      if(leg) leg.classList.remove('active');
    });
    var seg = document.getElementById('seg-'+id), leg = document.getElementById('leg-'+id);
    if(seg) seg.classList.add('active');
    if(leg) leg.classList.add('active');
    var s = streams.filter(function(x){ return x.id===id; })[0];
    var k = document.getElementById('wheelCenterK'), sEl = document.getElementById('wheelCenterS');
    if(k) k.textContent = s.title;
    if(sEl) sEl.textContent = s.sub;
    var card = document.getElementById('card-'+id);
    document.querySelectorAll('.stream-card').forEach(function(c){ if(c!==card) c.classList.remove('open'); });
    if(card){ card.classList.add('open'); card.scrollIntoView({behavior:'smooth', block:'center'}); }
  };

  /* ================= STREAM CARDS ================= */
  function buildStreamCards(){
    var wrap = document.getElementById('streamCards');
    if(!wrap) return;
    wrap.innerHTML = streams.map(function(s){
      return '' +
      '<div class="stream-card reveal" id="card-'+s.id+'">' +
        '<div class="stream-head" onclick="reSajToggleCard(\''+s.id+'\')">' +
          '<div class="stream-head-left">' +
            '<div class="stream-swatch" style="background:'+s.color+'">'+s.num+'</div>' +
            '<div><h3>'+s.title+'</h3><div class="sub">'+s.sub+'</div></div>' +
          '</div>' +
          '<div class="stream-chevron">⌄</div>' +
        '</div>' +
        '<div class="stream-body">' +
          '<div class="stream-body-inner">' +
            '<div>' +
              '<p>'+s.desc+'</p>' +
              '<ul class="stream-process">'+s.process.map(function(p){ return '<li>'+p+'</li>'; }).join('')+'</ul>' +
              (s.note ? '<div class="stream-note">💡 '+s.note+'</div>' : '') +
            '</div>' +
            '<div class="gallery-box">' +
              '<div class="gb-head"><span>Processing Photos</span></div>' +
              '<div class="gthumbs" id="thumbs-'+s.id+'"><div class="gallery-loading">Loading photos…</div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    document.querySelectorAll('#streamCards .reveal').forEach(function(el){ revealObserve(el); });
  }
  window.reSajToggleCard = function(id){
    var card = document.getElementById('card-'+id);
    var wasOpen = card.classList.contains('open');
    document.querySelectorAll('.stream-card').forEach(function(c){ c.classList.remove('open'); });
    if(!wasOpen){ card.classList.add('open'); window.reSajFocusStream(id); }
  };
  // Fixed processing-photo filenames per stream (single photo each), matching the files provided.
  var STREAM_IMAGE_MAP = {
    'mlp':          ['images/streams/mlp-waste-process.jpg'],
    'hard-plastic': ['images/streams/plastic-waste-process.jpg'],
    'textile':      ['images/streams/textile-waste-process.jpg'],
    'food':         ['images/streams/food-waste-process.jpg'],
    'wood-paper':   ['images/streams/wood-waste-process.jpg','images/streams/paper-waste-process.jpg'],
    'glass-metal':  ['images/streams/glass-waste-process.jpg','images/streams/metal-waste-process.jpg']
  };
  function loadStreamGallery(id){
    var candidates = STREAM_IMAGE_MAP[id] || [];
    Promise.all(candidates.map(probeImage)).then(function(results){
      galleryImages[id] = results.filter(Boolean);
      renderThumbs(id);
    });
  }
  function renderThumbs(id){
    var container = document.getElementById('thumbs-'+id);
    if(!container) return;
    var imgs = galleryImages[id] || [];
    if(imgs.length===0){
      var expect = (STREAM_IMAGE_MAP[id]||[]).map(function(p){ return '<code>'+p+'</code>'; }).join(', ') || 'a processing photo';
      container.innerHTML = '<div class="gallery-empty">No processing photo yet. Add '+expect+' to show it here.</div>';
      return;
    }
    container.innerHTML = imgs.map(function(src){ return '<img src="'+src+'" onclick="reSajOpenLightbox(\''+src+'\')">'; }).join('');
  }

  /* ================= PRODUCT GRID ================= */
  function buildProductGrid(){
    var grid = document.getElementById('prodGrid');
    if(!grid) return;
    grid.innerHTML = products.map(function(p){
      return '<div class="prod-tile" onclick="reSajOpenProductModal(\''+p.id+'\')">' +
        '<div class="ic">'+p.icon+'</div>' +
        '<h4>'+p.label+'</h4>' +
        '<div class="cnt" id="cnt-'+p.id+'">…</div>' +
      '</div>';
    }).join('');
  }
  function loadProductGallery(id){
    var candidates = [];
    for(var i=1;i<=PRODUCT_SLOTS;i++) candidates.push('images/products/'+id+'-'+i+'.jpg');
    Promise.all(candidates.map(probeImage)).then(function(results){
      productImages[id] = results.filter(Boolean);
      var cntEl = document.getElementById('cnt-'+id);
      if(cntEl) cntEl.textContent = productImages[id].length + ' photo' + (productImages[id].length===1?'':'s');
      if(currentProductId===id) renderProductGallery(id);
    });
  }
  var currentProductId = null;
  window.reSajOpenProductModal = function(id){
    currentProductId = id;
    var p = products.filter(function(x){ return x.id===id; })[0];
    document.getElementById('productTitle').textContent = p.label;
    document.getElementById('productEyebrow').textContent = 'Product Gallery · ' + p.desc;
    renderProductGallery(id);
    document.getElementById('productModal').classList.add('show');
  };
  function renderProductGallery(id){
    var grid = document.getElementById('productGalleryGrid');
    var imgs = productImages[id] || [];
    if(imgs.length===0){
      grid.innerHTML = '<div class="empty-tile">No product photos yet.<br>Add files named <code>images/products/'+id+'-1.jpg</code>, <code>'+id+'-2.jpg</code>, etc. (up to '+PRODUCT_SLOTS+') to show them here.</div>';
      return;
    }
    grid.innerHTML = imgs.map(function(src){ return '<img src="'+src+'" onclick="reSajOpenLightbox(\''+src+'\')">'; }).join('');
  }

  /* ================= MODAL / LIGHTBOX ================= */
  window.closeModal = window.closeModal || function(id){
    var el = document.getElementById(id);
    if(el) el.classList.remove('show');
  };
  window.reSajOpenLightbox = function(src){
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightbox').classList.add('show');
  };
  window.reSajOpenVideoLightbox = function(src){
    var player = document.getElementById('videoLightboxPlayer');
    player.src = src;
    document.getElementById('videoLightbox').classList.add('show');
    player.play().catch(function(){});
  };
  window.reSajCloseVideoLightbox = function(){
    var player = document.getElementById('videoLightboxPlayer');
    player.pause();
    player.removeAttribute('src');
    player.load();
    document.getElementById('videoLightbox').classList.remove('show');
  };
  document.querySelectorAll('.modal-overlay').forEach(function(ov){
    ov.addEventListener('click', function(e){ if(e.target===ov) window.closeModal(ov.id); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key==='Escape'){
      document.querySelectorAll('.modal-overlay.show').forEach(function(ov){ window.closeModal(ov.id); });
      var lb = document.getElementById('lightbox');
      if(lb) lb.classList.remove('show');
      var vlb = document.getElementById('videoLightbox');
      if(vlb && vlb.classList.contains('show')) window.reSajCloseVideoLightbox();
    }
  });

  /* ================= REVEAL-ON-SCROLL (re-uses page's is-visible convention) ================= */
  var revealIO = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('is-visible'); });
  }, {threshold:0.12});
  function revealObserve(el){ revealIO.observe(el); }

  /* ================= INIT ================= */
  buildWheel();
  buildStreamCards();
  buildProductGrid();
  streams.forEach(function(s){ loadStreamGallery(s.id); });
  products.forEach(function(p){ loadProductGallery(p.id); });
  setTimeout(function(){
    var first = document.getElementById('card-mlp');
    if(first) first.classList.add('open');
  }, 300);
})();
