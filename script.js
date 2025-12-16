const form = document.getElementById("commentForm");
const input = document.getElementById("commentInput");
const commentsDiv = document.getElementById("comments");
const warningDiv = document.getElementById("warning");

let comments = [];
let xssAttempts = 0;
const MAX_ATTEMPTS = 5;
let blocked = false;

function sanitize(input) {
    return input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function postComment(comment) {
    return new Promise((resolve) => {
        setTimeout(() => {
            comments.push(comment);
            resolve();
        }, 300);
    });
}

function displayComments() {
    commentsDiv.innerHTML = "";
    comments.forEach(comment => {
        const div = document.createElement("div");
        div.className = "comment";
        div.textContent = comment;
        commentsDiv.appendChild(div);
    });
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (blocked) {
        warningDiv.textContent = "You are blocked due to multiple malicious attempts.";
        return;
    }

    const rawInput = input.value;
    const lowerInput = rawInput.toLowerCase();

    if (lowerInput.includes("<script")) {
        xssAttempts++;

        if (xssAttempts >= MAX_ATTEMPTS) {
            blocked = true;
            warningDiv.textContent = "Too many malicious attempts. You are permanently blocked.";
            input.value = "";
            return;
        }

        warningDiv.textContent =
            "Warning: Script tags are not allowed! Attempts: " +
            xssAttempts + " / " + MAX_ATTEMPTS;
        input.value = "";
        return;
    }

    warningDiv.textContent = "";
    const safeComment = sanitize(rawInput);
    await postComment(safeComment);
    displayComments();
    input.value = "";
});
