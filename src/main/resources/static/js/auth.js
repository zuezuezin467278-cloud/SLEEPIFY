
document.addEventListener("DOMContentLoaded", () => {

    const loginSection =
        document.getElementById("login-section");

    const registerSection =
        document.getElementById("register-section");

    const loginForm =
        document.getElementById("login-form");

    const registerForm =
        document.getElementById("register-form");

    const showRegister =
        document.getElementById("show-register");

    const showLogin =
        document.getElementById("show-login");

    // すでにログインしている場合
    async function checkLogin() {
        try {
            const response = await fetch("/api/me");
            if (response.ok) {
                const data = await response.json();

                if (data.loggedIn) {
                    window.location.replace("/index.html");
                }
            }
        } catch (error) {
            console.error("ログイン状態確認エラー", error);
        }
    }

    checkLogin();

    // 新規登録画面に切り替え

    showRegister.addEventListener("click", (event) => {
        event.preventDefault();

        loginSection.hidden = true;
        registerSection.hidden = false;

        showRegister.classList.add("active");
        showLogin.classList.remove("active");
    });

    // ログイン画面に切り替え

    showLogin.addEventListener("click", (event) => {
        event.preventDefault();

        registerSection.hidden = true;
        loginSection.hidden = false;

        showLogin.classList.add("active");
        showRegister.classList.remove("active");
    });

    // ログイン処理
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email =
            document.getElementById("login-email").value.trim();

        const password =
            document.getElementById("login-password").value;

        const params = new URLSearchParams();
        params.append("email", email);
        params.append("password", password);

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                },
                body: params.toString()
            });

            const data = await response.json();

            if (response.ok && data.status === "success") {
                window.location.replace("/index.html");
            } else {
                alert(data.message || "ログインに失敗しました");
            }

        } catch (error) {
            console.error(error);
            alert("サーバーに接続できませんでした");
        }
    });

    // 新規登録処理
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username =
            document.getElementById("register-username").value.trim();

        const email =
            document.getElementById("register-email").value.trim();

        const password =
            document.getElementById("register-password").value;

        const params = new URLSearchParams();
        params.append("username", username);
        params.append("email", email);
        params.append("password", password);

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                },
                body: params.toString()
            });

            const data = await response.json();

            if (response.ok && data.status === "success") {
                alert("登録できました！ログインしてください ♡");

                registerSection.hidden = true;
                loginSection.hidden = false;

                document.getElementById("login-email").value = email;
                document.getElementById("login-password").value = "";

            } else {
                alert(data.message || "登録に失敗しました");
            }

        } catch (error) {
            console.error(error);
            alert("サーバーに接続できませんでした");
        }
    });

    // Password Show / Hide
    document.querySelectorAll(".password-toggle")
        .forEach((button) => {

            button.addEventListener("click", () => {

                const input = document.getElementById(
                    button.dataset.target
                );

                if (!input) return;

                const isHidden = input.type === "password";

                input.type = isHidden ? "text" : "password";

                button.textContent = isHidden ? "🙈" : "👁";

                button.setAttribute(
                    "aria-label",
                    isHidden
                        ? "パスワードを隠す"
                        : "パスワードを表示"
                );

                button.setAttribute(
                    "aria-pressed",
                    String(isHidden)
                );
            });
        });


});
