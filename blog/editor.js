const STORAGE_KEY = "brandons-journal-posts";
const form = document.querySelector("#post-form");
const titleInput = document.querySelector("#post-title");
const summaryInput = document.querySelector("#post-summary");
const contentInput = document.querySelector("#post-content");
const tagsInput = document.querySelector("#post-tags");
const imageInput = document.querySelector("#post-image");
const imageAltInput = document.querySelector("#post-image-alt");
const imageAltField = document.querySelector("#image-alt-field");
const imagePreview = document.querySelector("#image-preview");
const message = document.querySelector("#editor-message");
const savedList = document.querySelector("#saved-list");
const noSavedPosts = document.querySelector("#no-saved-posts");
let selectedImage = "";

function readPosts() {
  const posts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (!Array.isArray(posts)) throw new Error("Saved posts are not in the expected format.");
  return posts;
}

function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function announce(text, isError) {
  message.textContent = text;
  message.classList.toggle("error", Boolean(isError));
}

function resetForm() {
  form.reset();
  document.querySelector("#post-id").value = "";
  selectedImage = "";
  imagePreview.hidden = true;
  imagePreview.removeAttribute("src");
  imageAltField.hidden = true;
  document.querySelector("#cancel-edit").hidden = true;
}

function readForm(status) {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return {
    id: document.querySelector("#post-id").value || `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    title: titleInput.value.trim(),
    summary: summaryInput.value.trim(),
    content: contentInput.value.trim(),
    tags: [...new Set(tagsInput.value.split(",").map((tag) => tag.trim()).filter(Boolean))],
    date: localDate,
    image: selectedImage,
    imageAlt: imageAltInput.value.trim(),
    status,
  };
}

function renderSavedList() {
  let posts;
  try {
    posts = readPosts();
  } catch (error) {
    announce(`Could not load saved entries: ${error.message}`, true);
    return;
  }

  savedList.replaceChildren();
  noSavedPosts.hidden = posts.length > 0;
  posts.forEach((post) => {
    const row = document.createElement("article");
    row.className = "saved-row";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = post.title;
    const info = document.createElement("p");
    info.textContent = `${post.status === "published" ? "Published on this browser" : "Draft"} · ${(post.tags || []).join(", ") || "No tags"}`;
    details.append(title, info);

    const actions = document.createElement("div");
    actions.className = "saved-row-actions";
    const edit = document.createElement("button");
    edit.className = "text-button";
    edit.type = "button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => loadPost(post.id));
    const remove = document.createElement("button");
    remove.className = "text-button danger";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deletePost(post.id));
    actions.append(edit, remove);
    row.append(details, actions);
    savedList.append(row);
  });
}

function loadPost(id) {
  const post = readPosts().find((entry) => entry.id === id);
  if (!post) {
    announce("That entry could not be found.", true);
    return;
  }
  document.querySelector("#post-id").value = post.id;
  titleInput.value = post.title;
  summaryInput.value = post.summary;
  contentInput.value = post.content;
  tagsInput.value = (post.tags || []).join(", ");
  imageAltInput.value = post.imageAlt || "";
  selectedImage = post.image || "";
  imagePreview.hidden = !selectedImage;
  if (selectedImage) imagePreview.src = selectedImage;
  imageAltField.hidden = !selectedImage;
  document.querySelector("#cancel-edit").hidden = false;
  announce(`Editing “${post.title}”. Save as a draft or publish when ready.`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deletePost(id) {
  if (!window.confirm("Delete this saved entry? This cannot be undone.")) return;
  try {
    savePosts(readPosts().filter((post) => post.id !== id));
    renderSavedList();
    announce("Entry deleted.");
  } catch (error) {
    announce(`Could not delete the entry: ${error.message}`, true);
  }
}

function savePost(status) {
  if (!form.reportValidity()) return;
  const post = readForm(status);
  try {
    const posts = readPosts();
    const existingIndex = posts.findIndex((entry) => entry.id === post.id);
    if (existingIndex === -1) posts.unshift(post);
    else posts[existingIndex] = post;
    savePosts(posts);
    resetForm();
    renderSavedList();
    announce(status === "published" ? "Published on this browser. Open the journal to see it." : "Draft saved in this browser.");
  } catch (error) {
    announce(`Could not save this entry. Your browser may be out of storage space. ${error.message}`, true);
  }
}

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) {
    imageInput.value = "";
    announce("Choose a JPG, PNG, GIF, or WebP image.", true);
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    imageInput.value = "";
    announce("That image is larger than 2 MB. Choose a smaller image.", true);
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    selectedImage = reader.result;
    imagePreview.src = selectedImage;
    imagePreview.hidden = false;
    imageAltField.hidden = false;
    announce("Image ready to save.");
  });
  reader.addEventListener("error", () => announce("The image could not be read. Try another file.", true));
  reader.readAsDataURL(file);
});

document.querySelector("#save-draft").addEventListener("click", () => savePost("draft"));
document.querySelector("#cancel-edit").addEventListener("click", () => {
  resetForm();
  announce("Edit cancelled.");
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  savePost("published");
});

renderSavedList();
