const searchInput = document.querySelector("#search-input");
const postGrid = document.querySelector("#post-grid");
const emptyState = document.querySelector("#empty-state");
const storageKey = "brandons-journal-posts";

function getSavedPosts() {
  try {
    const posts = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(posts) ? posts : [];
  } catch (error) {
    console.error("Could not read saved blog posts.", error);
    return [];
  }
}

function addTextElement(parent, tagName, text, className) {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function renderSavedPosts() {
  if (!postGrid) return;

  getSavedPosts()
    .filter((post) => post.status === "published")
    .forEach((post) => {
      const card = document.createElement("article");
      card.className = "post-card saved-post";
      card.dataset.title = `${post.title} ${post.summary} ${(post.tags || []).join(" ")}`.toLowerCase();
      card.dataset.category = (post.tags || []).join(" ").toLowerCase();

      const link = document.createElement("a");
      link.className = "post-link";
      link.href = `post.html?id=${encodeURIComponent(post.id)}`;

      const artwork = document.createElement("div");
      artwork.className = "post-art saved-post-art";
      if (post.image) {
        artwork.style.backgroundImage = `url("${post.image}")`;
        artwork.setAttribute("role", "img");
        artwork.setAttribute("aria-label", post.imageAlt || post.title);
      } else {
        artwork.setAttribute("aria-hidden", "true");
      }

      const content = document.createElement("div");
      content.className = "post-content";
      const meta = document.createElement("div");
      meta.className = "post-meta";
      addTextElement(meta, "span", (post.tags || []).join(", ") || "Journal");
      const date = document.createElement("time");
      date.dateTime = post.date;
      date.textContent = new Date(`${post.date}T12:00:00`).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      meta.append(date);
      content.append(meta);
      addTextElement(content, "h3", post.title);
      addTextElement(content, "p", post.summary);
      const readLink = addTextElement(content, "span", "Read entry ", "read-link");
      addTextElement(readLink, "span", "→");

      link.append(artwork, content);
      card.append(link);
      postGrid.prepend(card);
    });
}

if (searchInput && postGrid) {
  searchInput.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    let visibleCount = 0;

    postGrid.querySelectorAll(".post-card").forEach((card) => {
      const matches = card.dataset.title.includes(query) || card.dataset.category.includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    emptyState.hidden = visibleCount !== 0;
  });
}

renderSavedPosts();
