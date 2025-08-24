const socket = new WebSocket("ws://localhost:8000/ws/comments/");

const commentsContainer = document.getElementById("comments");
const form = document.getElementById("commentForm");
const textInput = document.getElementById("textInput");
const parentSelect = document.getElementById("parentSelect");

let commentsData = [];
let myComments = new Set();

socket.onopen = () => console.log("Connected ✅");

function buildTree(comments) {
  const map = {};
  const roots = [];
  comments.forEach(c => map[c.id] = { ...c, children: [] });
  comments.forEach(c => {
    if (c.parent) map[c.parent]?.children.push(map[c.id]);
    else roots.push(map[c.id]);
  });
  return roots;
}

function renderCommentTree(commentTree, container) {
  commentTree.forEach(c => {
    const div = document.createElement("div");
    div.classList.add("comment");
    div.style.marginLeft = c.parent ? "20px" : "0px";

    div.innerHTML = `
      <strong>ID:</strong> ${c.id}<br/>
      <strong>Текст:</strong> ${c.text}<br/>
      <strong>Родитель:</strong> ${c.parent || "Нет"}<br/>
      <strong>Создано:</strong> ${c.created_at}<br/>
      <strong>Обновлено:</strong> ${c.updated_at}
    `;

    container.appendChild(div);
    if (c.children.length > 0) renderCommentTree(c.children, container);
  });
}

function renderComments(comments) {
  commentsData = comments;
  commentsContainer.innerHTML = "";
  renderCommentTree(buildTree(comments), commentsContainer);


  parentSelect.innerHTML = '<option value="">Нет родителя</option>';
  comments.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.text = `ID ${c.id}: ${c.text.slice(0, 20)}...`;
    parentSelect.appendChild(opt);
  });
}

function showNewCommentAlert(comment) {
  const message = `New comment!\n\nТекст: ${comment.text}\nID: ${comment.id}\nВремя: ${comment.created_at}`;
  alert(message);
}

function showMyCommentAlert(comment) {
  alert(`Comment added successfully!\n\n"${comment.text}"`);
}

socket.onmessage = (e) => {
  const data = JSON.parse(e.data);
  console.log("Received data:", data);
  
  if (data.type === "update" && data.comments) {
    renderComments(data.comments);
  }
  else if (data.type === "send_update_comments" && data.comment) {
    showNewCommentAlert(data.comment);
    renderComments(data.comments || commentsData);
  }
  else if (data.type === "comment_created" && data.comment) {

    showMyCommentAlert(data.comment);
    myComments.add(data.comment.id);
  }
  else if (data.type === "new_comment_notification" && data.message) {
    console.log("Notification received:", data.notification);

    alert(`📢 ${data.message}\n\n${data.comment.text}`);
  }
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = textInput.value.trim();
  const parent = parentSelect.value || null;
  
  if (!text) {
    alert("Input text of the comment");
    return;
  }

  console.log("Submitting comment:", { text, parent });
  
  socket.send(JSON.stringify({
    action: "create_comment",
    text,
    parent
  }));

  textInput.value = "";
  parentSelect.value = "";
});

socket.onclose = () => {
  alert("Server is disconnected. Reload your page.");
};