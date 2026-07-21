const skills = [
  "HTML5", "CSS3", "JavaScript", "React", "Bootstrap", "Python",
  "SQL", "MySQL", "REST APIs", "Firebase", "Vercel", "Git",
  "GitHub", "VS Code", "Figma", "Postman", "DOM", "Debugging",
  "Raspberry Pi", "UART", "PCB", "IoT"
];

const colors = ["#3df7ff", "#579dff", "#ff4fd8", "#a8ff64", "#ffd166"];
const stage = document.getElementById("physicsStage");
const cursorGlow = document.querySelector(".cursor-glow");
const blocks = [];
let activeBlock = null;
let lastPointer = { x: 0, y: 0, t: performance.now() };

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function createSkillBlocks() {
  const rect = stage.getBoundingClientRect();

  skills.forEach((label, index) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "skill-block";
    el.textContent = label;
    el.style.setProperty("--block-glow", colors[index % colors.length]);
    el.style.setProperty("--rot", `${random(-9, 9)}deg`);
    stage.appendChild(el);

    const width = Math.max(106, label.length * 11 + 36);
    const block = {
      el,
      x: random(20, Math.max(40, rect.width - width - 20)),
      y: random(90, Math.max(150, rect.height - 160)),
      vx: random(-1.2, 1.2),
      vy: random(-0.8, 0.8),
      width,
      height: 48,
      grabbed: false,
      mass: random(0.92, 1.12)
    };

    el.style.minWidth = `${width}px`;
    blocks.push(block);

    el.addEventListener("pointerdown", (event) => grabBlock(event, block));
  });
}

function grabBlock(event, block) {
  activeBlock = block;
  block.grabbed = true;
  block.offsetX = event.clientX - block.x;
  block.offsetY = event.clientY - block.y;
  block.vx = 0;
  block.vy = 0;
  lastPointer = { x: event.clientX, y: event.clientY, t: performance.now() };
  block.el.setPointerCapture(event.pointerId);
}

window.addEventListener("pointermove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;

  if (!activeBlock) return;

  const now = performance.now();
  const dt = Math.max(16, now - lastPointer.t);
  activeBlock.x = event.clientX - activeBlock.offsetX;
  activeBlock.y = event.clientY - activeBlock.offsetY;
  activeBlock.vx = (event.clientX - lastPointer.x) / dt * 16;
  activeBlock.vy = (event.clientY - lastPointer.y) / dt * 16;
  lastPointer = { x: event.clientX, y: event.clientY, t: now };
});

window.addEventListener("pointerup", () => {
  if (!activeBlock) return;
  activeBlock.grabbed = false;
  activeBlock = null;
});

function collide(a, b) {
  const ax = a.x + a.width / 2;
  const ay = a.y + a.height / 2;
  const bx = b.x + b.width / 2;
  const by = b.y + b.height / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const overlapX = (a.width + b.width) / 2 - Math.abs(dx);
  const overlapY = (a.height + b.height) / 2 - Math.abs(dy);

  if (overlapX <= 0 || overlapY <= 0) return;

  if (overlapX < overlapY) {
    const push = overlapX / 2 * Math.sign(dx || 1);
    if (!a.grabbed) a.x -= push;
    if (!b.grabbed) b.x += push;
    const av = a.vx;
    a.vx = b.vx * 0.88;
    b.vx = av * 0.88;
  } else {
    const push = overlapY / 2 * Math.sign(dy || 1);
    if (!a.grabbed) a.y -= push;
    if (!b.grabbed) b.y += push;
    const av = a.vy;
    a.vy = b.vy * 0.88;
    b.vy = av * 0.88;
  }
}

function updatePhysics() {
  const rect = stage.getBoundingClientRect();

  for (const block of blocks) {
    if (!block.grabbed) {
      block.vy += 0.025 * block.mass;
      block.vx *= 0.995;
      block.vy *= 0.995;
      block.x += block.vx;
      block.y += block.vy;
    }

    if (block.x < 8) {
      block.x = 8;
      block.vx *= -0.86;
    }

    if (block.x + block.width > rect.width - 8) {
      block.x = rect.width - block.width - 8;
      block.vx *= -0.86;
    }

    if (block.y < 70) {
      block.y = 70;
      block.vy *= -0.82;
    }

    if (block.y + block.height > rect.height - 34) {
      block.y = rect.height - block.height - 34;
      block.vy *= -0.78;
      block.vx *= 0.985;
    }
  }

  for (let i = 0; i < blocks.length; i += 1) {
    for (let j = i + 1; j < blocks.length; j += 1) {
      collide(blocks[i], blocks[j]);
    }
  }

  for (const block of blocks) {
    block.el.style.transform = `translate3d(${block.x}px, ${block.y}px, 0) rotate(var(--rot))`;
  }

  requestAnimationFrame(updatePhysics);
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  }, { threshold: 0.18 });

  document.querySelectorAll(".reveal").forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index * 70, 420)}ms`;
    observer.observe(el);
  });
}

function setupMagneticButtons() {
  document.querySelectorAll(".magnetic-btn").forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });
}

window.addEventListener("resize", () => {
  const rect = stage.getBoundingClientRect();
  blocks.forEach((block) => {
    block.x = Math.min(block.x, rect.width - block.width - 8);
    block.y = Math.min(block.y, rect.height - block.height - 34);
  });
});

createSkillBlocks();
setupReveal();
setupMagneticButtons();
requestAnimationFrame(updatePhysics);
