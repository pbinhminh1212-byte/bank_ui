"use strict";


/* CẤU HÌNH */

const DEMO_PIN = "123456";

const FIXED_BALANCE = 65000000;


/* TRẠNG THÁI APP */

const appState = {
  currentScreen: "home",

  balanceVisible: true,

  pin: "",

  pinLocked: false,

  scrollPositions: {
    home: 0,
    accounts: 0,
    transactions: 0,
    cards: 0,
    more: 0
  }
};


/* DỮ LIỆU GIAO DỊCH */

const recentTransactions = [
  {
    amount: -329000,
    description: "mk 1970330",
    date: "02/08/2026"
  },

  {
    amount: -44000,
    description:
      "PHẠM BÌNH MINH chuyen tien den HỘ KINH DOANH...",
    date: "01/08/2026"
  },

  {
    amount: -286000,
    description:
      "PHẠM BÌNH MINH chuyen tien den ShopeePay Pha...",
    date: "01/08/2026"
  },

  {
    amount: -115000,
    description:
      "PHẠM BÌNH MINH chuyen tien den HKD NIMBUS CO...",
    date: "01/08/2026"
  },

  {
    amount: -100000,
    description:
      "PHẠM BÌNH MINH chuyen tien thanh toán dịch vụ...",
    date: "01/08/2026"
  }
];


const transactionGroups = [
  {
    title: "Chuyển tiền",

    items: [
      ["↔", "Chuyển tiền"],
      ["▣", "Quét mã QR"],
      ["▥", "Giao dịch iDepo"]
    ]
  },

  {
    title: "Nạp tiền",

    items: [
      ["⊕", "Nạp tiền"],
      ["↑", "Điện thoại di động"],
      ["▣", "Gói cước data 3G..."]
    ]
  },

  {
    title: "Thanh toán",

    items: [
      ["$", "Thanh toán"],
      ["ϟ", "Điện EVN"],
      ["≈", "Nước"]
    ]
  },

  {
    title: "Tiện ích",

    items: [
      ["✈", "Vé máy bay"],
      ["▦", "Vé xe khách"],
      ["▦", "Vé tàu hỏa"]
    ]
  },

  {
    title: "Quản lý",

    items: [
      ["$", "Quản lý chuyển tiền"],
      ["◷", "Thanh toán tự động"],
      ["▥", "Điều chỉnh hạn mức"]
    ]
  }
];


const moreGroups = [
  [
    ["●", "Dịch vụ SMS Banking"],
    ["★", "MyVIB Rewards"],
    ["✓", "Quản lý bảo hiểm VBI"]
  ],

  [
    ["i", "Thông tin & trợ giúp"],
    ["♜", "Góp ý & đánh giá"],
    ["▣", "Bảo mật"],
    ["☷", "Cài đặt"]
  ],

  [
    ["◐", "Chế độ Tối giản"],
    ["⇥", "Đăng xuất"]
  ]
];


/* LẤY PHẦN TỬ HTML */

const pinScreen =
  document.getElementById("pin-screen");

const bankApp =
  document.getElementById("bank-app");

const pinInput =
  document.getElementById("pin-input");

const pinBoxes =
  document.querySelectorAll(".pin-box");

const pinError =
  document.getElementById("pin-error");

const balanceElement =
  document.getElementById("home-balance");

const eyeButton =
  document.getElementById("balance-visibility");

const navigationItems =
  document.querySelectorAll(".nav-item");

const screens =
  document.querySelectorAll(".app-screen");

const toast =
  document.getElementById("toast");


/* ĐỊNH DẠNG TIỀN */

function formatMoney(value) {
  return (
    new Intl.NumberFormat("en-US").format(value) +
    " đ"
  );
}


/* TOAST */

let toastTimer = null;

function showToast(message) {
  clearTimeout(toastTimer);

  toast.textContent = message;

  toast.classList.add("visible");

  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 1500);
}


/* PIN */

function focusPinInput() {
  if (appState.pinLocked) {
    return;
  }

  pinInput.focus();
}


function updatePinBoxes() {
  pinBoxes.forEach((box, index) => {
    const filled =
      index < appState.pin.length;

    const active =
      index === appState.pin.length &&
      appState.pin.length < 6;

    box.classList.toggle(
      "filled",
      filled
    );

    box.classList.toggle(
      "active",
      active
    );
  });
}


function resetPin(showKeyboard = true) {
  appState.pin = "";

  appState.pinLocked = false;

  pinInput.value = "";

  pinError.textContent = "";

  updatePinBoxes();

  if (showKeyboard) {
    setTimeout(
      focusPinInput,
      100
    );
  }
}


function openBankApp() {
  appState.pinLocked = true;

  pinScreen.classList.add("hidden");

  bankApp.classList.remove("hidden");

  switchScreen(
    "home",
    false
  );
}


function validatePin() {
  if (appState.pin.length !== 6) {
    return;
  }

  appState.pinLocked = true;

  if (appState.pin === DEMO_PIN) {
    pinError.textContent = "";

    setTimeout(
      openBankApp,
      160
    );

    return;
  }

  pinError.textContent =
    "Mã PIN không chính xác.";

  pinBoxes.forEach((box) => {
    box.animate(
      [
        {
          transform: "translateX(0)"
        },

        {
          transform: "translateX(-5px)"
        },

        {
          transform: "translateX(5px)"
        },

        {
          transform: "translateX(0)"
        }
      ],

      {
        duration: 250
      }
    );
  });

  setTimeout(() => {
    resetPin(true);
  }, 650);
}


function handlePinInput() {
  const numericValue =
    pinInput.value
      .replace(/\D/g, "")
      .slice(0, 6);

  pinInput.value =
    numericValue;

  appState.pin =
    numericValue;

  pinError.textContent = "";

  updatePinBoxes();

  if (appState.pin.length === 6) {
    validatePin();
  }
}


/* CHUYỂN TAB */

function getScreenScrollElement(screenName) {
  const screen =
    document.querySelector(
      `[data-screen="${screenName}"]`
    );

  if (!screen) {
    return null;
  }

  return screen.querySelector(
    ".screen-scroll"
  );
}


function saveScrollPosition() {
  const currentScroll =
    getScreenScrollElement(
      appState.currentScreen
    );

  if (!currentScroll) {
    return;
  }

  appState.scrollPositions[
    appState.currentScreen
  ] = currentScroll.scrollTop;
}


function switchScreen(
  targetName,
  save = true
) {
  if (save) {
    saveScrollPosition();
  }

  screens.forEach((screen) => {
    screen.classList.toggle(
      "active-screen",
      screen.dataset.screen === targetName
    );
  });

  navigationItems.forEach((item) => {
    item.classList.toggle(
      "active-nav",
      item.dataset.target === targetName
    );
  });

  appState.currentScreen =
    targetName;

  const targetScroll =
    getScreenScrollElement(
      targetName
    );

  requestAnimationFrame(() => {
    if (targetScroll) {
      targetScroll.scrollTop =
        appState.scrollPositions[targetName] || 0;
    }
  });
}


/* ẨN HIỆN SỐ DƯ */

function toggleBalance() {
  appState.balanceVisible =
    !appState.balanceVisible;

  if (appState.balanceVisible) {
    balanceElement.textContent =
      formatMoney(FIXED_BALANCE);

    eyeButton.classList.remove(
      "is-hidden"
    );

    eyeButton.setAttribute(
      "aria-label",
      "Ẩn số dư"
    );
  } else {
    balanceElement.textContent =
      "•••••••• đ";

    eyeButton.classList.add(
      "is-hidden"
    );

    eyeButton.setAttribute(
      "aria-label",
      "Hiện số dư"
    );
  }
}


/* GIAO DỊCH GẦN ĐÂY */

function renderTransactions() {
  const container =
    document.getElementById(
      "recent-transactions"
    );

  container.innerHTML =
    recentTransactions
      .map((transaction) => {
        return `
          <article class="transaction-row">

            <div class="transaction-top">

              <strong>
                Tài khoản •••• 1814
              </strong>

              <span>
                -${new Intl.NumberFormat(
                  "en-US"
                ).format(
                  Math.abs(transaction.amount)
                )} đ
              </span>

            </div>

            <div class="transaction-description">
              ${transaction.description}
            </div>

            <div class="transaction-date">
              ${transaction.date}
            </div>

          </article>
        `;
      })
      .join("");
}


/* TRANG GIAO DỊCH */

function renderTransactionGroups() {
  const container =
    document.getElementById(
      "transaction-groups"
    );

  container.innerHTML =
    transactionGroups
      .map((group) => {
        const items =
          group.items
            .map((item) => {
              return `
                <button
                  class="service-item demo-action"
                  type="button"
                >

                  <span class="service-item-icon">
                    ${item[0]}
                  </span>

                  <span class="service-item-label">
                    ${item[1]}
                  </span>

                </button>
              `;
            })
            .join("");

        return `
          <section class="service-group">

            <div class="service-group-header">

              <h2>
                ${group.title}
              </h2>

              <span class="arrow-right">
                ›
              </span>

            </div>

            <div class="service-grid">
              ${items}
            </div>

          </section>
        `;
      })
      .join("");
}


/* TRANG KHÁC */

function renderMorePage() {
  const container =
    document.getElementById(
      "more-page-content"
    );

  container.innerHTML =
    moreGroups
      .map((group) => {
        const rows =
          group
            .map((item) => {
              const isLogout =
                item[1] === "Đăng xuất";

              return `
                <button
                  class="more-row"
                  type="button"
                  data-logout="${isLogout}"
                >

                  <span class="more-icon">
                    ${item[0]}
                  </span>

                  <span class="more-label">
                    ${item[1]}
                  </span>

                  <span class="more-arrow">
                    ›
                  </span>

                </button>
              `;
            })
            .join("");

        return `
          <section class="more-group">
            ${rows}
          </section>
        `;
      })
      .join("");
}


/* TAB CON TÀI KHOẢN */

function handleAccountTab(button) {
  const accountTabs =
    document.querySelectorAll(
      ".segment-button"
    );

  accountTabs.forEach((item) => {
    item.classList.remove(
      "active-segment"
    );
  });

  button.classList.add(
    "active-segment"
  );

  const tabName =
    button.dataset.accountTab;

  if (tabName === "payment") {
    showToast(
      "Đang xem tài khoản"
    );
  }

  if (tabName === "saving") {
    showToast(
      "Mục tiết kiệm mô phỏng"
    );
  }

  if (tabName === "credit") {
    showToast(
      "Mục thẻ tín dụng mô phỏng"
    );
  }
}


/* ĐĂNG XUẤT */

function logout() {
  saveScrollPosition();

  bankApp.classList.add("hidden");

  pinScreen.classList.remove("hidden");

  appState.currentScreen =
    "home";

  appState.balanceVisible =
    true;

  balanceElement.textContent =
    formatMoney(FIXED_BALANCE);

  eyeButton.classList.remove(
    "is-hidden"
  );

  Object.keys(
    appState.scrollPositions
  ).forEach((key) => {
    appState.scrollPositions[key] = 0;
  });

  resetPin(true);
}


/* SỰ KIỆN */

pinInput.addEventListener(
  "input",
  handlePinInput
);


document
  .getElementById("pin-main")
  .addEventListener(
    "click",
    (event) => {
      if (
        !event.target.closest("button")
      ) {
        focusPinInput();
      }
    }
  );


document
  .getElementById("pin-boxes")
  .addEventListener(
    "click",
    focusPinInput
  );


document
  .getElementById("forgot-pin-button")
  .addEventListener(
    "click",
    () => {
      showToast(
        "PIN mô phỏng là 123456"
      );
    }
  );


document
  .getElementById("fingerprint-button")
  .addEventListener(
    "click",
    () => {
      showToast(
        "Xác thực vân tay mô phỏng"
      );

      setTimeout(
        openBankApp,
        450
      );
    }
  );


document
  .getElementById("pin-close-button")
  .addEventListener(
    "click",
    () => {
      showToast(
        "Không thể đóng trong bản xem trước"
      );
    }
  );


eyeButton.addEventListener(
  "click",
  toggleBalance
);


navigationItems.forEach((item) => {
  item.addEventListener(
    "click",
    () => {
      switchScreen(
        item.dataset.target
      );
    }
  );
});


document.addEventListener(
  "click",
  (event) => {
    const accountTab =
      event.target.closest(
        ".segment-button"
      );

    if (accountTab) {
      handleAccountTab(accountTab);
      return;
    }

    const logoutButton =
      event.target.closest(
        '[data-logout="true"]'
      );

    if (logoutButton) {
      logout();
      return;
    }

    const demoButton =
      event.target.closest(
        ".demo-action"
      );

    if (demoButton) {
      showToast(
        "Chức năng mô phỏng, số dư không thay đổi"
      );

      return;
    }

    const moreButton =
      event.target.closest(
        ".more-row"
      );

    if (moreButton) {
      showToast(
        "Chức năng mô phỏng"
      );
    }
  }
);


/* KHỞI TẠO */

function initializeApp() {
  renderTransactions();

  renderTransactionGroups();

  renderMorePage();

  updatePinBoxes();

  setTimeout(
    focusPinInput,
    400
  );
}


initializeApp();
/*
  ==========================================================
  PHÁT HIỆN BÀN PHÍM ANDROID
  ==========================================================
  Khi bàn phím mở, thêm class keyboard-open vào body.
  CSS sẽ tự ẩn nút vân tay và thu gọn màn hình nhập PIN.
*/

(function setupKeyboardDetection() {
  let initialViewportHeight =
    window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;

  function updateKeyboardState() {
    const currentHeight =
      window.visualViewport
        ? window.visualViewport.height
        : window.innerHeight;

    const heightDifference =
      initialViewportHeight - currentHeight;

    /*
      Bàn phím điện thoại thường làm viewport thấp đi
      trên 150px.
    */
    const keyboardIsOpen =
      heightDifference > 150;

    document.body.classList.toggle(
      "keyboard-open",
      keyboardIsOpen
    );
  }

  function updateInitialHeight() {
    const currentHeight =
      window.visualViewport
        ? window.visualViewport.height
        : window.innerHeight;

    /*
      Chỉ cập nhật chiều cao gốc khi bàn phím đang đóng.
    */
    if (
      !document.body.classList.contains(
        "keyboard-open"
      )
    ) {
      initialViewportHeight =
        Math.max(
          initialViewportHeight,
          currentHeight
        );
    }

    updateKeyboardState();
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener(
      "resize",
      updateKeyboardState
    );

    window.visualViewport.addEventListener(
      "scroll",
      updateKeyboardState
    );
  }

  window.addEventListener(
    "resize",
    updateKeyboardState
  );

  window.addEventListener(
    "orientationchange",
    () => {
      document.body.classList.remove(
        "keyboard-open"
      );

      setTimeout(() => {
        initialViewportHeight =
          window.visualViewport
            ? window.visualViewport.height
            : window.innerHeight;

        updateKeyboardState();
      }, 400);
    }
  );

  /*
    Khi ô PIN nhận focus, kiểm tra lại sau khi
    bàn phím đã hoàn tất hiệu ứng mở.
  */
  pinInput.addEventListener(
    "focus",
    () => {
      setTimeout(
        updateKeyboardState,
        250
      );

      setTimeout(
        updateKeyboardState,
        500
      );
    }
  );

  pinInput.addEventListener(
    "blur",
    () => {
      setTimeout(() => {
        document.body.classList.remove(
          "keyboard-open"
        );

        updateInitialHeight();
      }, 250);
    }
  );

  updateInitialHeight();
})();