const loginContainer = document.getElementById('loginContainer');
const usernameInput = document.getElementById('username');
const loginBtn = document.getElementById('loginBtn');
const postForm = document.getElementById('postForm');
const postsContainer = document.getElementById('postsContainer');
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const currentUserDisplay = document.getElementById('currentUser');
const logoutBtn = document.getElementById('logoutBtn');
const searchContainer = document.getElementById('searchContainer');
const searchInput = document.getElementById('searchInput');
const userHeaderInfo = document.getElementById('userHeaderInfo');
const headerUser = document.getElementById('headerUser');
const imageUrlInput = document.getElementById('imageUrl');


let currentUser = localStorage.getItem('currentUser') || null;
let posts = JSON.parse(localStorage.getItem('posts') || '[]');
let likes = JSON.parse(localStorage.getItem('likes') || '{}');
let editId = null;
let searchQuery = "";

if (currentUser) {
  showBlogUI();
  renderPosts();
}

loginBtn.addEventListener('click', () => {
  const username = usernameInput.value.trim();
  if (!username) return alert("Please enter a username");
  currentUser = username;
  localStorage.setItem('currentUser', currentUser);
  showBlogUI();
  renderPosts();
  userHeaderInfo.style.display = 'flex';
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  currentUser = null;
  postForm.style.display = 'none';
  loginContainer.style.display = 'flex';
  searchContainer.style.display = 'none';
  postsContainer.innerHTML = '';
  userHeaderInfo.style.display = 'none';

});

function showBlogUI() {
  loginContainer.style.display = 'none';
  postForm.style.display = 'block';
  searchContainer.style.display = 'block';
  currentUser.textContent = currentUser;
  currentUserDisplay.textContent = `✒️ ${currentUser}`;
  userHeaderInfo.style.display = 'flex';

  if (!likes[currentUser]) likes[currentUser] = [];
  saveLikes();
}

function renderPosts() {
  const userPosts = posts
    .filter(p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice()
    .reverse();

  postsContainer.innerHTML = userPosts.map(post => {
    const liked = likes[currentUser]?.includes(post.id);
    const hasImage = post.imageUrl && post.imageUrl.trim() !== "";

    return `
      <div class="post" data-id="${post.id}">
        <h2>${post.title}</h2>
        <p class="timestamp">
        <small>Created by: <strong>${post.author || 'Anonymous'}</strong></small>
          Created: ${new Date(post.createdAt).toLocaleString()}${post.updatedAt ?
            ` • Edited: ${new Date(post.updatedAt).toLocaleString()}` : ""}
        </p>
        ${hasImage ? `<img src="${post.imageUrl}" alt="Post image" class="post-image">` : ""}
        <p>${post.content}</p>
        <button class="like-btn ${liked ? 'liked' : ''}">❤️ ${liked ? 'Liked' : 'Like'}</button>
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;
  }).join('');
}

function savePosts() {
  localStorage.setItem('posts', JSON.stringify(posts));
}

function saveLikes() {
  localStorage.setItem('likes', JSON.stringify(likes));
}

postForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const imageUrl = imageUrlInput.value;

  if (!title || !content) return;

  if (editId) {
    const post = posts.find(p => p.id === editId && p.user === currentUser);
    if (post) {
      post.title = title;
      post.content = content;
      post.imageUrl = imageUrl;
      post.updatedAt = new Date().toISOString();
    }
    editId = null;
  } else {
    posts.push({
      id: Date.now(),
      title,
      content,
      imageUrl,
      user: currentUser,
      createdAt: new Date().toISOString(),
      author: currentUser || 'Anonymous'
    });
  }

  savePosts();
  renderPosts();
  postForm.reset();
  postBtn.textContent = "Post";

});

postsContainer.addEventListener('click', e => {
  const postEl = e.target.closest('.post');
  const postId = Number(postEl.dataset.id);
  const post = posts.find(p => p.id === postId && p.user === currentUser);

  if (e.target.classList.contains('like-btn')) {
    const userLikes = likes[currentUser] || [];
    if (userLikes.includes(postId)) {
      likes[currentUser] = userLikes.filter(id => id !== postId);
    } else {
      likes[currentUser].push(postId);
    }
    saveLikes();
    renderPosts();
  }

  if (e.target.classList.contains('edit')) {
    titleInput.value = post.title;
    contentInput.value = post.content;
    imageUrlInput.value = post.imageUrl || '';
    editId = postId;
  }

  if (e.target.classList.contains('delete')) {
    posts = posts.filter(p => !(p.id === postId && p.user === currentUser));
    savePosts();
    renderPosts();
  }
});

searchInput.addEventListener('input', e => {
  searchQuery = e.target.value;
  renderPosts();
});
