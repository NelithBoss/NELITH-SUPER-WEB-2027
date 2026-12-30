// Use the Supabase project's project URL and publishable/anon key here.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";

const isConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const client = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const $ = (id) => document.getElementById(id);
const authForm = $("auth-form");
const authCard = $("auth-card");
const userPanel = $("user-panel");
const adminPanel = $("admin-panel");
const usernameField = $("username-field");
const confirmField = $("confirm-field");
const forgotButton = $("forgot-button");
const authMessage = $("auth-message");
let mode = "login";

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function setMode(nextMode) {
  mode = nextMode;
  const registering = mode === "register";
  $("login-tab").classList.toggle("active", !registering);
  $("register-tab").classList.toggle("active", registering);
  $("login-tab").setAttribute("aria-selected", String(!registering));
  $("register-tab").setAttribute("aria-selected", String(registering));
  usernameField.classList.toggle("hidden", !registering);
  confirmField.classList.toggle("hidden", !registering);
  forgotButton.classList.toggle("hidden", registering);
  $("username").required = registering;
  $("confirm-password").required = registering;
  $("password").autocomplete = registering ? "new-password" : "current-password";
  $("submit-button").textContent = registering ? "Create account" : "Login";
  showMessage(authMessage, "");
}

async function loadAdminUsers() {
  if (!client) return;
  const list = $("users-list");
  list.replaceChildren();
  showMessage($("admin-message"), "Loading members…");
  const { data, error } = await client
    .from("profiles")
    .select("username, email, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    showMessage($("admin-message"), `Could not load members: ${error.message}`, true);
    return;
  }
  for (const profile of data) {
    const row = document.createElement("tr");
    const username = document.createElement("td");
    const email = document.createElement("td");
    const joined = document.createElement("td");
    username.textContent = profile.username || "—";
    email.textContent = profile.email || "—";
    joined.textContent = new Date(profile.created_at).toLocaleDateString();
    row.append(username, email, joined);
    list.append(row);
  }
  showMessage($("admin-message"), data.length ? `${data.length} member(s)` : "No members yet.");
}

async function updateSession(session) {
  const signedIn = Boolean(session?.user);
  authCard.classList.toggle("hidden", signedIn);
  userPanel.classList.toggle("hidden", !signedIn);
  $("logout-button").classList.toggle("hidden", !signedIn);
  adminPanel.classList.add("hidden");
  if (!signedIn || !client) return;

  const user = session.user;
  $("user-email").textContent = user.email || "";
  $("welcome-name").textContent =
    user.user_metadata?.username || user.email?.split("@")[0] || "Member";

  const { data: role, error } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    showMessage(authMessage, `Could not verify account permissions: ${error.message}`, true);
    return;
  }

  const isAdmin = role?.role === "admin";
  $("role-badge").textContent = isAdmin ? "Admin" : "Member";
  adminPanel.classList.toggle("hidden", !isAdmin);
  if (isAdmin) await loadAdminUsers();
}

$("login-tab").addEventListener("click", () => setMode("login"));
$("register-tab").addEventListener("click", () => setMode("register"));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(authMessage, "");
  if (!client) {
    showMessage(authMessage, "මුලින් app.js තුළ ඔබේ Supabase URL සහ publishable key සකසන්න.", true);
    return;
  }

  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("submit-button");
  button.disabled = true;
  button.textContent = "Please wait…";

  try {
    if (mode === "register") {
      if (password !== $("confirm-password").value) {
        showMessage(authMessage, "Passwords දෙක ගැළපෙන්නේ නැහැ.", true);
        return;
      }
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { username: $("username").value.trim() } },
      });
      if (error) throw error;
      showMessage(
        authMessage,
        data.session
          ? "Account එක සාර්ථකව සෑදුවා."
          : "Account එක සෑදුවා. Email එකට ලැබුණු confirmation link එක විවෘත කරන්න.",
      );
    } else {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showMessage(authMessage, "Login සාර්ථකයි.");
    }
  } catch (error) {
    showMessage(authMessage, error.message || "Request එක සාර්ථක වූයේ නැහැ.", true);
  } finally {
    button.disabled = false;
    button.textContent = mode === "register" ? "Create account" : "Login";
  }
});

forgotButton.addEventListener("click", async () => {
  showMessage(authMessage, "");
  if (!client) {
    showMessage(authMessage, "මුලින් app.js තුළ ඔබේ Supabase URL සහ publishable key සකසන්න.", true);
    return;
  }
  const email = $("email").value.trim();
  if (!email) {
    showMessage(authMessage, "Password reset link එක යැවීමට මුලින් email එක ඇතුළත් කරන්න.", true);
    $("email").focus();
    return;
  }
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.href.split("#")[0],
  });
  showMessage(
    authMessage,
    error ? error.message : "Email එකක් තිබේ නම් password reset instructions ලැබේ.",
    Boolean(error),
  );
});

$("logout-button").addEventListener("click", async () => {
  if (!client) return;
  const { error } = await client.auth.signOut();
  if (error) showMessage(authMessage, error.message, true);
  else showMessage(authMessage, "Logout සාර්ථකයි.");
});

$("refresh-users").addEventListener("click", loadAdminUsers);

if (!client) {
  showMessage(authMessage, "භාවිතයට පෙර app.js තුළ Supabase project URL සහ publishable key යොදන්න.", true);
} else {
  client.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => void updateSession(session), 0);
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) showMessage(authMessage, error.message, true);
    else void updateSession(data.session);
  });
}
