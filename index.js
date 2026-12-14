const STORAGE_KEY = "kakeiboEntries";

const form = document.getElementById("entry-form");
const entriesList = document.getElementById("entries-list");
const balanceOutput = document.getElementById("balance-output");
const appMessage = document.getElementById("app-message");
const submitButton = form?.querySelector('button[type="submit"]');

if (
  !(form instanceof HTMLFormElement) ||
  !(entriesList instanceof HTMLTableSectionElement) ||
  !(balanceOutput instanceof HTMLOutputElement) ||
  !(appMessage instanceof HTMLElement) ||
  !(submitButton instanceof HTMLButtonElement)
) {
  throw new Error("家計簿の画面要素が見つかりません。index.htmlを確認してください。");
}

function isEntry(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof value.date === "string" &&
    value.date.length > 0 &&
    typeof value.item === "string" &&
    value.item.trim().length > 0 &&
    (value.type === "income" || value.type === "expense") &&
    Number.isSafeInteger(value.amount) &&
    value.amount > 0
  );
}

function loadEntries() {
  const savedEntries = window.localStorage.getItem(STORAGE_KEY);
  if (savedEntries === null) {
    return [];
  }

  const parsedEntries = JSON.parse(savedEntries);
  if (!Array.isArray(parsedEntries) || !parsedEntries.every(isEntry)) {
    throw new Error("保存データの形式が正しくありません。");
  }
  return parsedEntries;
}

function showMessage(message, isError = false) {
  appMessage.textContent = message;
  appMessage.classList.toggle("is-error", isError);
}

function formatYen(amount) {
  return `${amount.toLocaleString("ja-JP")}円`;
}

function renderEntries() {
  entriesList.replaceChildren();

  if (entries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "データはまだ登録されていません。";
    row.append(cell);
    entriesList.append(row);
  } else {
    for (const entry of entries) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("td");
      const itemCell = document.createElement("td");
      const typeCell = document.createElement("td");
      const amountCell = document.createElement("td");

      dateCell.textContent = entry.date;
      itemCell.textContent = entry.item;
      typeCell.textContent = entry.type === "income" ? "収入" : "支出";
      amountCell.textContent = formatYen(entry.amount);

      row.append(dateCell, itemCell, typeCell, amountCell);
      entriesList.append(row);
    }
  }

  const balance = entries.reduce(
    (total, entry) =>
      total + (entry.type === "income" ? entry.amount : -entry.amount),
    0,
  );
  balanceOutput.textContent = formatYen(balance);
}

let entries;
try {
  entries = loadEntries();
  renderEntries();
} catch (error) {
  console.error("家計簿データを読み込めませんでした。", error);
  showMessage(
    "保存データを読み込めませんでした。データは変更していません。ブラウザーの保存領域を確認してください。",
    true,
  );
  submitButton.disabled = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const date = String(formData.get("date") ?? "");
  const item = String(formData.get("item") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const amount = Number(formData.get("amount"));

  const newEntry = { date, item, type, amount };
  if (!isEntry(newEntry)) {
    showMessage("日付、品目、収支区分、金額を正しく入力してください。", true);
    return;
  }

  const updatedEntries = [...entries, newEntry];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
    showMessage("データを保存できませんでした。入力内容を確認して再度お試しください。", true);
    return;
  }

  entries = updatedEntries;
  renderEntries();
  form.reset();
  showMessage("データを登録しました。");
});
