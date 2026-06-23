const API_ROOT = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const form = document.querySelector("#converter-form");
const amountInput = document.querySelector("#amount");
const fromSelect = document.querySelector("#from-currency");
const toSelect = document.querySelector("#to-currency");
const fromFlag = document.querySelector("#from-flag");
const toFlag = document.querySelector("#to-flag");
const swapBtn = document.querySelector("#swap-btn");
const rateText = document.querySelector("#rate-text");
const resultText = document.querySelector("#result-text");
const updatedText = document.querySelector("#updated-text");
const submitBtn = document.querySelector(".primary-btn");
const quickAmountButtons = document.querySelectorAll("[data-amount]");

const currencyFormatter = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 4
});

function formatMoney(value, currency) {
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
            maximumFractionDigits: value >= 100 ? 2 : 4
        }).format(value);
    } catch {
        return `${currencyFormatter.format(value)} ${currency}`;
    }
}

function setFlag(select, image) {
    const countryCode = countryList[select.value] || "US";
    image.src = `https://flagcdn.com/48x36/${countryCode.toLowerCase()}.png`;
}

function fillCurrencyOptions() {
    Object.keys(countryList).sort().forEach((currencyCode) => {
        const fromOption = new Option(currencyCode, currencyCode);
        const toOption = new Option(currencyCode, currencyCode);

        fromSelect.add(fromOption);
        toSelect.add(toOption);
    });

    fromSelect.value = "USD";
    toSelect.value = "INR";

    setFlag(fromSelect, fromFlag);
    setFlag(toSelect, toFlag);
}

function showError(message) {
    rateText.textContent = message;
    rateText.classList.add("error");
    resultText.textContent = "--";
    updatedText.textContent = "Please try again in a moment.";
}

async function getExchangeRate() {
    const fromCurrency = fromSelect.value.toLowerCase();
    const toCurrency = toSelect.value.toLowerCase();
    const amount = Number(amountInput.value);

    rateText.classList.remove("error");

    if (!Number.isFinite(amount) || amount <= 0) {
        showError("Enter an amount greater than 0.");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Loading...";
    rateText.textContent = "Getting the latest rate...";
    resultText.textContent = "--";

    try {
        const response = await fetch(`${API_ROOT}/${fromCurrency}.json`);

        if (!response.ok) {
            throw new Error("Rate request failed");
        }

        const data = await response.json();
        const rate = data[fromCurrency][toCurrency];

        if (!rate) {
            throw new Error("Rate not available");
        }

        const convertedAmount = amount * rate;
        const fromCode = fromSelect.value;
        const toCode = toSelect.value;

        rateText.textContent = `1 ${fromCode} = ${currencyFormatter.format(rate)} ${toCode}`;
        resultText.textContent = `${formatMoney(amount, fromCode)} = ${formatMoney(convertedAmount, toCode)}`;
        updatedText.textContent = data.date ? `Rate date: ${data.date}` : "Rate date unavailable";
    } catch {
        showError("Could not load the exchange rate.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Get Exchange Rate";
    }
}

fromSelect.addEventListener("change", () => {
    setFlag(fromSelect, fromFlag);
});

toSelect.addEventListener("change", () => {
    setFlag(toSelect, toFlag);
});

swapBtn.addEventListener("click", () => {
    const oldFrom = fromSelect.value;

    fromSelect.value = toSelect.value;
    toSelect.value = oldFrom;

    setFlag(fromSelect, fromFlag);
    setFlag(toSelect, toFlag);

    getExchangeRate();
});

quickAmountButtons.forEach((button) => {
    button.addEventListener("click", () => {
        amountInput.value = button.dataset.amount;
        getExchangeRate();
    });
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    getExchangeRate();
});

fillCurrencyOptions();
getExchangeRate();