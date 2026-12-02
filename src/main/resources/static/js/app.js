let calendarSleepRecords = [];

/* ===== Sleepify Server Connection ===== */

document.addEventListener("DOMContentLoaded", () => {
    const serverStatus = document.getElementById("server-status");

//     async function checkServer() {
//         if (!serverStatus) return;
//
//         try {
//             const response = await fetch("/api/sleep", {
//                 credentials: "same-origin"
//             });
//
//             if (!response.ok) {
//                 throw new Error("Server error");
//             }
//
//             const data = await response.json();
//
//             serverStatus.textContent =
//                 data.status === "success"
//                     ? "● サーバー接続済み"
//                     : "● サーバー応答を確認してください";
//
//         } catch (error) {
//             console.error("Server connection error:", error);
//             serverStatus.textContent =
//                 "● サーバーに接続できません";
//         }
//     }
//
//     checkServer();
});
/* MySQLから睡眠履歴を取得して表示する */
async function loadSleepHistory() {
    const historyList = document.getElementById("history-list");

    if (!historyList) return;

    try {

        const response = await fetch("/api/history", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });
        if (!response.ok) {
            console.error("History API Status:", response.status);

            if (response.status === 401) {
                historyList.textContent =
                    "睡眠履歴を見るにはログインしてください ♡";
                return;
            }

            throw new Error("履歴の取得に失敗しました");
        }

        const records = await response.json();

        historyList.innerHTML = "";

        if (!Array.isArray(records) || records.length === 0) {
            historyList.textContent = "まだ睡眠記録がないよ 🌙";
            return;
        }

        records.forEach(record => {
            const card = document.createElement("div");
            card.className = "history-card";

            const date = document.createElement("h3");
            date.textContent = "🌸 " + record.sleepDate;

            const duration = document.createElement("p");
            const totalMinutes = Math.round(
                Number(record.actualHours) * 60
            );

            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;

            duration.textContent =
                "💤 睡眠時間：" + hours + "時間" + minutes + "分";

            const debt = document.createElement("p");
            debt.textContent =
                "☁️ 目標との差：" +
                Number(record.dailyDebt).toFixed(2) + "時間";

            card.appendChild(date);
            card.appendChild(duration);
            card.appendChild(debt);

// 削除ボタン
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "history-delete-btn";
            deleteButton.textContent = "🗑️ 削除";

// 削除ボタンを押したとき
            deleteButton.addEventListener("click", async () => {

                const confirmed = window.confirm(
                    "この睡眠記録を削除しますか？"
                );

                if (!confirmed) return;

                deleteButton.disabled = true;

                try {
                    const response = await fetch("/api/sleep/delete", {
                        method: "POST",
                        credentials: "same-origin",
                        headers: {
                            "Content-Type": "application/x-www-form-urlencoded"
                        },
                        body: new URLSearchParams({
                            logId: String(record.logId)
                        })
                    });

                    if (!response.ok) {
                        throw new Error("削除に失敗しました");
                    }

                    await loadSleepHistory();
                    await loadSleepDashboard();
                    await loadCalendarSleepRecords();
                    await loadHomeWeeklyTracker();
                    await loadHomeMonthlyChart();
                    await loadHomeSleepScore();

                    if (selectedSleepDate){
                        const[year,month,day] =
                            selectedSleepDate.split("-").map(Number);

                        showCalendarDayDetails(year,month -1,day);
                    }

                } catch (error) {
                    console.error(error);
                    alert("削除できませんでした ☁️");
                    deleteButton.disabled = false;
                }
            });

            card.appendChild(deleteButton);
            historyList.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        historyList.textContent =
            "睡眠履歴を読み込めなかったよ ☁️";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    console.log("Sleepify History Test 🌙");
    loadSleepHistory();

});


// document.addEventListener("DOMContentLoaded", () => {
//     const registerForm = document.getElementById("registerForm");
//     const registerMessage = document.getElementById("registerMessage");
//
//     if (!registerForm || !registerMessage) return;
//
//     registerForm.addEventListener("submit", async (event) => {
//         event.preventDefault();
//
//         const username = document.getElementById("regUsername").value.trim();
//         const email = document.getElementById("regEmail").value.trim();
//         const password = document.getElementById("regPassword").value;
//
//         const button = registerForm.querySelector('button[type="submit"]');
//
//         button.disabled = true;
//         registerMessage.textContent = "登録中です... ♡";
//
//         try {
//             const params = new URLSearchParams();
//             params.append("username", username);
//             params.append("email", email);
//             params.append("password", password);
//
//             const response = await fetch("/api/register", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/x-www-form-urlencoded"
//                 },
//                 body: params.toString()
//             });

//             const result = await response.json();
//
//             registerMessage.textContent = result.message;
//
//             if (response.ok && result.status === "success") {
//                 registerMessage.style.color = "#8A70B0";
//                 registerForm.reset();
//             } else {
//                 registerMessage.style.color = "#D46A88";
//             }
//
//         } catch (error) {
//             console.error("Register error:", error);
//             registerMessage.textContent = "通信エラーが発生しました";
//             registerMessage.style.color = "#D46A88";
//
//         } finally {
//             button.disabled = false;
//         }
//     });
// });
//
// document.addEventListener("DOMContentLoaded", () => {
//
//     const loginForm = document.getElementById("loginForm");
//     const loginMessage = document.getElementById("loginMessage");
//
//     if (!loginForm || !loginMessage) return;
//
//     loginForm.addEventListener("submit", async (event) => {
//         event.preventDefault();
//
//         const email = document.getElementById("loginEmail").value.trim();
//         const password = document.getElementById("loginPassword").value;
//
//         const button = loginForm.querySelector('button[type="submit"]');
//
//         button.disabled = true;
//         loginMessage.textContent = "ログイン中です... ♡";
//
//         try {
//             const params = new URLSearchParams();
//             params.append("email", email);
//             params.append("password", password);
//
//             const response = await fetch("/api/login", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/x-www-form-urlencoded"
//                 },
//                 credentials: "same-origin",
//                 body: params.toString()
//             });
//
//             const result = await response.json();
//
//             loginMessage.textContent = result.message;
//
//             if (response.ok && result.status === "success") {
//                 loginMessage.style.color = "#8A70B0";
//                 loginForm.reset();
//                 await updateLoginStatus();
//                 await loadSleepHistory();
//
//             } else {
//                 loginMessage.style.color = "#D46A88";
//             }
//
//         } catch (error) {
//             console.error("Login error:", error);
//             loginMessage.textContent = "通信エラーが発生しました";
//             loginMessage.style.color = "#D46A88";
//
//         } finally {
//             button.disabled = false;
//         }
//     });

    // document.addEventListener("DOMContentLoaded", () => {


//     // });
//
//     async function updateLoginStatus() {
//         const status = document.getElementById("loginStatus");
//         const logoutBtn = document.getElementById("logoutBtn");
//
//         if (!status) return;
//
//         try {
//             const response = await fetch("/api/me", {
//                 credentials: "same-origin",
//                 cache: "no-store"
//             });
//
//             if (response.status === 401) {
//                 status.textContent = "ログインしてください 🌙";
//                 if (logoutBtn) logoutBtn.hidden = true;
//                 return;
//             }
//
//             if (!response.ok) {
//                 throw new Error("ログイン状態の取得に失敗しました");
//             }
//
//             const data = await response.json();
//
//             if (data.loggedIn === true) {
//                 const username = data.username || data.userName;
//
//                 status.textContent = username
//                     ? `🌸 ${username} さん`
//                     : "ログイン中 ♡";
//
//                 if (logoutBtn) logoutBtn.hidden = false;
//             }
//
//
//         } catch (error) {
//             console.error("Login status error:", error);
//             status.textContent = "接続を確認してください";
//             if (logoutBtn) logoutBtn.hidden = true;
//         }
//     }
//
//     updateLoginStatus();
//
// });

/* ===== Dashboard Authentication ===== */

document.addEventListener("DOMContentLoaded", () => {

    const logoutBtn = document.getElementById("logoutBtn");
    const loginStatus = document.getElementById("loginStatus");

    // ログイン状態を表示
    async function updateLoginStatus() {
        if (!loginStatus) return;

        try {
            const response = await fetch("/api/me", {
                credentials: "same-origin",
                cache: "no-store"
            });

            if (response.status === 401) {
                window.location.replace("/login.html");
                return;
            }

            if (!response.ok) {
                throw new Error("ログイン状態の取得に失敗");
            }

            const data = await response.json();

            if (data.loggedIn !== true) {
                window.location.replace("/login.html");
                return;
            }

            const username = data.username || data.userName;

            loginStatus.textContent = username
                ? `🌸 ${username} さん`
                : "ログイン中 ♡";

            if (logoutBtn) logoutBtn.hidden = false;

        } catch (error) {
            console.error("Login status error:", error);
            loginStatus.textContent = "接続を確認してください";
            if (logoutBtn) logoutBtn.hidden = true;
        }
    }

    // ログアウト
    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {

            logoutBtn.disabled = true;

            try {
                const response = await fetch("/api/logout", {
                    method: "POST",
                    credentials: "same-origin"
                });

                if (!response.ok) {
                    throw new Error("ログアウトに失敗しました");
                }

                window.location.replace("/login.html");

            } catch (error) {
                console.error("Logout error:", error);
                alert("ログアウトに失敗しました ☁️");
                logoutBtn.disabled = false;
            }
        });
    }

    updateLoginStatus();
});


/* ===== Sleep Calendar ===== */

let sleepSchedules = [];
let calendarDate = new Date();


function renderCalendar() {
    const monthTitle = document.getElementById("calendar-month");
    const daysContainer = document.getElementById("calendar-days");

    if (!monthTitle || !daysContainer) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthTitle.textContent = `${year}年${month + 1}月`;
    daysContainer.innerHTML = "";

    // လရဲ့ ပထမနေ့က ဘာနေ့လဲ
    const firstDay = new Date(year, month, 1).getDay();

    // ဒီလမှာ ရက်ဘယ်နှရက်ရှိလဲ
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // ပထမနေ့မတိုင်ခင် နေရာလွတ်
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        daysContainer.appendChild(empty);
    }

    // ရက်စွဲ Button တွေ
    for (let day = 1; day <= daysInMonth; day++) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;


        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const hasSchedule = hasSleepSchedule(year, month, day);
        const hasRecord = getCalendarSleepRecords(dateString).length > 0;

        button.textContent =
            `${day}${hasSchedule ? " 🌙" : ""}${hasRecord ? " 🌸" : ""}`;

        button.title = [
            hasSchedule ? "睡眠予定あり" : "",
            hasRecord ? "睡眠記録あり" : ""
        ].filter(Boolean).join("・");



        button.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day")
                .forEach(btn => btn.classList.remove("selected"));

            button.classList.add("selected");
            showCalendarDayDetails(year, month, day);

            const selectedDate = document.getElementById(
                "selected-calendar-date"
            );

            if (selectedDate) {
                selectedDate.textContent =
                    `${year}年${month + 1}月${day}日 🌙`;
            }
        });

        daysContainer.appendChild(button);
    }
}

// လပြောင်းမယ်
document.getElementById("calendar-prev")?.addEventListener("click", () => {
    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("calendar-next")?.addEventListener("click", () => {
    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});


/* ===== Sleep Calendar ===== */

renderCalendar();


async function loadSleepSchedules() {
    try {
        const response = await fetch("/api/schedule");

        if (!response.ok) {
            throw new Error("Schedule loading failed");
        }

        sleepSchedules = await response.json();
        renderCalendar();

    } catch (error) {
        console.error("睡眠予定の取得に失敗:", error);
    }
}

// ဒီရက်မှာ Schedule ရှိလား စစ်မယ်
function hasSleepSchedule(year, month, day) {
    const date = new Date(year, month, day);
    const dateString =
        `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const weekdays = [
        "SUN", "MON", "TUE", "WED",
        "THU", "FRI", "SAT"
    ];

    return (Array.isArray(sleepSchedules) ? sleepSchedules : []).some(schedule => {
        if (dateString < schedule.startDate) return false;

        if (schedule.endDate && dateString > schedule.endDate) {
            return false;
        }

        if (schedule.repeatType === "daily") return true;

        if (schedule.repeatType === "weekly") {
            return (schedule.repeatDays || "")
                .split(",")
                .map(value => value.trim())
                .includes(weekdays[date.getDay()]);
        }

        if (schedule.repeatType === "monthly") {
            const startDay = Number(schedule.startDate.slice(8, 10));
            return day === startDay;
        }

        return dateString === schedule.startDate;
    });
}

function showCalendarDayDetails(year, month, day) {
    const details = document.getElementById("calendar-day-details");
    if (!details) return;

    const dateString =
        `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    // Calendar မှာ ရွေးထားတဲ့နေ့ကို Form ထဲထည့်မယ်
    selectedSleepDate = dateString;

    if (calendarRecordDate) {
        calendarRecordDate.value = dateString;
    }
    const schedules = sleepSchedules.filter(schedule => {
        if (dateString < schedule.startDate) return false;
        if (schedule.endDate && dateString > schedule.endDate) return false;

        if (schedule.repeatType === "daily") return true;

        if (schedule.repeatType === "weekly") {
            const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
            return (schedule.repeatDays || "")
                .split(",")
                .map(value => value.trim())
                .includes(weekdays[new Date(year, month, day).getDay()]);
        }

        if (schedule.repeatType === "monthly") {
            return day === Number(schedule.startDate.slice(8, 10));
        }

        return dateString === schedule.startDate;
    });

    details.replaceChildren();


    if (
        schedules.length === 0 &&
        getCalendarSleepRecords(dateString).length === 0
    ) {
        details.textContent = "この日の睡眠記録はありません 🌷";
        return;
    }

    schedules.forEach(schedule => {
        const card = document.createElement("div");
        card.className = "history-card calendar-schedule-card";

        const title = document.createElement("h3");
        title.textContent = "🌙 " + schedule.title;

        const time = document.createElement("p");
        time.textContent =
            `💤 就寝：${schedule.bedtime} ／ ☀️ 起床：${schedule.wakeTime}`;

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "schedule-delete-btn";
        deleteBtn.textContent = "🗑️ 削除";

        deleteBtn.addEventListener("click", async () => {

            const confirmed = window.confirm(
                `「${schedule.title}」を削除しますか？\nこの予定の繰り返し設定も削除されます。`
            );

            if (!confirmed) return;

            deleteBtn.disabled = true;

            try {
                const response = await fetch("/api/schedule/delete", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        scheduleId: String(schedule.scheduleId)
                    }).toString()
                });

                const result = await response.json();

                if (!response.ok || result.status !== "success") {
                    throw new Error(result.message || "削除に失敗しました");
                }

                // Reload schedules and calendar
                await loadSleepSchedules();

                // Refresh selected date details
                showCalendarDayDetails(year, month, day);

                alert("睡眠予定を削除しました ♡");

            } catch (error) {
                console.error("Schedule delete error:", error);
                alert("削除できませんでした ☁️");
                deleteBtn.disabled = false;
            }
        });

        card.append(title, time, deleteBtn);
        details.appendChild(card);
    });


    /* ===== Actual Sleep Details ===== */

    const actualRecords = getCalendarSleepRecords(dateString);

    actualRecords.forEach(record => {
        const card = document.createElement("div");
        card.className = "history-card calendar-actual-card";
        const title = document.createElement("h3");
        title.className = "calendar-record-title";
        title.textContent = "睡眠記録";

// 睡眠時間
        const duration = document.createElement("p");
        duration.className = "calendar-record-duration";

        const minutes = Math.round(Number(record.actualHours) * 60);

        duration.textContent =
            `${Math.floor(minutes / 60)}時間${minutes % 60}分`;

// 時刻の表示形式
        function formatTime(value) {
            const match = String(value ?? "").match(/\d{2}:\d{2}/);
            return match ? match[0] : "--:--";
        }

        const bedtimeValue = record.bedtime ?? record.bedTime;
        const wakeTimeValue = record.wakeTime ?? record.waketime;

// 就寝・起床時刻
        const sleepTime = document.createElement("div");
        sleepTime.className = "calendar-record-times";

        const bedtimeRow = document.createElement("div");
        bedtimeRow.className = "calendar-time-row";

        const bedtimeLabel = document.createElement("span");
        bedtimeLabel.textContent = "☾ 就寝時刻";

        const bedtimeText = document.createElement("strong");
        bedtimeText.textContent = formatTime(bedtimeValue);

        bedtimeRow.append(bedtimeLabel, bedtimeText);

        const wakeTimeRow = document.createElement("div");
        wakeTimeRow.className = "calendar-time-row";

        const wakeTimeLabel = document.createElement("span");
        wakeTimeLabel.textContent = "☀ 起床時刻";

        const wakeTimeText = document.createElement("strong");
        wakeTimeText.textContent = formatTime(wakeTimeValue);

        wakeTimeRow.append(wakeTimeLabel, wakeTimeText);

        sleepTime.append(bedtimeRow, wakeTimeRow);

// 目標との差
        const debt = document.createElement("div");
        debt.className = "calendar-record-debt";

        const debtLabel = document.createElement("span");
        debtLabel.textContent = "目標との差";

        const debtValue = document.createElement("strong");
        debtValue.textContent =
            `${Number(record.dailyDebt).toFixed(1)}時間`;

        debt.append(debtLabel, debtValue);
//         const title = document.createElement("h3");
//         title.textContent = "🌸 実際の睡眠記録";
//
//         const sleepTime = document.createElement("p");
//
//         const bedtimeValue = record.bedtime ?? record.bedTime;
//         const wakeTimeValue = record.wakeTime ?? record.waketime;
//
//         if (bedtimeValue && wakeTimeValue) {
//             sleepTime.textContent =
//                 `🌙 就寝：${String(bedtimeValue).replace("T", " ")} ／ ` +
//                 `☀️ 起床：${String(wakeTimeValue).replace("T", " ")}`;
//         } else{
//             sleepTime.textContent= "🕒 就寝・起床時刻の情報はありません";
// }
//
//
//         const duration = document.createElement("p");
//         const minutes = Math.round(Number(record.actualHours) * 60);
//
//         duration.textContent =
//             `💤 睡眠時間：${Math.floor(minutes / 60)}時間${minutes % 60}分`;
//
//         const debt = document.createElement("p");
//         debt.textContent =
//             `☁️ 目標との差：${Number(record.dailyDebt).toFixed(1)}時間`;


        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "history-delete-btn";
        deleteBtn.textContent = "🗑️ 削除";

        deleteBtn.addEventListener("click", async () => {
            if (!window.confirm("この睡眠記録を削除しますか？")) {
                return;
            }

            deleteBtn.disabled = true;

            try {
                const response = await fetch("/api/sleep/delete", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        logId: String(record.logId)
                    }).toString()
                });

                if (!response.ok) {
                    throw new Error("削除に失敗しました");
                }

                await loadCalendarSleepRecords();
                await loadSleepHistory();
                await loadSleepDashboard();
                await loadHomeWeeklyTracker();
                await loadHomeMonthlyChart();

                showCalendarDayDetails(year, month, day);

            } catch (error) {
                console.error("Calendar delete error:", error);
                alert("削除できませんでした ☁️");
                deleteBtn.disabled = false;
            }
        });
        card.append(title, duration, sleepTime, debt, deleteBtn);
        details.appendChild(card);

    });

}


loadSleepSchedules();

/* ===== Calendar Sleep Record ===== */

const calendarRecordBtn =
    document.getElementById("add-calendar-record-btn");

const calendarRecordForm =
    document.getElementById("calendar-record-form");

const calendarRecordDate =
    document.getElementById("calendar-record-date");

const calendarRecordBedtime =
    document.getElementById("calendar-record-bedtime");

const calendarRecordWakeTime =
    document.getElementById("calendar-record-waketime");

const calendarRecordDuration =
    document.getElementById("calendar-record-duration");

// Calendar မှာ ရွေးထားတဲ့နေ့
let selectedSleepDate = "";


/* ===== Calendar Record Form Open / Close ===== */

calendarRecordBtn?.addEventListener("click", () => {
    if (!calendarRecordForm) return;

    calendarRecordForm.hidden = !calendarRecordForm.hidden;

    calendarRecordBtn.textContent = calendarRecordForm.hidden
        ? "🌸 睡眠を記録する"
        : "✕ 閉じる";

    if (calendarRecordForm.hidden || !selectedSleepDate) return;

    // ရွေးထားတဲ့နေ့ကို နိုးတဲ့နေ့အဖြစ် သတ်မှတ်မယ်
    calendarRecordDate.value = selectedSleepDate;

    const [year, month, day] =
        selectedSleepDate.split("-").map(Number);

    const date = new Date(year, month - 1, day);
    const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

    // ရွေးထားတဲ့နေ့နဲ့ ကိုက်ညီတဲ့ Schedule ကို ရှာမယ်
    const matchingSchedule = sleepSchedules.find(schedule => {
        if (selectedSleepDate < schedule.startDate) return false;
        if (schedule.endDate && selectedSleepDate > schedule.endDate) {
            return false;
        }

        if (schedule.repeatType === "daily") return true;

        if (schedule.repeatType === "weekly") {
            return (schedule.repeatDays || "")
                .split(",")
                .map(value => value.trim())
                .includes(weekdays[date.getDay()]);
        }

        if (schedule.repeatType === "monthly") {
            return day === Number(schedule.startDate.slice(8, 10));
        }

        return selectedSleepDate === schedule.startDate;
    });

    if (!matchingSchedule) {
        calendarRecordBedtime.value = "";
        calendarRecordWakeTime.value = "";
        calculateCalendarSleepDuration();
        return;
    }

    const bedtime = String(matchingSchedule.bedtime).slice(0, 5);
    const wakeTime = String(matchingSchedule.wakeTime).slice(0, 5);

    // အိပ်ချိန်က နိုးချိန်ထက် နောက်ကျရင်
    // မနေ့ညက အိပ်ခဲ့တယ်လို့ သတ်မှတ်မယ်
    const bedtimeDate = new Date(year, month - 1, day);

    if (bedtime >= wakeTime) {
        bedtimeDate.setDate(bedtimeDate.getDate() - 1);
    }

    const bedtimeDateString =
        bedtimeDate.getFullYear() + "-" +
        String(bedtimeDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(bedtimeDate.getDate()).padStart(2, "0");

    calendarRecordBedtime.value =
        `${bedtimeDateString}T${bedtime}`;

    calendarRecordWakeTime.value =
        `${selectedSleepDate}T${wakeTime}`;

    calculateCalendarSleepDuration();
});

// အိပ်ချိန်ကို အလိုအလျောက်တွက်ချက်
function calculateCalendarSleepDuration() {
    if (!calendarRecordBedtime?.value ||
        !calendarRecordWakeTime?.value) {
        calendarRecordDuration.textContent =
            "💤 睡眠時間：--";
        return null;
    }

    const start = new Date(calendarRecordBedtime.value);
    const end = new Date(calendarRecordWakeTime.value);

    const minutes = (end - start) / 60000;

    if (!Number.isFinite(minutes) ||
        minutes <= 0 || minutes > 1440) {
        calendarRecordDuration.textContent =
            "⚠️ 睡眠時間を確認してください";
        return null;
    }

    const hours = Math.floor(minutes / 60);
    const remaining = Math.round(minutes % 60);

    calendarRecordDuration.textContent =
        `💤 睡眠時間：${hours}時間${remaining}分`;

    return minutes;
}

calendarRecordBedtime?.addEventListener(
    "change", calculateCalendarSleepDuration
);

calendarRecordWakeTime?.addEventListener(
    "change", calculateCalendarSleepDuration
);

// MySQL ထဲ Sleep Record သိမ်းမယ်
calendarRecordForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const minutes = calculateCalendarSleepDuration();
    if (minutes === null) return;

    // နိုးတဲ့နေ့ကို Record Date အဖြစ် သတ်မှတ်မယ်
    const wakeDate = calendarRecordWakeTime.value.slice(0, 10);

    if (calendarRecordDate.value !== wakeDate) {
        alert("起きた日と起床日時を確認してください。");
        return;
    }

    const saveButton =
        calendarRecordForm.querySelector('button[type="submit"]');

    if (saveButton) saveButton.disabled = true;

    try {
        const response = await fetch("/api/sleep", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                sleepDate: wakeDate,
                bedtime: calendarRecordBedtime.value,
                wakeTime: calendarRecordWakeTime.value
            }).toString()
        });

        const result = await response.json();

        if (!response.ok || result.status !== "success") {
            throw new Error(result.message || "保存に失敗しました");
        }

        alert("睡眠記録を保存しました ♡");

        calendarRecordForm.reset();
        calendarRecordForm.hidden = true;
        calendarRecordBtn.textContent = "🌸 睡眠を記録する";

        await loadCalendarSleepRecords();
        await loadSleepHistory();
        await loadSleepDashboard();
        await loadHomeWeeklyTracker();
        await loadHomeMonthlyChart();

        if (selectedSleepDate) {
            const [year, month, day] =
                selectedSleepDate.split("-").map(Number);

            showCalendarDayDetails(year, month - 1, day);
        }

    } catch (error) {
        console.error("Calendar record save error:", error);
        alert("保存できませんでした ☁️");
    } finally {
        if (saveButton) saveButton.disabled = false;
    }
});


/* ===== Schedule Form Open / Close ===== */

const addScheduleBtn = document.getElementById("add-schedule-btn");
const scheduleForm = document.getElementById("schedule-form");

if (addScheduleBtn && scheduleForm) {
    addScheduleBtn.addEventListener("click", () => {
        scheduleForm.hidden = !scheduleForm.hidden;

        addScheduleBtn.textContent = scheduleForm.hidden
            ? "＋ 睡眠予定を追加 ♡"
            : "✕ 閉じる";
    });
}

/* ===== Save Sleep Schedule ===== */

document.getElementById("schedule-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    const data = new URLSearchParams({
        title: document.getElementById("schedule-title").value.trim(),
        startDate: document.getElementById("schedule-start").value,
        endDate: document.getElementById("schedule-end").value,
        bedtime: document.getElementById("schedule-bedtime").value,
        wakeTime: document.getElementById("schedule-waketime").value,
        repeatType: document.getElementById("schedule-repeat").value,
        repeatDays: document.getElementById("schedule-repeat").value === "weekly"
            ? Array.from(
                document.querySelectorAll("#schedule-weekdays input:checked")
            ).map(checkbox => checkbox.value).join(",")
            : ""
    });

    try {
        const response = await fetch("/api/schedule", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: data.toString()
        });

        const result = await response.json();

        if (!response.ok || result.status !== "success") {
            throw new Error(result.message || "保存に失敗しました");
        }

        alert("睡眠予定を保存しました ♡");

        form.reset();
        form.hidden = true;
        document.getElementById("add-schedule-btn").textContent =
            "＋ 睡眠予定を追加 ♡";

        await loadSleepSchedules();

    } catch (error) {
        console.error("Schedule save error:", error);
        alert("保存できませんでした ☁️");
    }
});

/* ===== Weekly Schedule Days ===== */

const scheduleRepeat = document.getElementById("schedule-repeat");
const scheduleWeekdays = document.getElementById("schedule-weekdays");

scheduleRepeat?.addEventListener("change", () => {
    scheduleWeekdays.hidden = scheduleRepeat.value !== "weekly";
});


/* ===== Sleep Dashboard Statistics ===== */

async function loadSleepDashboard() {
    const averageElement = document.getElementById("average-sleep");
    const totalElement = document.getElementById("total-records");
    const debtElement = document.getElementById("average-debt");
    const chartElement = document.getElementById("sleep-weekly-chart");

    if (!averageElement || !totalElement ||
        !debtElement || !chartElement) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("履歴の取得に失敗しました");
        }

        const records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("Invalid history data");
        }

        const validRecords = records.filter(record =>
            Number.isFinite(Number(record.actualHours)) &&
            Number(record.actualHours) >= 0 &&
            Number.isFinite(Number(record.dailyDebt))
        );

        if (validRecords.length === 0) {
            averageElement.textContent = "--";
            totalElement.textContent = "0日";
            debtElement.textContent = "--";
            chartElement.textContent = "まだ睡眠データがないよ 🌙";
            return;
        }

        const totalHours = validRecords.reduce(
            (sum, record) => sum + Number(record.actualHours), 0
        );

        const totalDebt = validRecords.reduce(
            (sum, record) => sum + Number(record.dailyDebt), 0
        );

        const averageHours = totalHours / validRecords.length;
        const averageDebt = totalDebt / validRecords.length;

        averageElement.textContent = averageHours.toFixed(1) + "時間";
        totalElement.textContent =
            new Set(validRecords.map(record => record.sleepDate)).size + "日";
        debtElement.textContent = averageDebt.toFixed(1) + "時間";

        renderWeeklySleepChart(validRecords, chartElement);

    } catch (error) {
        console.error("Dashboard error:", error);
        averageElement.textContent = "--";
        totalElement.textContent = "--";
        debtElement.textContent = "--";
        chartElement.textContent =
            "データを読み込めませんでした ☁️";
    }
}

function renderWeeklySleepChart(records, container) {
    container.replaceChildren();

    const today = new Date();
    const weekdayNames = ["日", "月", "火", "水", "木", "金", "土"];

    const dailyHours = new Map();

    records.forEach(record => {
        const date = record.sleepDate;
        const hours = Number(record.actualHours);

        if (date && Number.isFinite(hours)) {
            dailyHours.set(
                date,
                (dailyHours.get(date) || 0) + hours
            );
        }
    });

    for (let offset = 6; offset >= 0; offset--) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - offset
        );

        const dateKey =
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");

        const hours = dailyHours.get(dateKey) || 0;
        const barHeight = Math.min(hours / 12, 1) * 160;

        const column = document.createElement("div");
        column.className = "sleep-chart-column";

        const value = document.createElement("span");
        value.className = "sleep-chart-value";
        value.textContent =
            dailyHours.has(dateKey) ? hours.toFixed(1) + "h" : "—";

        const barArea = document.createElement("div");
        barArea.className = "sleep-chart-bar-area";

        const bar = document.createElement("div");
        bar.className = "sleep-chart-bar";
        bar.style.height = barHeight + "px";

        const dayLabel = document.createElement("span");
        dayLabel.className = "sleep-chart-day";
        dayLabel.textContent = weekdayNames[date.getDay()];

        barArea.appendChild(bar);
        column.append(value, barArea, dayLabel);
        container.appendChild(column);
    }
}

document.addEventListener("DOMContentLoaded", loadSleepDashboard);

/* ===== Calendar Actual Sleep Integration ===== */


async function loadCalendarSleepRecords() {
    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            calendarSleepRecords = [];
        } else {
            const records = await response.json();
            calendarSleepRecords = Array.isArray(records) ? records : [];
        }

    } catch (error) {
        console.error("Calendar history error:", error);
        calendarSleepRecords = [];
    }

    renderCalendar();
}


function getCalendarSleepRecords(dateString) {
    return calendarSleepRecords.filter(
        record => record.sleepDate === dateString
    );
}

document.addEventListener(
    "DOMContentLoaded",
    loadCalendarSleepRecords
);

/* ========================================
   SLEEPIFY - MOOD CHECK
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const moodButtons =
        document.querySelectorAll(".home-mood-btn");

    const moodMessage =
        document.getElementById("home-mood-message");

    const tipTitle =
        document.getElementById("home-tip-title");

    const tipMessage =
        document.getElementById("home-tip-message");

    const moodData = {
        great: {
            message: "最高の気分だね！素敵な一日になりますように 🌸",
            title: "いい気分を大切に ♡",
            tip: "今日の調子を保つために、寝る時間もなるべく一定にしてみよう 🌙"
        },

        good: {
            message: "いい感じだね！今日も自分のペースで ♡",
            title: "心地よい睡眠習慣 🌷",
            tip: "朝の光を浴びると、生活リズムを整える助けになるよ ☀️"
        },

        normal: {
            message: "いつも通りの日も大切だよ ☁️",
            title: "リラックスタイム 🌙",
            tip: "寝る前に静かな音楽や読書を楽しんで、ゆったり過ごしてみよう ♡"
        },

        sad: {
            message: "今日は少し疲れたかな？無理せず休もうね 🌷",
            title: "自分をいたわる時間 ♡",
            tip: "少し休憩をとって、心地よく過ごせる時間をつくってみよう ☁️"
        },

        tired: {
            message: "今日もおつかれさま。ゆっくり休んでね 🐱",
            title: "今夜はゆっくりおやすみ 🌙",
            tip: "寝る前はスマホを少しお休みして、落ち着ける環境をつくってみよう 💤"
        }
    };
    // MySQL မှာ သိမ်းထားတဲ့ ဒီနေ့ Mood ကို ပြန်ဖတ်မယ်
    async function loadTodayMood() {
        try {
            const response = await fetch("/api/mood", {
                credentials: "same-origin",
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Mood loading failed");
            }

            const result = await response.json();
            const mood = result.mood;
            const data = moodData[mood];

            if (!data) return;

            moodButtons.forEach(button => {
                const selected = button.dataset.mood === mood;
                button.classList.toggle("selected", selected);
                button.setAttribute("aria-pressed", String(selected));
            });

            if (moodMessage) moodMessage.textContent = data.message;
            if (tipTitle) tipTitle.textContent = data.title;
            if (tipMessage) tipMessage.textContent = data.tip;
            updatePersonalizedAdvice();
        } catch (error) {
            console.error("Mood load error:", error);
        }
    }

    loadTodayMood();

    moodButtons.forEach(button => {

        button.setAttribute("aria-pressed", "false");

        button.addEventListener("click", async () => {

            const selectedMood = button.dataset.mood;
            const data = moodData[selectedMood];

            if (!data) return;

// 今日の気分をMySQLに保存する
            try {
                const today = new Intl.DateTimeFormat("en-CA", {
                    timeZone: "Asia/Tokyo",
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit"
                }).format(new Date());

                const response = await fetch("/api/mood", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        moodDate: today,
                        mood: selectedMood
                    }).toString()
                });

                const result = await response.json();

                if (!response.ok || result.status !== "success") {
                    throw new Error(result.message || "保存に失敗しました");
                }

                console.log("Mood saved:", selectedMood);

            } catch (error) {
                console.error("Mood save error:", error);
                if (moodMessage) {
                    moodMessage.textContent = "気分を保存できませんでした ☁️";
                }
                return;
            }

            // Selected button color
            moodButtons.forEach(btn => {
                const selected = btn === button;

                btn.classList.toggle("selected", selected);
                btn.setAttribute(
                    "aria-pressed",
                    String(selected)
                );
            });

            // Cute message
            if (moodMessage) {
                moodMessage.textContent = data.message;
            }

            // Sleep advice
            if (tipTitle) {
                tipTitle.textContent = data.title;
            }

            if (tipMessage) {
                tipMessage.textContent = data.tip;
                updatePersonalizedAdvice();
            }
        });
    });
});

/* ========================================
   SLEEPIFY - WEEKLY SLEEP TRACKER
======================================== */

async function loadHomeWeeklyTracker() {
    const daysContainer =
        document.getElementById("home-weekly-days");

    const averageElement =
        document.getElementById("home-weekly-average");

    if (!daysContainer || !averageElement) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Sleep history could not be loaded");
        }

        const records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("Invalid sleep history");
        }

        const today = new Date();
        const monday = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        const dayOfWeek = (monday.getDay() + 6) % 7;
        monday.setDate(monday.getDate() - dayOfWeek);

        const labels = ["月", "火", "水", "木", "金", "土", "日"];
        const weeklyHours = [];

        daysContainer.innerHTML = "";

        for (let i = 0; i < 7; i++) {
            const date = new Date(monday);
            date.setDate(monday.getDate() + i);

            const dateKey =
                date.getFullYear() + "-" +
                String(date.getMonth() + 1).padStart(2, "0") + "-" +
                String(date.getDate()).padStart(2, "0");

            const dayRecords = records.filter(record => {
                const recordDate = String(
                    record.sleepDate ?? record.sleep_date ?? ""
                ).slice(0, 10);

                return recordDate === dateKey;
            });

            const hours = dayRecords.reduce((sum, record) => {
                const value = Number(
                    record.actualHours ?? record.actual_hours
                );
                return sum + (Number.isFinite(value) ? value : 0);
            }, 0);

            if (dayRecords.length > 0) {
                weeklyHours.push(hours);
            }
            const day = document.createElement("div");
            day.className = "home-weekly-day";

            const label = document.createElement("span");
            label.textContent = labels[i];

            const barArea = document.createElement("div");
            barArea.className = "home-weekly-bar-area";

            const bar = document.createElement("div");
            bar.className = "home-weekly-bar";

            const hasData = dayRecords.length > 0;

            const heightPercent = hasData
                ? Math.min((hours / 12) * 100, 100)
                : 0;

            bar.style.height = `${heightPercent}%`;

            const duration = document.createElement("small");
            duration.textContent = hasData
                ? hours.toFixed(1) + "h"
                : "--";

            barArea.appendChild(bar);
            day.append(label, barArea, duration);
            daysContainer.appendChild(day);

        //     const day = document.createElement("div");
        //     day.className = "home-weekly-day";
        //
        //     const label = document.createElement("span");
        //     label.textContent = labels[i];
        //
        //     const icon = document.createElement("strong");
        //     icon.textContent = dayRecords.length > 0 ? "🌸" : "☁️";
        //
        //     const duration = document.createElement("small");
        //     duration.textContent =
        //         dayRecords.length > 0
        //             ? hours.toFixed(1) + "h"
        //             : "--";
        //
        //     day.append(label, icon, duration);
        //     daysContainer.appendChild(day);
        }

        if (weeklyHours.length === 0) {
            averageElement.textContent = "--";
        } else {
            const total = weeklyHours.reduce((a, b) => a + b, 0);
            averageElement.textContent =
                (total / weeklyHours.length).toFixed(1) + " 時間";
        }

    } catch (error) {
        console.error("Weekly tracker error:", error);
        daysContainer.textContent =
            "睡眠データを読み込めませんでした ☁️";
        averageElement.textContent = "--";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadHomeWeeklyTracker();
});

/* ========================================
   SLEEPIFY - MONTHLY SLEEP CHART
======================================== */

async function loadHomeMonthlyChart() {
    const container = document.getElementById("home-monthly-chart");
    if (!container) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) throw new Error("History request failed");

        const records = await response.json();
        if (!Array.isArray(records)) throw new Error("Invalid data");

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const totals = Array(daysInMonth).fill(0);
        const hasRecord = Array(daysInMonth).fill(false);

        records.forEach(record => {
            const date = String(
                record.sleepDate ?? record.sleep_date ?? ""
            ).slice(0, 10);

            const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
            if (!match) return;

            const recordYear = Number(match[1]);
            const recordMonth = Number(match[2]) - 1;
            const day = Number(match[3]);

            if (recordYear !== year || recordMonth !== month ||
                day < 1 || day > daysInMonth) return;

            const hours = Number(
                record.actualHours ?? record.actual_hours
            );

            if (!Number.isFinite(hours) || hours <= 0) return;

            totals[day - 1] += hours;
            hasRecord[day - 1] = true;
        });

        const points = [];
        for (let day = 1; day <= daysInMonth; day++) {
            if (hasRecord[day - 1]) {
                points.push({ day, hours: totals[day - 1] });
            }
        }

        container.replaceChildren();

        if (points.length === 0) {
            container.textContent =
                "今月の睡眠記録はまだありません 🌙";
            return;
        }

        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 600 260");
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", "今月の日別睡眠時間グラフ");

        const left = 45, right = 575, top = 25, bottom = 220;
        const maxHours = Math.max(10, ...points.map(p => p.hours));
        const ceiling = Math.ceil(maxHours / 2) * 2;

        const x = day =>
            left + ((day - 1) / (daysInMonth - 1)) * (right - left);

        const y = hours =>
            bottom - (hours / ceiling) * (bottom - top);

        function element(tag, attrs, text) {
            const node = document.createElementNS(NS, tag);
            Object.entries(attrs).forEach(([key, value]) =>
                node.setAttribute(key, value)
            );
            if (text !== undefined) node.textContent = text;
            svg.appendChild(node);
            return node;
        }

        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
            const hours = ceiling * i / 4;
            const yy = y(hours);

            element("line", {
                x1: left, y1: yy,
                x2: right, y2: yy,
                stroke: "#e0e8d9",
                "stroke-width": 1
            });

            element("text", {
                x: 35, y: yy + 4,
                "text-anchor": "end",
                fill: "#526b50",
                "font-size": 12
            }, hours.toFixed(1));
        }

        // Connect only consecutive recorded days
        let segment = [];
        const segments = [];

        points.forEach((point, index) => {
            if (index > 0 &&
                point.day !== points[index - 1].day + 1) {
                if (segment.length) segments.push(segment);
                segment = [];
            }
            segment.push(point);
        });
        if (segment.length) segments.push(segment);

        segments.forEach(group => {
            if (group.length < 2) return;

            element("polyline", {
                points: group.map(p =>
                    `${x(p.day)},${y(p.hours)}`
                ).join(" "),
                fill: "none",
                stroke: "#83a779",
                "stroke-width": 3,
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
            });
        });

        points.forEach(point => {
            const circle = element("circle", {
                cx: x(point.day),
                cy: y(point.hours),
                r: 5,
                fill: "#64885b",
                stroke: "#ffffff",
                "stroke-width": 2
            });

            const title = document.createElementNS(NS, "title");
            title.textContent =
                `${point.day}日: ${point.hours.toFixed(1)}時間`;
            circle.appendChild(title);
        });

        [1, 8, 15, 22, daysInMonth].forEach(day => {
            element("text", {
                x: x(day), y: 245,
                "text-anchor": "middle",
                fill: "#78539c",
                "font-size": 12
            }, String(day));
        });

        container.appendChild(svg);

    } catch (error) {
        console.error("Monthly chart error:", error);
        container.textContent =
            "グラフを読み込めませんでした ☁️";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadHomeMonthlyChart();
});


/* ===== HOME CALENDAR NAVIGATION ===== */

document.addEventListener("DOMContentLoaded", () => {
    const calendarLinks = document.querySelectorAll(
        'a[href="#home-calendar-card"]'
    );

    calendarLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            // Show Home through the existing navigation
            window.location.hash = "home";

            // Scroll after the Home section is shown
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    document.getElementById("home-calendar-card")
                        ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });
                });
            });
        });
    });
});
/* ===== Sleepify Page Navigation ===== */

document.addEventListener("DOMContentLoaded", () => {

    const pages = [
        document.getElementById("home"),
        document.getElementById("home-calendar-card"),
        document.getElementById("dashboard"),
        document.getElementById("history"),
        document.getElementById("health-advice"),
        document.getElementById("sleep-sounds")
    ].filter(Boolean);

// Welcome / About は表示しない
    document.querySelectorAll(".welcome, #about").forEach(section => {
        section.hidden = true;
    });

    function showPage(pageId) {
        const target = document.getElementById(pageId);

        if (!target || !pages.includes(target)) return;

        pages.forEach(page => {
            page.hidden = page !== target;
        });
        // Active Navigation Highlight
        document.querySelectorAll('.navbar nav a[href^="#"]').forEach(link => {
            const isActive = link.getAttribute("href") === "#" + pageId;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
        if (pageId === "home") {
            renderPreviewCalendar();
            loadHomeSleepScore();
        }
        window.scrollTo(0, 0);
    }

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const pageId = link.getAttribute("href").slice(1);

            if (!pages.some(page => page.id === pageId)) return;

            event.preventDefault();
            history.replaceState(null, "", "#" + pageId);
            showPage(pageId);
        });
    });

    const initialPage = window.location.hash.slice(1);

    showPage(
        pages.some(page => page.id === initialPage)
            ? initialPage
            : "home"
    );
});

/* ===== Personalized Sleep Advice ===== */

function updatePersonalizedAdvice() {

    const type = localStorage.getItem("sleepifyUserType");

    const selectedMood = document.querySelector(
        ".home-mood-btn.selected"
    )?.dataset.mood;

    const tipTitle = document.getElementById("home-tip-title");
    const tipMessage = document.getElementById("home-tip-message");

    if (!tipTitle || !tipMessage || !type) return;

    const advice = {
        student: {
            great: "勉強と休息のバランスを大切にしよう 🌸",
            good: "朝の光を浴びて、勉強に集中できる生活リズムを整えよう ☀️",
            normal: "勉強の合間に休憩をとって、夜はゆっくり休もう 📚",
            sad: "勉強やテストで不安な日は、無理せず休む時間も大切にしよう 🌷",
            tired: "夜遅くまで勉強しすぎず、睡眠時間を確保しよう 💤"
        },
        general: {
            great: "今日の良い調子を保つために、規則正しい睡眠を心がけよう 🌸",
            good: "朝の光を浴びて、心地よい一日を始めよう ☀️",
            normal: "寝る前にリラックスする時間を作ろう 🌙",
            sad: "ストレスを感じる日は、ゆっくり休んで自分をいたわろう 🌷",
            tired: "一日の疲れを癒すために、寝る前はスマホを少し休もう 💤"
        }
    };

    tipTitle.textContent =
        type === "student"
            ? "🎓 学生向け Sleep Advice"
            : "🌿 一般向け Sleep Advice";

    tipMessage.textContent =
        advice[type]?.[selectedMood || "normal"] || "";
}
/* ===== Sleepify User Type Selection ===== */

document.addEventListener("DOMContentLoaded", () => {

    const userTypeButtons =
        document.querySelectorAll(".user-type-btn");

    const userTypeMessage =
        document.getElementById("user-type-message");

    // Browser မှာ သိမ်းထားတဲ့ User Type ကို ပြန်ယူမယ်
    const savedType = localStorage.getItem("sleepifyUserType");

    function selectUserType(type) {

        if (!["student", "general"].includes(type)) return;

        userTypeButtons.forEach(button => {
            const selected = button.dataset.userType === type;

            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        if (userTypeMessage) {
            userTypeMessage.textContent =
                type === "student"
                    ? "🎓 学生向けのアドバイスを表示します ♡"
                    : "🌸 一般ユーザー向けのアドバイスを表示します ♡";
        }
    }

    // ရွေးထားပြီးသားရှိရင် ပြန်ပြမယ်
    if (savedType) {
        selectUserType(savedType);
    }

    // Button နှိပ်တဲ့အခါ
    userTypeButtons.forEach(button => {
        button.addEventListener("click", () => {

            const type = button.dataset.userType;

            if (!["student", "general"].includes(type)) return;

            localStorage.setItem("sleepifyUserType", type);

            selectUserType(type);
            updatePersonalizedAdvice();


        });
    });
});
/* ===== Sleepify Sleep Score ===== */

async function loadHomeSleepScore() {
    const scoreElement =
        document.getElementById("home-sleep-score");

    const scoreCircle =
        document.querySelector(".sleep-score-circle");

    if (!scoreElement || !scoreCircle) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Sleep history loading failed");
        }

        const records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("Invalid sleep history");
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(today);
        start.setDate(start.getDate() - 6);

        const dailyTotals = new Map();

        records.forEach(record => {
            const dateKey = String(
                record.sleepDate ?? record.sleep_date ?? ""
            ).slice(0, 10);

            const hours = Number(
                record.actualHours ?? record.actual_hours
            );

            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
            if (!Number.isFinite(hours) || hours <= 0) return;

            const date = new Date(dateKey + "T00:00:00");

            if (date < start || date > today) return;

            dailyTotals.set(
                dateKey,
                (dailyTotals.get(dateKey) || 0) + hours
            );
        });

        if (dailyTotals.size === 0) {
            scoreElement.textContent = "--";
            scoreCircle.style.background = "#eee5fa";
            return;
        }

        const totalHours = [...dailyTotals.values()]
            .reduce((sum, hours) => sum + hours, 0);

        const averageHours = totalHours / dailyTotals.size;
        // ===== Sleep Score Details =====

// Average sleep duration
        const averageElement = document.getElementById("score-average");

        if (averageElement) {
            averageElement.textContent =
                averageHours.toFixed(1) + " h";
        }

// Number of days with sleep records
        const daysElement = document.getElementById("score-days");

        if (daysElement) {
            daysElement.textContent =
                dailyTotals.size + " 日";
        }

// Days reaching the 8-hour goal
        const goalElement = document.getElementById("score-goal");

        if (goalElement) {
            const achievedDays = [...dailyTotals.values()]
                .filter(hours => hours >= 8).length;

            const goalPercent = Math.round(
                (achievedDays / dailyTotals.size) * 100
            );

            goalElement.textContent = goalPercent + " %";
        }

        // 8時間を100点とする睡眠時間の目標達成度
        const score = Math.round(
            Math.min(averageHours / 8, 1) * 100
        );

        scoreElement.textContent = score;

        scoreCircle.style.background =
            `conic-gradient(
        #83a779 0% ${score}%,
        #e5eddf ${score}% 100%
        )`;

    } catch (error) {
        console.error("Sleep score error:", error);
        scoreElement.textContent = "--";
        scoreCircle.style.background = "#e5eddf";
    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadHomeSleepScore
);
/* ===== Mobile Hamburger Menu ===== */

document.addEventListener("DOMContentLoaded", () => {
    const menuButton = document.getElementById("mobile-menu-toggle");
    const mobileNav = document.getElementById("mobile-main-nav");

    if (!menuButton || !mobileNav) return;

    function closeMenu() {
        mobileNav.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "メニューを開く");
        menuButton.textContent = "☰";
    }

    menuButton.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("menu-open");

        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "メニューを閉じる" : "メニューを開く"
        );
        menuButton.textContent = isOpen ? "✕" : "☰";
    });

    mobileNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.getElementById("logoutBtn")
        ?.addEventListener("click", closeMenu);
});

/* ===== HEALTH ADVICE: SLEEP DATA ===== */

async function loadHealthSleepAdvice() {
    const adviceElement =
        document.getElementById("health-personal-advice");

    if (!adviceElement) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Sleep history loading failed");
        }

        const records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("Invalid sleep history");
        }

        const validRecords = records.filter(record => {
            const hours = Number(record.actualHours);
            return Number.isFinite(hours) && hours > 0;
        });

        if (validRecords.length === 0) {
            adviceElement.textContent =
                "睡眠記録を追加すると、あなたに合ったアドバイスが表示されます 🌷";
            return;
        }

        const totalHours = validRecords.reduce(
            (sum, record) => sum + Number(record.actualHours), 0
        );

        const averageHours = totalHours / validRecords.length;

        let advice;

        if (averageHours < 7) {
            advice =
                "最近の平均睡眠時間は " +
                averageHours.toFixed(1) +
                " 時間です。睡眠時間を少しずつ確保できるよう、生活リズムを見直してみましょう 🌙";
        } else if (averageHours < 9) {
            advice =
                "最近の平均睡眠時間は " +
                averageHours.toFixed(1) +
                " 時間です。これからも規則正しい睡眠習慣を大切にしましょう 🌸";
        } else {
            advice =
                "最近の平均睡眠時間は " +
                averageHours.toFixed(1) +
                " 時間です。睡眠時間だけでなく、朝の目覚めや日中の調子にも注目してみましょう ☀️";
        }

        adviceElement.textContent = advice;

    } catch (error) {
        console.error("Health advice error:", error);
        adviceElement.textContent =
            "睡眠データを読み込めませんでした ☁️";
    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadHealthSleepAdvice
);

/* ===== HEALTH ADVICE: MOOD + USER TYPE ===== */

async function loadHealthMoodAdvice() {
    const adviceElement =
        document.getElementById("health-mood-advice");

    if (!adviceElement) return;

    const userType =
        localStorage.getItem("sleepifyUserType");

    try {
        const response = await fetch("/api/mood", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Mood loading failed");
        }

        const result = await response.json();
        const mood = result.mood;

        const advice = {
            student: {
                great: "調子がいい日も、勉強と休息のバランスを大切にしよう 📚",
                good: "朝の光を浴びて、集中しやすい生活リズムを整えよう ☀️",
                normal: "勉強の合間に短い休憩を取り入れてみよう 🌷",
                sad: "疲れを感じる日は、勉強の予定を少し調整して休息も大切にしよう 💗",
                tired: "夜遅くまで勉強しすぎず、睡眠時間を確保しよう 🌙"
            },
            general: {
                great: "今日の良い調子を保つために、規則正しい睡眠を心がけよう 🌸",
                good: "朝の光を浴びて、心地よい一日を始めよう ☀️",
                normal: "寝る前にリラックスする時間をつくってみよう 🌷",
                sad: "疲れやストレスを感じる日は、ゆっくり休める時間をつくろう 💗",
                tired: "今夜はスマホを少しお休みして、落ち着いた環境で過ごそう 💤"
            }
        };

        if (!["student", "general"].includes(userType)) {
            adviceElement.textContent =
                "ホームで「学生」または「一般ユーザー」を選んでね 🌷";
            return;
        }

        adviceElement.textContent =
            advice[userType][mood] ||
            "今日の気分をホームで記録すると、あなたに合ったアドバイスが表示されます ♡";

    } catch (error) {
        console.error("Health mood advice error:", error);
        adviceElement.textContent =
            "気分データを読み込めませんでした ☁️";
    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadHealthMoodAdvice
);

/* ===== HEALTH ADVICE: WEEKLY ANALYSIS ===== */

async function loadHealthWeeklyAdvice() {
    const adviceElement =
        document.getElementById("health-weekly-advice");

    if (!adviceElement) return;

    try {
        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("History loading failed");
        }

        const records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("Invalid sleep history");
        }

        // 今日を含む直近7日間
        const today = new Date();
        const start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - 6
        );

        const dailyTotals = new Map();

        records.forEach(record => {
            const dateString = String(record.sleepDate ?? "").slice(0, 10);
            const hours = Number(record.actualHours);

            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString) ||
                !Number.isFinite(hours) || hours <= 0) return;

            const [year, month, day] = dateString.split("-").map(Number);
            const date = new Date(year, month - 1, day);

            if (date < start || date > today) return;

            dailyTotals.set(
                dateString,
                (dailyTotals.get(dateString) || 0) + hours
            );
        });

        const days = dailyTotals.size;

        if (days === 0) {
            adviceElement.textContent =
                "最近7日間の睡眠記録がありません。まずは睡眠を記録してみよう 🌷";
            return;
        }

        const hours = [...dailyTotals.values()];
        const average = hours.reduce((a, b) => a + b, 0) / days;

        const variation = Math.max(...hours) - Math.min(...hours);

        let message = "";

        if (days < 4) {
            message = "記録を続けると、睡眠の傾向がもっと分かりやすくなるよ 🌸";
        } else if (variation >= 2) {
            message = "日によって睡眠時間に差があります。できる範囲で睡眠リズムを整えてみよう 🌙";
        } else {
            message = "記録された日の睡眠時間は比較的安定しています。この調子で続けてみよう 🌷";
        }

        adviceElement.textContent =
            `📅 最近7日間の記録：${days}日\n` +
            `💤 平均睡眠時間：${average.toFixed(1)}時間\n\n` +
            message;

        adviceElement.style.whiteSpace = "pre-line";

    } catch (error) {
        console.error("Weekly health advice error:", error);
        adviceElement.textContent =
            "週間睡眠データを読み込めませんでした ☁️";
    }
}

document.addEventListener(
    "DOMContentLoaded",
    loadHealthWeeklyAdvice


);

/* ===== SLEEP SOUNDS: PLAY / PAUSE ===== */

document.addEventListener("DOMContentLoaded", () => {

    const soundFiles = {
        rain: "/sounds/rain.mp3",
        ocean: "/sounds/ocean.mp3",
        forest: "/sounds/forest.mp3",
        relax: "/sounds/relax.mp3"
    };

    const soundNames = {
        rain: "🌧️ 雨の音",
        ocean: "🌊 波の音",
        forest: "🌲 森の音",
        relax: "🌙 リラックス"
    };

    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.5;

    let currentSound = null;

    const buttons = document.querySelectorAll(".sound-play-btn");
    const nowPlaying = document.getElementById("sound-now-playing");
    const volumeSlider = document.getElementById("sound-volume");

    function updateButtons() {
        buttons.forEach(button => {
            const sound = button.dataset.sound;
            const isPlaying =
                sound === currentSound && !audio.paused;

            button.textContent = isPlaying ? "⏸ 一時停止" : "▶ 再生";
            button.setAttribute("aria-pressed", String(isPlaying));
        });
    }

    buttons.forEach(button => {
        button.addEventListener("click", async () => {

            const selectedSound = button.dataset.sound;

            if (!soundFiles[selectedSound]) return;

            if (currentSound === selectedSound && !audio.paused) {
                audio.pause();
                nowPlaying.textContent = "⏸ 一時停止中";
                updateButtons();
                return;
            }

            if (currentSound !== selectedSound) {
                audio.pause();
                audio.src = soundFiles[selectedSound];
                currentSound = selectedSound;
            }

            try {
                await audio.play();
                nowPlaying.textContent =
                    "🎵 再生中：" + soundNames[selectedSound];
            } catch (error) {
                console.error("Audio playback error:", error);
                nowPlaying.textContent =
                    "音声を再生できませんでした ☁️";
            }

            updateButtons();
        });
    });
    /* ===== SEASONAL BGM INTEGRATION ===== */

    const seasonalSoundLink =
        document.getElementById("seasonal-sound-link");

    if (seasonalSoundLink) {

        seasonalSoundLink.addEventListener("click", () => {

            const selectedSound =
                seasonalSoundLink.dataset.sound;

            if (!soundFiles[selectedSound]) return;

            // 同じ音が再生中の場合はそのままにする
            if (currentSound === selectedSound &&
                !audio.paused) {
                return;
            }

            // 対応する再生ボタンを探す
            const targetButton = Array.from(buttons).find(
                button => button.dataset.sound === selectedSound
            );

            // 既存の再生機能を利用する
            if (targetButton) {
                targetButton.click();
            }

        });

    }

    if (volumeSlider) {
        volumeSlider.addEventListener("input", () => {
            audio.volume = Number(volumeSlider.value) / 100;
        });
    }


    audio.addEventListener("pause", updateButtons);
    audio.addEventListener("play", updateButtons);

    /* ===== SLEEP TIMER ===== */

    const timerButtons = document.querySelectorAll(
        ".sound-timer-options button"
    );

    const timerStatus = document.getElementById(
        "sound-timer-status"
    );

    let timerInterval = null;
    let timerEndTime = null;

    function clearSleepTimer() {
        if (timerInterval !== null) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        timerEndTime = null;
    }

    function updateTimerDisplay() {
        if (timerEndTime === null) return;

        const remaining = Math.max(
            0,
            Math.ceil((timerEndTime - Date.now()) / 1000)
        );

        if (remaining === 0) {
            clearSleepTimer();
            audio.pause();
            audio.currentTime = 0;
            currentSound = null;
            updateButtons();

            timerStatus.textContent =
                "🌙 タイマー終了。おやすみなさい ♡";

            nowPlaying.textContent =
                "サウンドを選んでね ♡";

            return;
        }

        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;

        timerStatus.textContent =
            "⏰ 残り時間：" +
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }

    timerButtons.forEach(button => {
        button.addEventListener("click", () => {
            const minutes = Number(button.dataset.minutes);

            clearSleepTimer();

            if (minutes === 0) {
                timerStatus.textContent =
                    "タイマーは設定されていません";

                return;
            }

            if (![15, 30, 60].includes(minutes)) return;

            timerEndTime = Date.now() + minutes * 60 * 1000;

            updateTimerDisplay();

            timerInterval = setInterval(
                updateTimerDisplay,
                1000
            );
        });
    });

});
/* ===== HOME CALENDAR PREVIEW ===== */

let previewCalendarDate = new Date();

async function renderPreviewCalendar() {

    const monthTitle =
        document.getElementById("preview-calendar-month");

    const daysContainer =
        document.getElementById("preview-calendar-days");

    if (!monthTitle || !daysContainer) return;

    const year = previewCalendarDate.getFullYear();
    const month = previewCalendarDate.getMonth();

    const today = new Date();

    monthTitle.textContent = `${year}年${month + 1}月`;

    daysContainer.replaceChildren();

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth =
        new Date(year, month + 1, 0).getDate();

    // MySQLから睡眠記録を取得
    let records = [];

    try {

        const response = await fetch("/api/history", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("History loading failed");
        }

        const data = await response.json();

        records = Array.isArray(data) ? data : [];

    } catch (error) {

        console.error("Preview calendar error:", error);

    }
    daysContainer.replaceChildren();
    // လအစမှာ လိုအပ်တဲ့နေရာလွတ်များ
    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");

        daysContainer.appendChild(empty);
    }

    // Calendar ရက်စွဲများ
    for (let day = 1; day <= daysInMonth; day++) {

        const cell = document.createElement("div");

        cell.className = "preview-calendar-day";
        cell.textContent = day;

        const dateKey =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        // Sleep Record ရှိမရှိ စစ်မယ်
        const hasRecord = records.some(record =>
            String(record.sleepDate ?? record.sleep_date ?? "")
                .slice(0, 10) === dateKey
        );

        if (hasRecord) {
            cell.classList.add("has-record");
            cell.title = "睡眠記録あり";
        }

        // ဒီနေ့ရက်စွဲ
        if (
            year === today.getFullYear() &&
            month === today.getMonth() &&
            day === today.getDate()
        ) {
            cell.classList.add("today");
        }

        daysContainer.appendChild(cell);
    }
}

/* ===== Preview Calendar Navigation ===== */

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("preview-calendar-prev")
        ?.addEventListener("click", () => {

            previewCalendarDate.setDate(1);

            previewCalendarDate.setMonth(
                previewCalendarDate.getMonth() - 1
            );

        });

    document.getElementById("preview-calendar-next")
        ?.addEventListener("click", () => {

            previewCalendarDate.setDate(1);

            previewCalendarDate.setMonth(
                previewCalendarDate.getMonth() + 1
            );

            renderPreviewCalendar();
        });

    renderPreviewCalendar();

});
/* ===== CUSTOM WELLNESS CHECKLIST ===== */

document.addEventListener("DOMContentLoaded", () => {

    const checklist =
        document.getElementById("wellness-checklist");

    const progressBar =
        document.getElementById("wellness-progress-bar");

    const percentText =
        document.getElementById("wellness-percent");

    const countText =
        document.getElementById("wellness-count");

    const editBtn =
        document.getElementById("wellness-edit-btn");

    const modal =
        document.getElementById("wellness-edit-modal");

    const editList =
        document.getElementById("wellness-edit-list");

    const addForm =
        document.getElementById("wellness-add-form");

    const newHabit =
        document.getElementById("wellness-new-habit");

    const message =
        document.getElementById("wellness-edit-message");

    if (!checklist || !progressBar || !percentText ||
        !countText || !editBtn || !modal ||
        !editList || !addForm || !newHabit || !message) {
        return;
    }

    let habits = [];
    let wellnessDate = "";
    let busy = false;
    let loaded = false;

    const API = "/api/wellness/habits";

    // ========================================
    // 操作状態の管理
    // ========================================

    function setBusy(value) {

        busy = value;

        editBtn.disabled = value || !loaded;

        checklist.querySelectorAll("input")
            .forEach(input => {
                input.disabled = value || !loaded;
            });

        modal.querySelectorAll("input, button")
            .forEach(element => {
                element.disabled = value;
            });
    }

    // ========================================
    // 達成率の計算
    // ========================================

    function updateWellnessProgress() {

        const total = habits.length;

        const completed = habits.filter(
            habit => habit.completed === true
        ).length;

        const percent = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        progressBar.style.width = `${percent}%`;

        percentText.textContent = `${percent}%`;

        if (total === 0) {

            countText.textContent =
                "習慣を追加してみましょう";

        } else if (completed === total) {

            countText.textContent =
                "今日の目標を達成しました！";

        } else {

            countText.textContent =
                `${completed} / ${total} 完了`;
        }
    }

    // ========================================
    // POST API 共通処理
    // ========================================

    async function postHabit(action, params) {

        const response = await fetch(`${API}/${action}`, {

            method: "POST",

            credentials: "same-origin",

            headers: {
                "Content-Type":
                    "application/x-www-form-urlencoded"
            },

            body: new URLSearchParams(params).toString()

        });

        const data = await response.json();

        if (!response.ok || data.status !== "success") {

            throw new Error(
                data.message || "操作に失敗しました"
            );
        }

        return data;
    }

    // ========================================
    // チェックリストの表示
    // ========================================

    function renderHabits() {

        checklist.replaceChildren();

        if (habits.length === 0) {

            const empty = document.createElement("p");

            empty.className = "wellness-empty";

            empty.textContent =
                "まだ習慣がありません。編集から追加できます。";

            checklist.appendChild(empty);
        }

        habits.forEach(habit => {

            const label = document.createElement("label");

            label.className = "wellness-item";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.checked = habit.completed === true;

            checkbox.dataset.habitId = habit.habitId;

            checkbox.disabled = busy || !loaded;

            const text = document.createElement("span");

            text.textContent = habit.habitName;

            checkbox.addEventListener("change", async () => {

                if (busy || !loaded) {
                    checkbox.checked = habit.completed;
                    return;
                }

                const completed = checkbox.checked;

                await runAction(async () => {

                    await postHabit("check", {

                        habitId: String(habit.habitId),

                        wellnessDate: wellnessDate,

                        completed: String(completed)

                    });

                });
            });

            label.append(checkbox, text);

            checklist.appendChild(label);
        });

        updateWellnessProgress();
    }

    // ========================================
    // 編集画面の表示
    // ========================================

    function renderEditList() {

        editList.replaceChildren();

        habits.forEach(habit => {

            const row = document.createElement("div");

            row.className = "wellness-edit-row";

            const input = document.createElement("input");

            input.type = "text";

            input.value = habit.habitName;

            input.maxLength = 100;

            input.setAttribute("aria-label", "習慣名");

            const saveBtn = document.createElement("button");

            saveBtn.type = "button";

            saveBtn.className = "wellness-save-btn";

            saveBtn.textContent = "保存";

            const deleteBtn = document.createElement("button");

            deleteBtn.type = "button";

            deleteBtn.className = "wellness-delete-btn";

            deleteBtn.textContent = "削除";

            // 習慣名を変更する

            saveBtn.addEventListener("click", async () => {

                const name = input.value.trim();

                if (!name) {

                    message.textContent =
                        "習慣名を入力してください。";

                    return;
                }

                await runAction(async () => {

                    await postHabit("update", {

                        habitId: String(habit.habitId),

                        habitName: name

                    });

                }, "習慣を更新しました。");
            });

            // 習慣を削除する

            deleteBtn.addEventListener("click", async () => {

                const confirmed = window.confirm(
                    `「${habit.habitName}」を削除しますか？`
                );

                if (!confirmed) return;

                await runAction(async () => {

                    await postHabit("delete", {

                        habitId: String(habit.habitId)

                    });

                }, "習慣を削除しました。");
            });

            row.append(input, saveBtn, deleteBtn);

            editList.appendChild(row);
        });
    }

    // ========================================
    // データベースから習慣を取得する
    // ========================================

    async function loadHabits() {

        const response = await fetch(API, {

            method: "GET",

            credentials: "same-origin",

            cache: "no-store"

        });

        const data = await response.json();

        if (!response.ok ||
            data.status !== "success" ||
            !Array.isArray(data.habits)) {

            throw new Error("習慣の取得に失敗しました");
        }

        wellnessDate = data.wellnessDate;

        habits = data.habits;

        loaded = true;

        renderHabits();

        renderEditList();
    }

    // ========================================
    // 保存処理とエラー管理
    // ========================================

    async function runAction(action, successMessage = "") {

        if (busy || !loaded) return;

        setBusy(true);

        message.textContent = "";

        try {

            await action();

            await loadHabits();

            message.textContent = successMessage;

        } catch (error) {

            console.error("Custom wellness error:", error);

            const errorMessage =
                "操作結果を確認できませんでした。";

            if (modal.open) {

                message.textContent = errorMessage;

            } else {

                alert(errorMessage);
            }

            try {

                await loadHabits();

            } catch (loadError) {

                console.error(loadError);

                loaded = false;

                renderHabits();

                countText.textContent =
                    "再読み込みしてください。";
            }

        } finally {

            setBusy(false);
        }
    }

    // ========================================
    // 新しい習慣を追加する
    // ========================================

    addForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = newHabit.value.trim();

        if (!name) {

            message.textContent =
                "習慣名を入力してください。";

            return;
        }

        await runAction(async () => {

            await postHabit("add", {

                habitName: name

            });

            newHabit.value = "";

        }, "新しい習慣を追加しました。");
    });

    // ========================================
    // 編集画面を開く・閉じる
    // ========================================

    editBtn.addEventListener("click", () => {

        if (busy || !loaded) return;

        message.textContent = "";

        renderEditList();

        modal.showModal();
    });

    document.getElementById("wellness-close-btn")
        ?.addEventListener("click", () => {

            if (!busy) modal.close();
        });

    document.getElementById("wellness-finish-btn")
        ?.addEventListener("click", () => {

            if (!busy) modal.close();
        });

    modal.addEventListener("cancel", event => {

        if (busy) event.preventDefault();
    });

    // ========================================
    // 初期表示
    // ========================================

    async function initializeWellness() {

        setBusy(true);

        try {

            await loadHabits();

        } catch (error) {

            console.error("Wellness load error:", error);

            loaded = false;

            checklist.textContent =
                "習慣を読み込めませんでした。";

            countText.textContent =
                "再読み込みしてください。";

        } finally {

            setBusy(false);
        }
    }

    initializeWellness();

});
// /* ===== DAILY WELLNESS CHECKLIST ===== */
//
// document.addEventListener("DOMContentLoaded", () => {
//
//     const wellnessInputs = document.querySelectorAll(
//         ".wellness-item input[data-wellness]"
//     );
//
//     const progressBar =
//         document.getElementById("wellness-progress-bar");
//
//     const percentText =
//         document.getElementById("wellness-percent");
//
//     const countText =
//         document.getElementById("wellness-count");
//
//     if (!wellnessInputs.length ||
//         !progressBar ||
//         !percentText ||
//         !countText) return;
//
//     let wellnessDate = "";
//
//     // チェックボックスの操作を制御する
//     function setWellnessDisabled(disabled) {
//
//         wellnessInputs.forEach(input => {
//             input.disabled = disabled;
//         });
//     }
//
//     // 達成率を計算する
//     function updateWellnessProgress() {
//
//         const total = wellnessInputs.length;
//
//         const completed = Array.from(wellnessInputs)
//             .filter(input => input.checked).length;
//
//         const percent = Math.round(
//             (completed / total) * 100
//         );
//
//         progressBar.style.width = `${percent}%`;
//
//         percentText.textContent = `${percent}%`;
//
//         countText.textContent =
//             completed === total
//                 ? "今日の目標を達成しました！"
//                 : `${completed} / ${total} 完了`;
//     }
//
//     // データベースから今日の記録を取得する
//     async function loadWellness() {
//
//         setWellnessDisabled(true);
//
//         try {
//
//             const response = await fetch("/api/wellness", {
//                 method: "GET",
//                 credentials: "same-origin",
//                 cache: "no-store"
//             });
//
//             const data = await response.json();
//
//             if (!response.ok || data.status !== "success") {
//                 throw new Error("Wellness loading failed");
//             }
//
//             wellnessDate = data.wellnessDate;
//
//             wellnessInputs.forEach(input => {
//
//                 const key = input.dataset.wellness;
//
//                 input.checked = data[key] === true;
//
//             });
//
//             updateWellnessProgress();
//
//             setWellnessDisabled(false);
//
//         } catch (error) {
//
//             console.error("Wellness load error:", error);
//
//             countText.textContent = "記録の取得に失敗しました";
//
//         }
//     }
//
//     // データベースに記録を保存する
//     async function saveWellness() {
//
//         setWellnessDisabled(true);
//
//         try {
//
//             const params = new URLSearchParams();
//
//             params.set("wellnessDate", wellnessDate);
//
//             wellnessInputs.forEach(input => {
//
//                 params.set(
//                     input.dataset.wellness,
//                     String(input.checked)
//                 );
//
//             });
//
//             const response = await fetch("/api/wellness", {
//
//                 method: "POST",
//
//                 credentials: "same-origin",
//
//                 headers: {
//                     "Content-Type":
//                         "application/x-www-form-urlencoded"
//                 },
//
//                 body: params.toString()
//
//             });
//
//             const data = await response.json();
//
//             if (!response.ok || data.status !== "success") {
//                 throw new Error("Wellness saving failed");
//             }
//
//             updateWellnessProgress();
//
//             setWellnessDisabled(false);
//
//         } catch (error) {
//
//             console.error("Wellness save error:", error);
//
//             alert("保存に失敗しました。もう一度お試しください。");
//
//             await loadWellness();
//
//         }
//     }
//
//     // チェックボックスの変更イベント
//     wellnessInputs.forEach(input => {
//
//         input.addEventListener("change", async () => {
//
//             updateWellnessProgress();
//
//             await saveWellness();
//
//         });
//
//     });
//
//     // 初期表示
//     loadWellness();

// });
// /* ===== DAILY WELLNESS CHECKLIST ===== */
//
// document.addEventListener("DOMContentLoaded", () => {
//
//     const wellnessInputs = document.querySelectorAll(
//         ".wellness-item input[data-wellness]"
//     );
//
//     const progressBar =
//         document.getElementById("wellness-progress-bar");
//
//     const percentText =
//         document.getElementById("wellness-percent");
//
//     const countText =
//         document.getElementById("wellness-count");
//
//     if (!wellnessInputs.length ||
//         !progressBar ||
//         !percentText ||
//         !countText) return;
//
//     // 達成率を計算する
//     function updateWellnessProgress() {
//
//         const total = wellnessInputs.length;
//
//         const completed = Array.from(wellnessInputs)
//             .filter(input => input.checked).length;
//
//         const percent = Math.round(
//             (completed / total) * 100
//         );
//
//         progressBar.style.width = `${percent}%`;
//
//         percentText.textContent = `${percent}%`;
//
//         countText.textContent =
//             completed === total
//                 ? "今日の目標を達成しました！"
//                 : `${completed} / ${total} 完了`;
//     }
//
//     // チェックボックスの変更
//     wellnessInputs.forEach(input => {
//
//         input.addEventListener("change", () => {
//
//             updateWellnessProgress();
//
//         });
//
//     });
//
//     updateWellnessProgress();
//
// });
/* ===== BREATHING GUIDE ===== */

document.addEventListener("DOMContentLoaded", () => {

    const modal =
        document.getElementById("breathing-modal");

    const openBtn =
        document.getElementById("open-breathing-guide");

    const closeBtn =
        document.getElementById("close-breathing-guide");

    const circle =
        document.getElementById("breathing-circle");

    const phase =
        document.getElementById("breathing-phase");

    const timer =
        document.getElementById("breathing-timer");

    const startBtn =
        document.getElementById("breathing-start");

    const resetBtn =
        document.getElementById("breathing-reset");

    const message =
        document.getElementById("breathing-message");

    const durationButtons =
        document.querySelectorAll(".breathing-duration");

    if (!modal || !openBtn || !closeBtn ||
        !circle || !phase || !timer ||
        !startBtn || !resetBtn || !message) return;

    let selectedDuration = 60;
    let remainingSeconds = 60;
    let elapsedSeconds = 0;
    let timerInterval = null;
    let isRunning = false;

    // タイマー表示
    function updateTimer() {

        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        timer.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }

    // 呼吸の表示
    function updatePhase() {

        const cycle = elapsedSeconds % 8;

        phase.textContent =
            cycle < 4 ? "息を吸う" : "息を吐く";
    }

    // タイマーを停止する
    function stopTimer() {

        clearInterval(timerInterval);

        timerInterval = null;
        isRunning = false;
    }

    // 初期状態に戻す
    function resetBreathing() {

        stopTimer();

        remainingSeconds = selectedDuration;
        elapsedSeconds = 0;

        circle.classList.remove("running", "paused");

        phase.textContent = "深呼吸";

        startBtn.textContent = "スタート";

        message.textContent =
            "無理をせず、心地よいペースで行いましょう。";

        durationButtons.forEach(button => {
            button.disabled = false;
        });

        updateTimer();
    }

    // 呼吸ガイドを開始する
    function startBreathing() {

        if (remainingSeconds === 0) {
            resetBreathing();
        }

        isRunning = true;

        circle.classList.add("running");
        circle.classList.remove("paused");

        startBtn.textContent = "一時停止";

        message.textContent =
            "無理に合わせず、自然に呼吸しましょう。";

        durationButtons.forEach(button => {
            button.disabled = true;
        });

        updatePhase();

        timerInterval = setInterval(() => {

            remainingSeconds--;
            elapsedSeconds++;

            updateTimer();
            updatePhase();

            if (remainingSeconds <= 0) {

                stopTimer();

                circle.classList.remove(
                    "running", "paused"
                );

                phase.textContent = "完了";

                startBtn.textContent = "もう一度";

                message.textContent =
                    "お疲れさまでした。ゆっくりお休みください。";

                durationButtons.forEach(button => {
                    button.disabled = false;
                });
            }

        }, 1000);
    }

    // 一時停止
    function pauseBreathing() {

        stopTimer();

        circle.classList.add("paused");

        startBtn.textContent = "再開";

        message.textContent = "一時停止中です。";
    }

    // 開始・一時停止・再開
    startBtn.addEventListener("click", () => {

        if (isRunning) {
            pauseBreathing();
        } else {
            startBreathing();
        }
    });

    // 時間を選択する
    durationButtons.forEach(button => {

        button.addEventListener("click", () => {

            selectedDuration =
                Number(button.dataset.duration);

            durationButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            resetBreathing();
        });
    });

    // リセット
    resetBtn.addEventListener("click", resetBreathing);

    // モーダルを開く
    openBtn.addEventListener("click", () => {

        resetBreathing();

        modal.showModal();
    });

    // モーダルを閉じる
    closeBtn.addEventListener("click", () => {

        modal.close();
    });

    // 閉じたときにタイマーを停止する
    modal.addEventListener("close", resetBreathing);

    updateTimer();

});
/* ===== STRETCH GUIDE ===== */

document.addEventListener("DOMContentLoaded", () => {

    const modal =
        document.getElementById("stretch-modal");

    const openBtn =
        document.getElementById("open-stretch-guide");

    const closeBtn =
        document.getElementById("close-stretch-guide");

    const finishBtn =
        document.getElementById("finish-stretch-guide");

    if (!modal || !openBtn || !closeBtn || !finishBtn) {
        return;
    }

    // ストレッチガイドを開く
    openBtn.addEventListener("click", () => {

        modal.showModal();

    });

    // ×ボタンで閉じる
    closeBtn.addEventListener("click", () => {

        modal.close();

    });

    // 閉じるボタン
    finishBtn.addEventListener("click", () => {

        modal.close();

    });

});
/* ===== SEASONAL RECOMMENDATION ===== */

function loadSeasonalRecommendation() {

    const card = document.querySelector(".home-seasonal");
    const badge = document.getElementById("seasonal-badge");
    const image = document.getElementById("seasonal-image");
    const title = document.getElementById("seasonal-title");
    const description = document.getElementById("seasonal-description");
    const soundName = document.getElementById("seasonal-sound-name");
    const soundLink = document.getElementById("seasonal-sound-link");

    if (!card || !badge || !image || !title ||
        !description || !soundName || !soundLink) return;

    // 日本の現在の月を取得
    const month = Number(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Tokyo",
            month: "numeric"
        }).format(new Date())
    );

    let season;

    // 季節を判定
    if (month >= 3 && month <= 5) {
        season = "spring";
    } else if (month >= 6 && month <= 8) {
        season = "summer";
    } else if (month >= 9 && month <= 11) {
        season = "autumn";
    } else {
        season = "winter";
    }

    // 季節ごとのデータ
    const seasonalData = {

        spring: {
            badge: "春 · SPRING",
            image: "/images/login/dashboard/spring.png",
            alt: "春の風景",
            title: "春のやさしい風",
            description:
                "朝の光を浴びて、生活リズムを整えましょう。",
            soundName: "森の音",
            sound: "forest"
        },

        summer: {
            badge: "夏 · SUMMER",
            image: "/images/login/dashboard/summer.png",
            alt: "夏の風景",
            title: "涼やかな夏の夜",
            description:
                "寝室を快適な温度に保ち、ゆっくり休みましょう。",
            soundName: "波の音",
            sound: "ocean"
        },

        autumn: {
            badge: "秋 · AUTUMN",
            image: "/images/login/dashboard/autumn.png",
            alt: "秋の風景",
            title: "秋の穏やかな時間",
            description:
                "読書や自然の音を楽しみながら、心を落ち着かせましょう。",
            soundName: "雨の音",
            sound: "rain"
        },

        winter: {
            badge: "冬 · WINTER",
            image: "/images/login/dashboard/winter.png",
            alt: "冬の風景",
            title: "静かな冬の夜",
            description:
                "暖かく快適な環境で、心地よい眠りを迎えましょう。",
            soundName: "リラックスサウンド",
            sound: "relax"
        }

    };

    const data = seasonalData[season];

    // 画面に反映
    card.dataset.season = season;

    badge.textContent = data.badge;

    image.src = data.image;
    image.alt = data.alt;

    title.textContent = data.title;
    description.textContent = data.description;

    soundName.textContent = data.soundName;
    soundLink.dataset.sound = data.sound;

}

// ページ読み込み時に実行
document.addEventListener("DOMContentLoaded", () => {

    loadSeasonalRecommendation();

});



