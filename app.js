const DEFAULT_POSTS = [
  {
    id: "1",
    title: "Modern Web Layout ke 4 Zaroori Rules",
    category: "Guides",
    author: "Aarav",
    date: "15 Dec 2026",
    excerpt: "Clean spacing, clear hierarchy aur fast loading se visitors aasani se content padh pate hain.",
    content: [
      "Ek modern website mein zaroori hai ki visitor ko pehle hi second mein samajh aaye ki page kis baare mein hai.",
      "Cards aur buttons ke beech sahi spacing rakhein taaki mobile aur desktop dono par layout saaf dikhe.",
      "Jab users post submit karein, to publish karne se pehle quality aur originality check karna sabse zaroori hai."
    ]
  },
  {
    id: "2",
    title: "Subah Jaldi Uthne Ka Mera Anubhav",
    category: "Stories",
    author: "Meera",
    date: "14 Dec 2026",
    excerpt: "Shant subah mein kaam shuru karne se din bhar focus aur energy kaise bani rehti hai.",
    content: [
      "Subah ke waqt phone notifications band rakh kar 30 minute kaam karne se din ki shuruaat bahut behtar hoti hai.",
      "Chhote-chhote daily habits lambe waqt mein bada fark laate hain."
    ]
  },
  {
    id: "3",
    title: "Static Site Se Dynamic Platform Tak Ka Safar",
    category: "Tech",
    author: "Kabir",
    date: "12 Dec 2026",
    excerpt: "HTML/JS se shuru karke database aur SEO kaise joda jata hai, iski ek seedhi samajh.",
    content: [
      "Pehle UI aur pages ko HTML, CSS aur JS se banayein.",
      "Uske baad database jodne se user-submitted posts save ho sakte hain aur Google Search ke liye har post ka alag page banta hai."
    ]
  }
];

function getPosts() {
  const saved = localStorage.getItem("community_posts");
  if (!saved) {
    localStorage.setItem("community_posts", JSON.stringify(DEFAULT_POSTS));
    return DEFAULT_POSTS;
  }
  try {
    return JSON.parse(saved);
  } catch {
    return DEFAULT_POSTS;
  }
}

function savePosts(posts) {
  localStorage.setItem("community_posts", JSON.stringify(posts));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderFeed(category = "all") {
  const feedEl = document.getElementById("feed");
  if (!feedEl) return;

  const posts = getPosts();
  const filtered = category === "all"
    ? posts
    : posts.filter((p) => p.category.toLowerCase() === category.toLowerCase());

  if (filtered.length === 0) {
    feedEl.innerHTML = `<p class="meta">Is category mein abhi koi post nahi hai.</p>`;
    return;
  }

  feedEl.innerHTML = filtered.map((post) => `
    <article class="post-card">
      <div>
        <span class="badge">${escapeHtml(post.category)}</span>
        <h2><a href="post.html?id=${encodeURIComponent(post.id)}">${escapeHtml(post.title)}</a></h2>
        <p class="excerpt">${escapeHtml(post.excerpt)}</p>
      </div>
      <div class="meta">By ${escapeHtml(post.author)} • ${escapeHtml(post.date)}</div>
    </article>
  `).join("");
}

function initFilters() {
  const chips = document.querySelectorAll(".chip[data-cat]");
  if (!chips.length) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderFeed(chip.dataset.cat);
    });
  });
}

function initSubmitForm() {
  const btn = document.getElementById("submitPostBtn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const title = document.getElementById("postTitle").value.trim();
    const category = document.getElementById("postCategory").value;
    const author = document.getElementById("postAuthor").value.trim();
    const contentRaw = document.getElementById("postContent").value.trim();
    const statusEl = document.getElementById("submitStatus");

    if (!title || !author || !contentRaw) {
      statusEl.textContent = "Kripya Title, Aapka Naam, aur Post Content bhar dein.";
      return;
    }

    const paragraphs = contentRaw.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const excerptText = paragraphs[0].slice(0, 120) + (paragraphs[0].length > 120 ? "..." : "");
    const posts = getPosts();

    const newPost = {
      id: String(Date.now()),
      title,
      category,
      author,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      excerpt: excerptText,
      content: paragraphs
    };

    posts.unshift(newPost);
    savePosts(posts);

    statusEl.textContent = "Aapka post save ho gaya hai! Aap Feed mein jaakar ise dekh sakte hain.";
    document.getElementById("postTitle").value = "";
    document.getElementById("postAuthor").value = "";
    document.getElementById("postContent").value = "";
  });
}

function renderSinglePost() {
  const titleEl = document.getElementById("articleTitle");
  if (!titleEl) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const posts = getPosts();
  const post = posts.find((p) => String(p.id) === String(id)) || posts[0];

  if (!post) {
    titleEl.textContent = "Post nahi mila";
    return;
  }

  document.title = `${post.title} — CommunityHub`;
  const metaDesc = document.getElementById("metaDesc");
  if (metaDesc) metaDesc.setAttribute("content", post.excerpt);

  document.getElementById("articleCategory").textContent = post.category;
  titleEl.textContent = post.title;
  document.getElementById("articleMeta").textContent = `By ${post.author} • ${post.date}`;
  document.getElementById("articleBody").innerHTML = post.content
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderFeed();
  initFilters();
  initSubmitForm();
  renderSinglePost();
});