/* ============================================================
   VisionForge — AI Image Studio
   ============================================================ */

const API_URL =
  "https://ai-image-generator-aykl.onrender.com/api/generate-image";

/* ── DOM refs ───────────────────────────────────────────────── */
const form = document.getElementById("imageForm");
const promptInput = document.getElementById("prompt");
const loader = document.getElementById("loader");
const placeholder = document.getElementById("placeholder");
const generatedImg = document.getElementById("generatedImage");
const errorBox = document.getElementById("errorBox");
const downloadBtn = document.getElementById("downloadBtn");
const galleryGrid = document.getElementById("galleryGrid");
const statusPill = document.getElementById("statusPill");
const statusText = statusPill.querySelector(".status-text");
const charCount = document.getElementById("charCount");
const generateBtn = document.getElementById("generateBtn");
const progressBar = document.getElementById("progressBar");
const clearBtn = document.getElementById("clearGallery");

let currentImage = null;
let progressTimer = null;

/* ── Character counter ─────────────────────────────────────── */
promptInput.addEventListener("input", () => {
  promptInput.setCustomValidity('');
  const len = promptInput.value.length;
  charCount.textContent = `${len} / 500`;
  charCount.classList.toggle("warn", len > 450);
});

// Keep keyboard and pointer selection in sync.
form.addEventListener('change', ({ target }) => {
  if (target.type !== 'radio') return;
  for (const radio of form.elements[target.name]) {
    radio.closest('label').classList.toggle('active', radio.checked);
  }
});

/* ── Prompt chips ───────────────────────────────────────────── */
document.querySelectorAll(".chip[data-prompt]").forEach((chip) => {
  chip.addEventListener("click", () => {
    promptInput.value = chip.dataset.prompt;
    promptInput.dispatchEvent(new Event('input'));
    promptInput.focus();
  });
});

/* ── Status helpers ─────────────────────────────────────────── */
function setStatus(type, label) {
  statusPill.className = `status-pill ${type}`;
  statusText.textContent = label;
}

/* ── Progress bar ───────────────────────────────────────────── */
function startProgress() {
  let pct = 0;
  progressBar.style.width = "0%";
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    pct = Math.min(pct + Math.random() * 5, 88);
    progressBar.style.width = `${pct}%`;
  }, 280);
}

function finishProgress(cb) {
  clearInterval(progressTimer);
  progressBar.style.width = "100%";
  setTimeout(cb, 420);
}

/* ── State renderers ────────────────────────────────────────── */
function showLoading() {
  loader.classList.remove("hidden");
  placeholder.classList.add("hidden");
  generatedImg.classList.add("hidden");
  errorBox.classList.add("hidden");
  downloadBtn.disabled = true;
  generateBtn.disabled = true;
  setStatus("busy", "Generating");
  startProgress();
  revealCanvas();
}

function revealCanvas() {
  if (matchMedia('(max-width: 900px)').matches) {
    document.querySelector('.canvas-panel').scrollIntoView({ block: 'start' });
  }
}

function showError(msg) {
  finishProgress(() => {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
    loader.classList.add("hidden");
    placeholder.classList.toggle('hidden', Boolean(currentImage));
    generatedImg.classList.toggle('hidden', !currentImage);
    downloadBtn.disabled = !currentImage;
    setStatus("idle", "Error");
    generateBtn.disabled = false;
  });
}

function showImage(url, prompt) {
  finishProgress(() => {
    currentImage = url;
    generatedImg.src = url;
    generatedImg.classList.remove("hidden");
    loader.classList.add("hidden");
    placeholder.classList.add("hidden");
    downloadBtn.disabled = false;
    generateBtn.disabled = false;
    setStatus("done", "Done");
    generatedImg.alt = prompt;
    addToGallery(url, prompt);
  });
}

/* ── Form submit ────────────────────────────────────────────── */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (generateBtn.disabled) return;
  const prompt = promptInput.value.trim();

  if (prompt.length < 5) {
    promptInput.setCustomValidity('Describe your image in at least 5 characters.');
    promptInput.reportValidity();
    return;
  }

  const { artStyle: style, canvasSize: size, quality } = Object.fromEntries(new FormData(form));
  showLoading();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, style, size, quality }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Image generation failed.");

    if (!data.image) throw new Error('No image returned. Please try again.');
    showImage(data.image, prompt);
  } catch (err) {
    showError(err.message || "Something went wrong. Please try again.");
  }
});

/* ── Download ───────────────────────────────────────────────── */
downloadBtn.addEventListener("click", () => {
  if (!currentImage) return;
  const a = document.createElement("a");
  a.href = currentImage;
  a.download = `visionforge-${Date.now()}.png`;
  a.click();
});

/* ── Gallery ────────────────────────────────────────────────── */
function makeGalleryItem(url, prompt) {
  const item = document.createElement("div");
  item.className = "gallery-item";
  item.setAttribute("role", "listitem");

  const img = document.createElement("img");
  img.src = url;
  img.alt = prompt ? `Generated: ${prompt.slice(0, 60)}` : "AI-generated image";
  img.loading = "lazy";

  const overlay = document.createElement("div");
  overlay.className = "gallery-item-overlay";
  overlay.setAttribute("aria-hidden", "true");
  const p = document.createElement("p");
  p.textContent = prompt || "AI-generated image";
  overlay.appendChild(p);

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'gallery-open';
  open.setAttribute('aria-label', 'Open image and reuse prompt: ' + img.alt);
  open.title = 'Open image and reuse prompt';
  open.addEventListener('click', () => {
    if (generateBtn.disabled) return;
    currentImage = url;
    generatedImg.src = url;
    generatedImg.alt = img.alt;
    generatedImg.classList.remove('hidden');
    placeholder.classList.add('hidden');
    errorBox.classList.add('hidden');
    downloadBtn.disabled = false;
    promptInput.value = prompt || '';
    promptInput.dispatchEvent(new Event('input'));
    setStatus('done', 'Saved');
    downloadBtn.focus({ preventScroll: true });
    document.querySelector('.canvas-panel').scrollIntoView({ block: 'start' });
  });
  item.append(img, overlay, open);
  return item;
}

function removeEmptyState() {
  const empty = document.getElementById("galleryEmpty");
  empty?.remove();
}

function addToGallery(url, prompt) {
  removeEmptyState();
  galleryGrid.prepend(makeGalleryItem(url, prompt));

  while (galleryGrid.children.length > 16) galleryGrid.lastElementChild.remove();
  try {
    const saved = readGallery();
    saved.unshift({ url, prompt });
    localStorage.setItem('vf_gallery', JSON.stringify(saved.slice(0, 16)));
  } catch {
    setStatus('idle', 'Unsaved');
    errorBox.textContent = 'Browser storage is full or unavailable. Download your image before leaving.';
    errorBox.classList.remove('hidden');
  }
}

function readGallery() {
  const saved = JSON.parse(localStorage.getItem('vf_gallery') || '[]');
  return saved.filter(item => typeof item?.url === 'string').slice(0, 16);
}

function loadGallery() {
  let saved;
  try { saved = readGallery(); } catch { return; }
  if (!saved.length) return;
  removeEmptyState();
  saved.forEach(({ url, prompt }) =>
    galleryGrid.append(makeGalleryItem(url, prompt)),
  );
}

clearBtn?.addEventListener("click", () => {
  if (!confirm('Clear all recent creations from this browser? This cannot be undone.')) return;
  try { localStorage.removeItem('vf_gallery'); } catch {
    alert('Browser storage is unavailable. Your saved gallery could not be cleared.');
    return;
  }
  if (!generateBtn.disabled) setStatus('idle', 'Ready');
  galleryGrid.innerHTML = "";
  const empty = document.createElement("div");
  empty.id = "galleryEmpty";
  empty.className = "gallery-empty";
  empty.innerHTML = `
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="8" y="16" width="48" height="36" rx="4" stroke="#2E2E4E" stroke-width="2"/>
      <path d="M8 38l12-10 10 8 10-12 14 18" stroke="#2E2E4E" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="22" cy="27" r="3" stroke="#2E2E4E" stroke-width="2"/>
    </svg>
    <p>Gallery cleared — generate your first image above.</p>
  `;
  galleryGrid.appendChild(empty);
});

loadGallery();
