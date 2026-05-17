const socket = io("http://localhost:3000");

const loginScreen = document.getElementById("loginScreen");
const chatContainer = document.getElementById("chatContainer");

const usernameInput = document.getElementById("username");
const joinBtn = document.getElementById("joinBtn");

const usersList = document.getElementById("usersList");
const onlineCount = document.getElementById("onlineCount");

const messages = document.getElementById("messages");

const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

const typingIndicator = document.getElementById("typingIndicator");

let typingTimeout;

joinBtn.onclick = () => {

    const username = usernameInput.value.trim();

    if (!username) {
        alert("Ingresa un usuario");
        return;
    }

    socket.emit("join-chat", username);

    loginScreen.style.display = "none";
    chatContainer.classList.remove("hidden");

    console.log("Entró al chat");
};

sendBtn.onclick = sendMessage;

messageInput.addEventListener("input", () => {

    socket.emit("typing");

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {

        socket.emit("stop-typing");

    }, 1000);
});

messageInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        sendMessage();

        socket.emit("stop-typing");
    }
});

function sendMessage() {

    const text = messageInput.value.trim();

    if (!text) return;

    socket.emit("send-message", text);

    messageInput.value = "";
}

socket.on("receive-message", (data) => {

    const div = document.createElement("div");

    div.className = "message";

    div.innerHTML = `
        <div class="user">
            ${data.username} • ${data.time}
        </div>

        <div class="text">
            ${data.message}
        </div>
    `;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
});

socket.on("notification", (data) => {

    const div = document.createElement("div");

    div.className = "notification";

    div.innerText = data.message;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
});

socket.on("users-list", (users) => {

    usersList.innerHTML = "";

    onlineCount.innerText = users.length;

    users.forEach(user => {

        const li = document.createElement("li");

        li.innerText = user.username;

        usersList.appendChild(li);
    });
});

socket.on("chat-history", (history) => {

    messages.innerHTML = "";

    history.forEach(data => {

        const div = document.createElement("div");

        div.className = "message";

        div.innerHTML = `
            <div class="user">
                ${data.username} • ${data.time}
            </div>

            <div class="text">
                ${data.message}
            </div>
        `;

        messages.appendChild(div);
    });

    messages.scrollTop = messages.scrollHeight;
});

socket.on("show-typing", (data) => {

    typingIndicator.innerText =
        `${data.username} está escribiendo...`;
});

socket.on("hide-typing", () => {

    typingIndicator.innerText = "";
});