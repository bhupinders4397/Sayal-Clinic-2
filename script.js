
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcomeScreen");
const sidebar = document.getElementById("sidebar");
const historyList = document.getElementById("historyList");

let chatHistory = [];
let conversations = [];

// SIDEBAR

document.getElementById("closeSidebar").onclick = () => {
  sidebar.classList.add("collapsed");
};

document.getElementById("openSidebar").onclick = () => {
  sidebar.classList.remove("collapsed");
};

// NEW CHAT

document.getElementById("newChat").onclick = () => {
  chatHistory = [];
  messages.innerHTML = "";
  welcome.style.display = "block";
  input.value = "";
};

// AUTO RESIZE

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 180) + "px";
});

// SEND MESSAGE

async function sendMessage(text) {

  text = (text || input.value).trim();

  if (!text) return;

  input.value = "";
  input.style.height = "auto";

  welcome.style.display = "none";

  addMessage(text, "user");

  chatHistory.push({
    role: "user",
    content: text
  });

  if (!conversations.includes(text)) {
    conversations.unshift(text);
    updateHistory();
  }

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.innerHTML = `
    <i class="fa-solid fa-wand-magic-sparkles"></i>
    <div class="typing-dots">
      <span></span><span></span><span></span>
    </div>
    NOVA is thinking...
  `;

  messages.appendChild(typing);
  scrollToBottom();

  try {

    // CONNECT YOUR BACKEND HERE

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: chatHistory
      })
    });

    if (!response.ok) {
      throw new Error("API connection failed");
    }

    const data = await response.json();

    typing.remove();

    const reply = data.reply || "I couldn't generate a response.";

    chatHistory.push({
      role: "assistant",
      content: reply
    });

    addMessage(reply, "assistant");

  } catch (error) {

    typing.remove();

    addMessage(
      "Unable to connect to AI. Please configure your backend API first.",
      "assistant"
    );

    console.error(error);
  }
}

// ADD MESSAGE

function addMessage(text, role) {

  const message = document.createElement("div");
  message.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";

  avatar.innerHTML = role === "user"
    ? '<i class="fa-solid fa-user"></i>'
    : '<i class="fa-solid fa-wand-magic-sparkles"></i>';

  const info = document.createElement("div");
  info.className = "message-info";

  const author = document.createElement("h4");
  author.textContent = role === "user" ? "You" : "NOVA";

  const content = document.createElement("div");
  content.className = "message-text";
  content.textContent = text;

  info.appendChild(author);
  info.appendChild(content);

  if (role === "assistant") {

    const copy = document.createElement("button");
    copy.className = "copy-message";
    copy.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';

    copy.onclick = async () => {
      await navigator.clipboard.writeText(text);
      copy.innerHTML = '<i class="fa-solid fa-check"></i> Copied';

      setTimeout(() => {
        copy.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
      }, 1500);
    };

    info.appendChild(copy);
  }

  message.appendChild(avatar);
  message.appendChild(info);

  messages.appendChild(message);

  scrollToBottom();
}

// SCROLL

function scrollToBottom() {
  const area = document.getElementById("chatArea");

  area.scrollTo({
    top: area.scrollHeight,
    behavior: "smooth"
  });
}

// SEND BUTTON

sendBtn.onclick = () => sendMessage();

// ENTER TO SEND

input.addEventListener("keydown", e => {

  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }

});

// SUGGESTIONS

document.querySelectorAll(".suggestion-card").forEach(card => {

  card.addEventListener("click", () => {
    sendMessage(card.dataset.prompt);
  });

});

// HISTORY

function updateHistory() {

  historyList.innerHTML = "";

  conversations.forEach(item => {

    const button = document.createElement("button");
    button.className = "history-item";

    const icon = document.createElement("i");
    icon.className = "fa-regular fa-message";

    const label = document.createElement("span");
    label.textContent = item;

    button.appendChild(icon);
    button.appendChild(label);

    historyList.appendChild(button);

  });

}

// VOICE INPUT

const voiceBtn = document.getElementById("voiceBtn");

voiceBtn.onclick = () => {

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice input is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.interimResults = false;

  recognition.onresult = event => {
    input.value = event.results[0][0].transcript;
    input.dispatchEvent(new Event("input"));
    input.focus();
  };

  recognition.onerror = () => {
    alert("Voice recognition failed. Please try again.");
  };

  recognition.start();
};
