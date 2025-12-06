const canvas = document.getElementById("logoCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];
let globeParticles = [];
let countryTextArray = [];

const mouse = { x: null, y: null, radius: 200 };

const countryList = [
  { name: "India", code: "IN" },
  { name: "United States", code: "US" },
  { name: "China", code: "CN" },
  { name: "Brazil", code: "BR" },
  { name: "Russia", code: "RU" },
  { name: "Japan", code: "JP" },
  { name: "Germany", code: "DE" },
  { name: "France", code: "FR" },
  { name: "United Kingdom", code: "GB" },
  { name: "Italy", code: "IT" },
  { name: "Australia", code: "AU" },
  { name: "Canada", code: "CA" },
  { name: "Mexico", code: "MX" },
  { name: "Spain", code: "ES" },
  { name: "South Africa", code: "ZA" },
  { name: "Indonesia", code: "ID" },
  { name: "Saudi Arabia", code: "SA" },
  { name: "South Korea", code: "KR" },
  { name: "Argentina", code: "AR" },
  { name: "Netherlands", code: "NL" },
  { name: "Turkey", code: "TR" },
  { name: "Egypt", code: "EG" },
  { name: "Thailand", code: "TH" },
  { name: "Sweden", code: "SE" },
  { name: "Norway", code: "NO" },
  { name: "UAE", code: "AE" },
  { name: "Switzerland", code: "CH" },
  { name: "Pakistan", code: "PK" },
  { name: "Vietnam", code: "VN" },
  { name: "Nigeria", code: "NG" },
  { name: "Ukraine", code: "UA" },
  { name: "Poland", code: "PL" },
  { name: "Portugal", code: "PT" },
  { name: "Malaysia", code: "MY" },
  { name: "Philippines", code: "PH" },
  { name: "Colombia", code: "CO" },
  { name: "Peru", code: "PE" },
  { name: "Morocco", code: "MA" },
  { name: "Kenya", code: "KE" },
  { name: "Bangladesh", code: "BD" }
];

const backgroundImage = new Image();
backgroundImage.src = "client/worldmap.png";
let isImgLoaded = false;
backgroundImage.onload = () => isImgLoaded = true;

const flagCache = {};
countryList.forEach(c => {
  const img = new Image();
  img.src = `https://flagcdn.com/w40/${c.code.toLowerCase()}.png`;
  flagCache[c.name] = img;
});

window.addEventListener("mousemove", e => {
  mouse.x = e.x;
  mouse.y = e.y;
});
window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  init();
});

class Particle {
  constructor(x, y) {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = 1.5;
    this.baseX = x;
    this.baseY = y;
    this.velocity = Math.random() * 20 + 10;
    this.density = Math.random() * 40 + 1;
  }
  draw() {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
  update() {
    let dx = this.baseX - this.x;
    let dy = this.baseY - this.y;
    this.x += dx * 0.05;
    this.y += dy * 0.05;

    let mouseDX = mouse.x - this.x;
    let mouseDY = mouse.y - this.y;
    let distance = Math.sqrt(mouseDX ** 2 + mouseDY ** 2);
    if (distance < mouse.radius) {
      let angle = Math.atan2(mouseDY, mouseDX);
      let force = (mouse.radius - distance) / mouse.radius;
      this.x -= Math.cos(angle) * force * 6;
      this.y -= Math.sin(angle) * force * 6;
    }
  }
}

class CountryText {
  constructor(item) {
    this.text = item.name;
    this.code = item.code;
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = 12;
    this.opacity = 0.2;
    this.life = 0;
    this.maxLife = 200 + Math.random() * 200;
    this.flag = flagCache[this.text];
  }
  update() {
    this.size += 0.25;
    this.opacity -= 0.002;
    this.life++;
    if (this.life > this.maxLife || this.opacity <= 0) this.reset();
  }
  reset() {
    const c = countryList[Math.floor(Math.random() * countryList.length)];
    this.text = c.name;
    this.code = c.code;
    this.flag = flagCache[this.text];
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = 12;
    this.opacity = 0.3;
    this.life = 0;
    this.maxLife = 200 + Math.random() * 200;
  }
  draw() {
    ctx.fillStyle = `rgba(255,255,255,${this.opacity})`;
    ctx.font = `${this.size}px Cinzel, serif`;
    ctx.fillText(this.text, this.x, this.y);
    const mDX = mouse.x - this.x;
    const mDY = mouse.y - this.y;
    if (Math.sqrt(mDX * mDX + mDY * mDY) < this.size * 1.2 && this.flag.complete) {
      ctx.drawImage(this.flag, this.x + this.size * 0.8, this.y - this.size, 30, 20);
    }
  }
}

function createTextParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "bold 100px 'Russo One', sans-serif";
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.fillText("BEYOND ATLAS", canvas.width / 2, canvas.height / 2.5);

  const textCoordinates = ctx.getImageData(0, 0, canvas.width, canvas.height);
  particlesArray = [];
  for (let y = 0; y < canvas.height; y += 6) {
    for (let x = 0; x < canvas.width; x += 6) {
      const index = (y * textCoordinates.width + x) * 4;
      if (textCoordinates.data[index + 3] > 128) {
        particlesArray.push(new Particle(x, y));
      }
    }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function createGlobeParticles() {
  globeParticles = [];
  const globeRadius = 100;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 1.4;
  const rings = 24;
  const pointsPerRing = 40;

  for (let i = 0; i < rings; i++) {
    let phi = Math.PI * (i / (rings - 1));
    for (let j = 0; j < pointsPerRing; j++) {
      let theta = 2 * Math.PI * (j / pointsPerRing);
      let x = centerX + globeRadius * Math.sin(phi) * Math.cos(theta);
      let y = centerY + globeRadius * Math.cos(phi);
      globeParticles.push(new Particle(x, y));
    }
  }
}

function createCountryTexts() {
  countryTextArray = countryList.map(c => new CountryText(c));
}

function animate() {
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#083649ff");
  grad.addColorStop(1, "#92d485ff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
  }

  if (isImgLoaded) {
    ctx.globalAlpha = 0.05;
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }

  countryTextArray.forEach(ct => { ct.draw(); ct.update(); });
  particlesArray.forEach(p => { p.draw(); p.update(); });
  globeParticles.forEach(g => { g.draw(); g.update(); });
  requestAnimationFrame(animate);
}

function init() {
  createTextParticles();
  createGlobeParticles();
  createCountryTexts();
}

init();
animate();
