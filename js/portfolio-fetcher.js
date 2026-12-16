// Replace with your GitHub username, repository name, and image directory path
const GITHUB_USERNAME = "Martijn2410";
const GITHUB_REPO = "itzbrenden-site";
const FOLDER_PATH = "img/artPortfolio";

// Add your specific publishing branch name here (e.g., "gh-pages")
const BRANCH_NAME = "modern-design-v2";

// Append ?ref=BRANCH_NAME to tell GitHub exactly which branch to look at
const API_URL = `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/contents/${FOLDER_PATH}?ref=${BRANCH_NAME}`;
const DESCRIPTIONS_URL = "json/descriptions.json";

// Cache settings: 60 minutes in milliseconds
const CACHE_DURATION = 60 * 60 * 1000; 
const CACHE_KEY = "portfolioImageData";
const CACHE_TIME_KEY = "portfolioImageFetchTime";
let portfolioDescriptions = null;
let descriptionFetchFailed = false;
let selectedImageName = "";

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("portfolio-grid");
  if (!container) return;

  const userAgent = navigator.userAgent;
  const isGeckoBased = userAgent.includes("Gecko/") && !userAgent.includes("like Gecko");

  if (isGeckoBased) {
    const layout = document.getElementById("portfolio-layout");
    const notice = document.getElementById("portfolio-browser-notice");

    if (!layout || !notice) {
      console.error("Portfolio browser compatibility notice is missing.");
      return;
    }

    layout.hidden = true;
    notice.hidden = false;
    return;
  }

  const featureImage = document.getElementById("portfolio-feature-image");
  featureImage?.addEventListener("load", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    featureImage.animate([
      { opacity: 0.55, scale: "0.94", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      { opacity: 1, scale: "1.02", offset: 0.75, easing: "ease-out" },
      { opacity: 1, scale: "1" }
    ], {
      duration: 350
    });
  });

  loadPortfolioDescriptions();

  const cachedData = localStorage.getItem(CACHE_KEY);
  const cacheTime = localStorage.getItem(CACHE_TIME_KEY);
  const currentTime = Date.now();

  // Check if we have cached data AND if it's less than an hour old
  if (cachedData && cacheTime && (currentTime - parseInt(cacheTime) < CACHE_DURATION)) {
    console.log("Loading portfolio from local cache...");
    const files = JSON.parse(cachedData);
    processAndRenderFiles(files, container);
  } else {
    console.log("Fetching fresh portfolio from GitHub...");
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
        return res.json();
      })
      .then((files) => {
        // Save the successful response and the current time to localStorage
        localStorage.setItem(CACHE_KEY, JSON.stringify(files));
        localStorage.setItem(CACHE_TIME_KEY, currentTime.toString());
        
        processAndRenderFiles(files, container);
      })
      .catch((err) => {
        console.error("Could not fetch repo images:", err);
        // Fallback: If GitHub rate limits us but we have expired cache, show it anyway
        if (cachedData) {
            console.log("Falling back to expired cache due to fetch error.");
            processAndRenderFiles(JSON.parse(cachedData), container);
        }
      });
  }
});

function loadPortfolioDescriptions() {
  fetch(DESCRIPTIONS_URL, { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`Description fetch error: ${res.status}`);
      return res.json();
    })
    .then((descriptions) => {
      if (
        !descriptions ||
        typeof descriptions !== "object" ||
        Array.isArray(descriptions) ||
        Object.values(descriptions).some((description) => typeof description !== "string")
      ) {
        throw new Error("Portfolio descriptions must map image filenames to text.");
      }

      portfolioDescriptions = descriptions;
      updatePortfolioDescription();
    })
    .catch((err) => {
      console.error("Could not fetch portfolio descriptions:", err);
      descriptionFetchFailed = true;
      updatePortfolioDescription();
    });
}

function updatePortfolioDescription() {
  const description = document.getElementById("portfolio-feature-description");
  if (!description) return;

  if (descriptionFetchFailed) {
    description.textContent = "Image descriptions could not be loaded.";
    return;
  }

  if (portfolioDescriptions) {
    description.textContent = portfolioDescriptions[selectedImageName] || "";
  }
}

function processAndRenderFiles(files, container) {
  // Filter for standard image formats
  const validExtensions = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4"];
  
  const images = files
    .filter((file) => validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext)))
    .reverse(); // <-- Add this line to flip the order

  renderGallery(images, container);

  // Re-initialize like state and lightbox clicks once DOM elements exist
  if (typeof initLikes === "function") initLikes();
  if (typeof initLightbox === "function") initLightbox();
}

function cleanTitle(filename) {
  return filename
    .replace(/\.[^/.]+$/, "") // 1. Removes the file extension
    .replace(/^\[.*?\]/, "")  // 2. Removes any [Text] at the very beginning
    .replace(/[-_]+/g, " ")   // 3. Replaces dashes/underscores with spaces
    .trim();                  // 4. Cleans up edge spaces
}

function isVideoFile(filename) {
  return filename.toLowerCase().endsWith(".mp4");
}

function renderGallery(images, container) {
  const fragment = document.createDocumentFragment();

  images.forEach((imgObj) => {
    const rawName = imgObj.name;
    const formattedTitle = cleanTitle(rawName);
    const postId = "post-" + rawName.replace(/[^a-zA-Z0-9]/g, "");

    // Exact card container required by portfolio styling[cite: 12, 16]
    const card = document.createElement("div");
    card.className = "image-containerNoEffect unselectable";

    // Like button
    const likeBtn = document.createElement("button");
    likeBtn.className = "image-container-button like-button unselectable";
    likeBtn.dataset.postId = postId;
    likeBtn.setAttribute("aria-label", "Like post");
    likeBtn.innerHTML = '<span class="material-symbols-outlined">thumb_up</span>';
    card.appendChild(likeBtn);

    // Download button pointing to the image file
    const dlLink = document.createElement("a");
    dlLink.href = imgObj.download_url || imgObj.path;
    dlLink.target = "_blank";
    dlLink.download = rawName;
    dlLink.className = "image-container-download unselectable";
    dlLink.setAttribute("aria-label", "Download image");
    dlLink.innerHTML = '<span class="material-symbols-outlined">download</span>';
    card.appendChild(dlLink);

    const thumbnail = isVideoFile(rawName)
      ? document.createElement("video")
      : document.createElement("img");
    thumbnail.className = "thumbnail skeleton";
    thumbnail.tabIndex = 0;
    thumbnail.setAttribute("role", "button");
    thumbnail.setAttribute("aria-label", `View ${formattedTitle}`);
    thumbnail.setAttribute("aria-pressed", "false");
    thumbnail.addEventListener("click", () => {
      selectPortfolioImage(imgObj, formattedTitle, card, container);
    });
    thumbnail.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        thumbnail.click();
      }
    });

    if (thumbnail instanceof HTMLVideoElement) {
      thumbnail.src = imgObj.path;
      thumbnail.muted = true;
      thumbnail.autoplay = true;
      thumbnail.loop = true;
      thumbnail.playsInline = true;
      thumbnail.preload = "metadata";
      thumbnail.addEventListener("loadeddata", () => thumbnail.classList.remove("skeleton"));
    } else {
      thumbnail.alt = formattedTitle;
      thumbnail.loading = "lazy";
      thumbnail.decoding = "async";
      thumbnail.addEventListener("load", () => thumbnail.classList.remove("skeleton"));
      thumbnail.src = imgObj.path;
    }

    card.appendChild(thumbnail);

    // Title label[cite: 12, 16]
    const titleDiv = document.createElement("div");
    titleDiv.className = "image-title";
    titleDiv.textContent = formattedTitle;
    card.appendChild(titleDiv);

    fragment.appendChild(card);
  });

  container.appendChild(fragment);

  if (images.length > 0) {
    const firstCard = container.querySelector(".image-containerNoEffect");
    selectPortfolioImage(images[0], cleanTitle(images[0].name), firstCard, container);
  }
}

function selectPortfolioImage(imgObj, title, selectedCard, container) {
  const featureImage = document.getElementById("portfolio-feature-image");
  const featureVideo = document.getElementById("portfolio-feature-video");
  const featureTitle = document.getElementById("portfolio-feature-title");
  const featureLike = document.querySelector(".portfolio-feature-like");
  const featureDownload = document.querySelector(".portfolio-feature-download");

  if (!featureImage || !featureTitle) return;

  if (isVideoFile(imgObj.name)) {
    if (!featureVideo) {
      console.error("Portfolio video viewer is missing.");
      return;
    }

    featureImage.hidden = true;
    featureVideo.hidden = false;
    featureVideo.src = imgObj.path;
    featureVideo.setAttribute("aria-label", title);
    featureVideo.load();
  } else {
    if (featureVideo) {
      featureVideo.pause();
      featureVideo.removeAttribute("src");
      featureVideo.load();
      featureVideo.hidden = true;
    }

    featureImage.hidden = false;
    featureImage.src = imgObj.path;
    featureImage.alt = title;
  }

  featureTitle.textContent = title;
  selectedImageName = imgObj.name;
  updatePortfolioDescription();

  if (featureLike) {
    const postId = "post-" + imgObj.name.replace(/[^a-zA-Z0-9]/g, "");
    const likedPosts = JSON.parse(localStorage.getItem("likedPosts")) || {};
    featureLike.dataset.postId = postId;
    featureLike.setAttribute("aria-label", `Like ${title}`);
    featureLike.classList.toggle("liked", Boolean(likedPosts[postId]));
  }

  if (featureDownload) {
    featureDownload.href = imgObj.download_url || imgObj.path;
    featureDownload.download = imgObj.name;
    featureDownload.setAttribute("aria-label", `Download ${title}`);
  }

  container.querySelectorAll(".thumbnail").forEach((thumbnail) => {
    const isSelected = thumbnail.closest(".image-containerNoEffect") === selectedCard;
    thumbnail.setAttribute("aria-pressed", String(isSelected));
    thumbnail.closest(".image-containerNoEffect").classList.toggle("is-selected", isSelected);
  });
}