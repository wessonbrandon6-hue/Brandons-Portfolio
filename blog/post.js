const postId = new URLSearchParams(window.location.search).get("id");
const articleHeader = document.querySelector("#article-header");
const articleBody = document.querySelector("#article-body");

if (postId && articleHeader && articleBody) {
  try {
    const posts = JSON.parse(localStorage.getItem("brandons-journal-posts") || "[]");
    const post = posts.find((entry) => entry.id === postId && entry.status === "published");

    if (post) {
      document.title = `${post.title} - Brandon's Journal`;
      document.querySelector('meta[name="description"]').content = post.summary;
      articleHeader.replaceChildren();

      const tag = document.createElement("p");
      tag.className = "eyebrow";
      tag.textContent = (post.tags || []).join(" · ") || "Journal";
      const heading = document.createElement("h1");
      heading.textContent = post.title;
      const meta = document.createElement("div");
      meta.className = "post-meta";
      const date = document.createElement("span");
      date.textContent = new Date(`${post.date}T12:00:00`).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      meta.append(date);
      articleHeader.append(tag, heading, meta);

      articleBody.replaceChildren();
      if (post.image) {
        const image = document.createElement("img");
        image.className = "article-image";
        image.src = post.image;
        image.alt = post.imageAlt || post.title;
        articleBody.append(image);
      }
      post.content.split(/\n\s*\n/).filter(Boolean).forEach((paragraph) => {
        const element = document.createElement("p");
        element.textContent = paragraph.trim();
        articleBody.append(element);
      });
    }
  } catch (error) {
    console.error("Could not load this saved post.", error);
  }
}
