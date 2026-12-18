"use strict";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const submitButton = document.getElementById("submitButton");

if (loginForm && loginMessage && submitButton) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");

    if (!username || !password) {
      showMessage("Enter your username and password.", "error");
      return;
    }

    setBusy(true);
    showMessage("Checking your sign-in…", "");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        // A missing or invalid JSON response is treated as a failed sign-in.
      }

      if (!response.ok || result.authenticated !== true) {
        showMessage(
          result.message || "Sign-in failed. Check your credentials or contact the site administrator.",
          "error"
        );
        setBusy(false);
        return;
      }

      // The server must set a secure, HttpOnly session cookie before returning authenticated: true.
      showMessage("Signed in. Opening the admin area…", "success");
      window.location.assign("./admin.html");
    } catch {
      showMessage(
        "Could not reach the secure sign-in service. The /api/admin/login server endpoint must be configured.",
        "error"
      );
      setBusy(false);
    }
  });
}

function showMessage(message, state) {
  if (!loginMessage) return;
  loginMessage.textContent = message;
  if (state) {
    loginMessage.dataset.state = state;
  } else {
    delete loginMessage.dataset.state;
  }
}

function setBusy(isBusy) {
  if (!submitButton) return;
  submitButton.disabled = isBusy;
  submitButton.querySelector(".button-label").textContent = isBusy ? "Signing in…" : "Sign in";
}
