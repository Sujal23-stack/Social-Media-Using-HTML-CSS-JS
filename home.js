// ================= SESSION =================
let sessionId = localStorage.getItem("sessionId");
let user = JSON.parse(localStorage.getItem("user"));
if(!sessionId || !user) window.location.href="login.html";

// ================= FAKE USERS =================
let allUsers = JSON.parse(localStorage.getItem("allUsers")) || [
  {username:"Alice", followersArray:["Bob","Charlie"], followingArray:["Bob"], profilePic:"https://i.pravatar.cc/100?img=1", bio:"Beach lover 🌊"},
  {username:"Bob", followersArray:["Alice"], followingArray:["Alice","Charlie"], profilePic:"https://i.pravatar.cc/100?img=2", bio:"Foodie 🍝"},
  {username:"Charlie", followersArray:["Alice"], followingArray:["Bob"], profilePic:"https://i.pravatar.cc/100?img=3", bio:"Hiker 🏞️"},
  {username:"Dave", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=4", bio:"I like coding 💻"},
  {username:"Eve", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=5", bio:"Photographer 📷"},
  {username:"Frank", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=6", bio:"Gamer 🎮"},
  {username:"Grace", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=7", bio:"Traveler ✈️"},
  {username:"Heidi", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=8", bio:"Bookworm 📚"},
  {username:"Ivan", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=9", bio:"Musician 🎵"},
  {username:"Judy", followersArray:[], followingArray:[], profilePic:"https://i.pravatar.cc/100?img=10", bio:"Artist 🎨"}
];

// Add current user if not in list
if(!allUsers.some(u=>u.username===user.username)) allUsers.push({...user, followersArray:[], followingArray:[]});
localStorage.setItem("allUsers", JSON.stringify(allUsers));

// ================= FAKE POSTS =================
if(!localStorage.getItem("posts")){
  let posts = [];
  let sampleTexts = [
    "Had an amazing day! 😎 #fun #weekend",
    "Loving this new recipe 🍝 #foodie",
    "Nature walk today 🌳 #hiking #freshair",
    "Just finished a cool project 💻 #coding",
    "Music makes life better 🎵 #vibes",
    "Traveling to new places ✈️ #wanderlust",
    "Reading a great book 📚 #bookworm",
    "Art is life 🎨 #creativity",
    "Workout done 🏋️‍♂️ #fitness",
    "Coffee time ☕ #morningvibes"
  ];
  let sampleImages = [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600718372164-9f1f4c282a33?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1510626176961-4b64d22d50f6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1519985176271-adb1088fa94c?auto=format&fit=crop&w=800&q=80"
  ];
  for(let i=0;i<50;i++){
    let u = allUsers[Math.floor(Math.random()*allUsers.length)];
    posts.push({
      author:u.username,
      authorProfilePic:u.profilePic,
      content: sampleTexts[Math.floor(Math.random()*sampleTexts.length)],
      image: Math.random()<0.6? sampleImages[Math.floor(Math.random()*sampleImages.length)]:null,
      timestamp: Date.now()-Math.floor(Math.random()*100000000),
      likes: allUsers.filter(()=>Math.random()<0.3).map(u=>u.username),
      comments: allUsers.filter(()=>Math.random()<0.2).map(u=>({user:u.username,text:sampleTexts[Math.floor(Math.random()*sampleTexts.length)]}))
    });
  }
  localStorage.setItem("posts", JSON.stringify(posts));
}

// ================= PROFILE =================
const profilePicEl = document.getElementById("profilePic");
const profileNameEl = document.getElementById("profileName");
const profileBioEl = document.getElementById("profileBio");
const followersCountEl = document.getElementById("followersCount");
const followingCountEl = document.getElementById("followingCount");

function renderProfile(){
  profileNameEl.innerText = user.username;
  profileBioEl.innerText = user.bio || "";
  followersCountEl.innerText = user.followersArray?.length || 0;
  followingCountEl.innerText = user.followingArray?.length || 0;
  if(user.profilePic) profilePicEl.style.backgroundImage = `url(${user.profilePic})`;
}
renderProfile();

// ================= EDIT PROFILE =================
document.getElementById("editUsername").value = user.username;
document.getElementById("editBio").value = user.bio || "";

document.getElementById("editProfilePic").addEventListener("change", function(){
  const file = this.files[0];
  if(file){
    const reader = new FileReader();
    reader.onload = function(e){ user.profilePic = e.target.result; renderProfile(); }
    reader.readAsDataURL(file);
  }
});

document.getElementById("saveProfileBtn").addEventListener("click", ()=>{
  const newUsername = document.getElementById("editUsername").value.trim();
  const newBio = document.getElementById("editBio").value.trim();
  if(newUsername){
    // Update user
    let oldUsername = user.username;
    user.username = newUsername; 
    user.bio = newBio;
    localStorage.setItem("user", JSON.stringify(user));

    // Update in allUsers
    allUsers = allUsers.map(u=>u.username===oldUsername ? user : u);
    localStorage.setItem("allUsers", JSON.stringify(allUsers));

    showNotification("Profile updated!");
    renderProfile(); 
    renderPosts(); 
    renderUserSuggestions();
  } else alert("Username cannot be empty!");
});

// ================= LOGOUT =================
function logout(){
  localStorage.removeItem("sessionId");
  window.location.href="login.html";
}

// ================= CREATE POST =================
const postProfilePicEl = document.getElementById("postProfilePic");
const postAuthorNameEl = document.getElementById("postAuthorName");
postAuthorNameEl.innerText = user.username;
if(user.profilePic) postProfilePicEl.style.backgroundImage = `url(${user.profilePic})`;

const postImageInput = document.getElementById("postImage");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
let postImageData = null;

postImageInput.addEventListener("change", function(){
  const file = this.files[0];
  if(file){
    const reader = new FileReader();
    reader.onload = function(e){ 
      postImageData = e.target.result; 
      imagePreviewContainer.innerHTML = `<img src="${postImageData}" />`; 
    }
    reader.readAsDataURL(file);
  }
});

document.getElementById("postBtn").addEventListener("click", ()=>{
  const content = document.getElementById("postContent").value.trim();
  if(!content && !postImageData){ alert("Cannot post empty content"); return; }
  let posts = JSON.parse(localStorage.getItem("posts"));
  posts.unshift({
    author:user.username, 
    authorProfilePic:user.profilePic, 
    content, 
    image:postImageData, 
    timestamp:Date.now(), 
    likes:[], 
    comments:[]
  });
  localStorage.setItem("posts", JSON.stringify(posts));
  document.getElementById("postContent").value = ""; 
  postImageData=null; 
  imagePreviewContainer.innerHTML="";
  showNotification("Post created!");
  renderPosts();
});

// ================= NOTIFICATIONS =================
function showNotification(msg){
  const n = document.createElement("div"); 
  n.classList.add("notification"); 
  n.innerText=msg;
  document.getElementById("notificationContainer").appendChild(n);
  setTimeout(()=>{ n.remove(); },3000);
}

// ================= RENDER POSTS ======
function renderPosts(){
  const feed = document.getElementById("feedPosts");
  let posts = JSON.parse(localStorage.getItem("posts"));
  feed.innerHTML="";
  posts.forEach((p,i)=>{
    const div = document.createElement("div"); 
    div.classList.add("post");
    let likedByUser = p.likes.includes(user.username);

    div.innerHTML=`
      <div class="post-header">
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <div class="profile-pic-small" style="background-image:url(${p.authorProfilePic})"></div>
          <span>${p.author}</span>
        </div>
        <span>${new Date(p.timestamp).toLocaleString()}</span>
      </div>
      <div id="post-content-${i}">
        <p>${p.content}</p>
        ${p.image? `<img class="post-img" src="${p.image}"/>` : ""}
      </div>
      <div class="post-actions">
        <button onclick="toggleLike(${i})">${likedByUser? "Unlike":"Like"} (${p.likes.length})</button>
        <button onclick="commentPost(${i})">Comments (${p.comments.length})</button>
        ${p.author === user.username 
          ? `<button onclick="editPost(${i})">✏️ Edit</button>
             <button onclick="deletePost(${i})">🗑️ Delete</button>` 
          : ""}
      </div>
      <div class="comments" id="comments-${i}"></div>
    `;

    // Render comments
    const commentDiv = div.querySelector(`#comments-${i}`);
    p.comments.forEach(c=>{
      const cp = document.createElement("p"); 
      cp.innerHTML=`<strong>${c.user}:</strong> ${c.text}`;
      commentDiv.appendChild(cp);
    });

    feed.appendChild(div);
  });
}
renderPosts();
function editPost(index){
  let posts = JSON.parse(localStorage.getItem("posts"));
  let post = posts[index];

  const postContentDiv = document.getElementById(`post-content-${index}`);
  postContentDiv.innerHTML = `
    <textarea id="edit-text-${index}" class="edit-text">${post.content}</textarea>
    <div style="margin-top:6px;">
      <button class="save-edit" onclick="saveEdit(${index})">💾 Save</button>
      <button class="cancel-edit" onclick="renderPosts()">❌ Cancel</button>
    </div>
  `;
}

function saveEdit(index){
  let posts = JSON.parse(localStorage.getItem("posts"));
  const newText = document.getElementById(`edit-text-${index}`).value.trim();
  if(!newText){ alert("Post cannot be empty!"); return; }

  posts[index].content = newText;
  localStorage.setItem("posts", JSON.stringify(posts));

  showNotification("Post updated!");
  renderPosts();
}

function deletePost(index){
  if(!confirm("Are you sure you want to delete this post?")) return;

  let posts = JSON.parse(localStorage.getItem("posts"));
  posts.splice(index,1);
  localStorage.setItem("posts", JSON.stringify(posts));

  showNotification("Post deleted!");
  renderPosts();
}

// ================= LIKE / COMMENT =================
function toggleLike(index){
  let posts = JSON.parse(localStorage.getItem("posts"));
  let p = posts[index];
  if(p.likes.includes(user.username)) p.likes = p.likes.filter(u=>u!==user.username);
  else p.likes.push(user.username);
  localStorage.setItem("posts", JSON.stringify(posts));
  renderPosts();
}

function commentPost(index){
  let text = prompt("Enter comment:");
  if(!text) return;
  let posts = JSON.parse(localStorage.getItem("posts"));
  posts[index].comments.push({user:user.username,text});
  localStorage.setItem("posts", JSON.stringify(posts));
  showNotification("Comment added!");
  renderPosts();
}

// ================= USER SUGGESTIONS =================
function renderUserSuggestions(){
  const container = document.getElementById("userSuggestions"); 
  container.innerHTML="";
  allUsers.filter(u=>u.username!==user.username).forEach(u=>{
    const div = document.createElement("div"); 
    div.classList.add("user-suggestion");
    let following = user.followingArray?.includes(u.username);
    div.innerHTML=`<span>${u.username}</span><button class="follow-btn ${following ? 'unfollow' : 'follow'}"onclick="toggleFollow('${u.username}')">${following?"Unfollow":"Follow"}</button>`;
    container.appendChild(div);
  });
}
renderUserSuggestions();

function toggleFollow(username){
  if(!user.followingArray) user.followingArray=[];
  if(user.followingArray.includes(username)) user.followingArray = user.followingArray.filter(u=>u!==username);
  else user.followingArray.push(username);
  localStorage.setItem("user", JSON.stringify(user));
  renderUserSuggestions(); renderProfile();
}

// ================= SEARCH USERS =================
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
searchInput.addEventListener("input", ()=>{
  const query = searchInput.value.toLowerCase();
  searchResults.innerHTML="";
  allUsers.filter(u=>u.username.toLowerCase().includes(query) && u.username!==user.username).forEach(u=>{
    const div = document.createElement("div"); 
    div.classList.add("user-suggestion");
    div.innerHTML=`<span>${u.username}</span><button onclick="toggleFollow('${u.username}')">Follow</button>`;
   
  searchResults.appendChild(div); }); })