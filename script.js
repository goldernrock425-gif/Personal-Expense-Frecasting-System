/* =========================================================
   FINORA AI
   PERSONAL EXPENSE FORECASTING SYSTEM
========================================================= */

let transactions = [];

let monthlyChart = null;
let categoryChart = null;


/* =========================================================
   DOM HELPERS
========================================================= */

const $ = id => document.getElementById(id);


/* =========================================================
   LOGIN
========================================================= */

$("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const email = $("email").value.trim();
    const password = $("password").value.trim();

    if (!email || !password) {

        alert("Please enter your email and password.");

        return;
    }

    $("loginPage").classList.add("hidden");

    $("dashboardPage").classList.remove("hidden");

    const username =
        email
            .split("@")[0]
            .replace(/[._-]/g, " ");

    const formattedName =
        username
            .split(" ")
            .map(
                word =>
                    word.charAt(0).toUpperCase()
                    + word.slice(1)
            )
            .join(" ");

    $("userName").textContent =
        formattedName || "User";

});


/* =========================================================
   LOGOUT
========================================================= */

$("logoutBtn").addEventListener("click", function() {

    $("dashboardPage").classList.add("hidden");

    $("loginPage").classList.remove("hidden");

    $("password").value = "";

});


/* =========================================================
   NAVIGATION
========================================================= */

document
    .querySelectorAll(".nav-item")
    .forEach(button => {

        button.addEventListener("click", function() {

            const target =
                this.dataset.section;

            document
                .querySelectorAll(".nav-item")
                .forEach(item =>
                    item.classList.remove("active")
                );

            this.classList.add("active");


            document
                .querySelectorAll(".content-section")
                .forEach(section =>
                    section.classList.remove(
                        "active-section"
                    )
                );


            $(target)
                .classList.add("active-section");


            const titles = {

                overview:
                    "Financial Overview",

                expenses:
                    "Expense Transactions",

                forecast:
                    "AI Expense Forecast",

                planning:
                    "Smart Savings Plan"

            };

            $("pageTitle").textContent =
                titles[target];

        });

    });


/* =========================================================
   CSV FILE INPUTS
========================================================= */

$("csvFile")
    .addEventListener(
        "change",
        handleCSV
    );

$("csvFile2")
    .addEventListener(
        "change",
        handleCSV
    );


function handleCSV(event) {

    const file =
        event.target.files[0];

    if (!file) return;


    if (
        !file.name
            .toLowerCase()
            .endsWith(".csv")
    ) {

        alert(
            "Please upload a CSV file."
        );

        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function(event) {

            try {

                const data =
                    parseCSV(
                        event.target.result
                    );


                if (!data.length) {

                    alert(
                        "No valid expense records were found."
                    );

                    return;
                }


                transactions = data;


                processData();


                alert(
                    "✓ Statement imported successfully!\n\n"
                    + transactions.length
                    + " transactions analyzed."
                );

            }

            catch(error) {

                console.error(error);

                alert(
                    "Unable to read this CSV file."
                );

            }

        };


    reader.readAsText(file);

}


/* =========================================================
   CSV PARSER
========================================================= */

function parseCSV(text) {

    const lines =
        text
            .trim()
            .split(/\r?\n/)
            .filter(line => line.trim());


    if (lines.length < 2) {

        return [];

    }


    const headers =
        parseCSVLine(lines[0])
            .map(
                h =>
                    h.trim()
                        .toLowerCase()
            );


    const dateIndex =
        headers.indexOf("date");

    const descriptionIndex =
        headers.indexOf("description");

    const categoryIndex =
        headers.indexOf("category");

    const amountIndex =
        headers.indexOf("amount");


    if (
        dateIndex === -1 ||
        descriptionIndex === -1 ||
        amountIndex === -1
    ) {

        alert(
            "CSV columns required:\n\n"
            + "date, description, category, amount"
        );

        return [];

    }


    const result = [];


    for (
        let i = 1;
        i < lines.length;
        i++
    ) {

        const values =
            parseCSVLine(lines[i]);


        if (
            values.length <
            headers.length
        ) {
            continue;
        }


        const date =
            values[dateIndex].trim();


        const description =
            values[descriptionIndex]
                .trim();


        let category =
            categoryIndex >= 0
                ? values[categoryIndex].trim()
                : "";


        let amount =
            parseFloat(

                values[amountIndex]
                    .replace(
                        /[₹,\s]/g,
                        ""
                    )

            );


        if (isNaN(amount)) {

            continue;

        }


        amount =
            Math.abs(amount);


        if (!category) {

            category =
                detectCategory(
                    description
                );

        }


        result.push({

            date,

            description,

            category,

            amount

        });

    }


    return result;

}


/* =========================================================
   CSV LINE PARSER
========================================================= */

function parseCSVLine(line) {

    const result = [];

    let current = "";

    let quotes = false;


    for (
        let i = 0;
        i < line.length;
        i++
    ) {

        const char = line[i];


        if (char === '"') {

            quotes = !quotes;

        }

        else if (
            char === "," &&
            !quotes
        ) {

            result.push(current);

            current = "";

        }

        else {

            current += char;

        }

    }


    result.push(current);


    return result;

}


/* =========================================================
   AUTOMATIC CATEGORY DETECTION
========================================================= */

function detectCategory(description) {

    const text =
        description.toLowerCase();


    if (
        /swiggy|zomato|restaurant|food|hotel|cafe|dominos|pizza/
            .test(text)
    ) {

        return "Food";

    }


    if (
        /uber|ola|metro|bus|fuel|petrol|transport|rapido/
            .test(text)
    ) {

        return "Transport";

    }


    if (
        /amazon|flipkart|shopping|myntra|ajio/
            .test(text)
    ) {

        return "Shopping";

    }


    if (
        /electricity|water|internet|rent|bill|airtel|jio/
            .test(text)
    ) {

        return "Bills";

    }


    if (
        /pharmacy|hospital|medical|doctor|apollo/
            .test(text)
    ) {

        return "Healthcare";

    }


    if (
        /movie|netflix|spotify|game|entertainment/
            .test(text)
    ) {

        return "Entertainment";

    }


    if (
        /school|college|course|education/
            .test(text)
    ) {

        return "Education";

    }


    return "Other";

}


/* =========================================================
   PROCESS EVERYTHING
========================================================= */

function processData() {

    updateStatistics();

    updateTable();

    updateCharts();

    generateForecast();

    generateInsights();

    generateAlerts();

    updateSavings();

}


/* =========================================================
   INR FORMAT
========================================================= */

function formatINR(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }
    ).format(amount);

}


/* =========================================================
   TOTAL STATISTICS
========================================================= */

function updateStatistics() {

    const total =
        transactions.reduce(
            (sum, transaction) =>
                sum + transaction.amount,
            0
        );


    const monthly =
        getMonthlyData();


    const months =
        Object.keys(monthly);


    const average =
        months.length
            ? total / months.length
            : total;


    $("totalExpense")
        .textContent =
        formatINR(total);


    $("averageExpense")
        .textContent =
        formatINR(average);


    $("expenseChange")
        .textContent =
        transactions.length
        + " transactions analyzed";


    $("donutTotal")
        .textContent =
        formatINR(total);

}


/* =========================================================
   MONTHLY DATA
========================================================= */

function getMonthlyData() {

    const monthly = {};


    transactions.forEach(item => {

        const date =
            new Date(item.date);


        let key;


        if (!isNaN(date.getTime())) {

            key =
                date.getFullYear()
                + "-"
                + String(
                    date.getMonth() + 1
                ).padStart(2, "0");

        }

        else {

            key =
                item.date.substring(
                    0,
                    7
                );

        }


        if (!monthly[key]) {

            monthly[key] = 0;

        }


        monthly[key] +=
            item.amount;

    });


    return monthly;

}


/* =========================================================
   CHARTS
========================================================= */

function updateCharts() {

    const monthly =
        getMonthlyData();


    const labels =
        Object.keys(monthly)
            .sort();


    const values =
        labels.map(
            key => monthly[key]
        );


    if (monthlyChart) {

        monthlyChart.destroy();

    }


    monthlyChart =
        new Chart(
            $("monthlyChart"),
            {

                type: "line",

                data: {

                    labels:
                        labels.map(
                            formatMonth
                        ),

                    datasets: [

                        {

                            label:
                                "Expenses",

                            data:
                                values,

                            borderWidth:
                                3,

                            tension:
                                .4,

                            fill:
                                true,

                            pointRadius:
                                4,

                            pointHoverRadius:
                                7,

                            backgroundColor:
                                "rgba(124,58,237,.10)",

                            borderColor:
                                "#7c3aed",

                            pointBackgroundColor:
                                "#7c3aed"

                        }

                    ]

                },


                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,

                    plugins: {

                        legend: {
                            display: false
                        },

                        tooltip: {

                            callbacks: {

                                label:
                                    context =>
                                        formatINR(
                                            context.raw
                                        )

                            }

                        }

                    },


                    scales: {

                        x: {

                            grid: {
                                display: false
                            },

                            ticks: {

                                color:
                                    "#999aaa",

                                font: {
                                    size: 9
                                }

                            }

                        },


                        y: {

                            grid: {

                                color:
                                    "#f0eff5"

                            },

                            ticks: {

                                color:
                                    "#999aaa",

                                font: {
                                    size: 9
                                },

                                callback:
                                    value =>
                                        "₹"
                                        +
                                        Number(value)
                                            .toLocaleString(
                                                "en-IN"
                                            )

                            }

                        }

                    }

                }

            }
        );


    /* CATEGORY */

    const categories = {};


    transactions.forEach(item => {

        categories[item.category] =
            (
                categories[item.category]
                || 0
            )
            + item.amount;

    });


    const categoryLabels =
        Object.keys(categories);


    const categoryValues =
        categoryLabels.map(
            category =>
                categories[category]
        );


    if (categoryChart) {

        categoryChart.destroy();

    }


    categoryChart =
        new Chart(
            $("categoryChart"),
            {

                type: "doughnut",

                data: {

                    labels:
                        categoryLabels,

                    datasets: [

                        {

                            data:
                                categoryValues,

                            backgroundColor: [

                                "#7c3aed",

                                "#06b6d4",

                                "#ec4899",

                                "#f97316",

                                "#10b981",

                                "#eab308",

                                "#3b82f6",

                                "#8b5cf6"

                            ],

                            borderWidth:
                                0,

                            hoverOffset:
                                7

                        }

                    ]

                },


                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,

                    cutout:
                        "72%",

                    plugins: {

                        legend: {

                            position:
                                "bottom",

                            labels: {

                                padding:
                                    14,

                                boxWidth:
                                    8,

                                boxHeight:
                                    8,

                                font: {
                                    size: 8
                                }

                            }

                        },

                        tooltip: {

                            callbacks: {

                                label:
                                    context =>
                                        context.label
                                        + ": "
                                        +
                                        formatINR(
                                            context.raw
                                        )

                            }

                        }

                    }

                }

            }
        );

}


/* =========================================================
   MONTH FORMAT
========================================================= */

function formatMonth(key) {

    const parts =
        key.split("-");


    if (parts.length !== 2) {

        return key;

    }


    const date =
        new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            1
        );


    return date.toLocaleString(
        "en-IN",
        {
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================================
   FORECAST
========================================================= */

function generateForecast() {

    const monthly =
        getMonthlyData();


    const months =
        Object.keys(monthly)
            .sort();


    if (!months.length) {

        return;

    }


    const values =
        months.map(
            month =>
                monthly[month]
        );


    let prediction;


    if (values.length === 1) {

        prediction =
            values[0];

    }

    else {

        const average =
            values.reduce(
                (a,b) => a + b,
                0
            )
            / values.length;


        const latest =
            values[
                values.length - 1
            ];


        const previous =
            values[
                values.length - 2
            ];


        const trend =
            latest - previous;


        prediction =
            (
                average * .65
            )
            +
            (
                (latest + trend)
                * .35
            );

    }


    prediction =
        Math.max(
            0,
            prediction
        );


    const average =
        values.reduce(
            (a,b) => a + b,
            0
        )
        / values.length;


    const latest =
        values[
            values.length - 1
        ];


    let change =
        (
            (prediction - latest)
            / latest
        )
        * 100;


    if (!isFinite(change)) {

        change = 0;

    }


    let trend;


    if (change > 3) {

        trend = "Increasing";

    }

    else if (change < -3) {

        trend = "Decreasing";

    }

    else {

        trend = "Stable";

    }


    const recommendedBudget =
        prediction * 1.10;


    $("nextMonth")
        .textContent =
        formatINR(prediction);


    $("heroForecast")
        .textContent =
        formatINR(prediction);


    $("forecastBig")
        .textContent =
        formatINR(prediction);


    $("forecastAverage")
        .textContent =
        formatINR(average);


    $("forecastTrend")
        .textContent =
        trend;


    $("forecastChange")
        .textContent =
        (
            change >= 0
                ? "+"
                : ""
        )
        +
        change.toFixed(1)
        +
        "%";


    $("recommendedBudget")
        .textContent =
        formatINR(
            recommendedBudget
        );


    $("forecastMessage")
        .textContent =
        trend
        + " spending trend";


    const nextMonthDate =
        new Date();


    nextMonthDate.setMonth(
        nextMonthDate.getMonth()
        + 1
    );


    $("forecastPeriod")
        .textContent =
        "Estimated spending for "
        +
        nextMonthDate.toLocaleString(
            "en-IN",
            {
                month: "long",
                year: "numeric"
            }
        );

}


/* =========================================================
   TRANSACTION TABLE
========================================================= */

function updateTable() {

    const table =
        $("expenseTable");


    table.innerHTML = "";


    const sorted =
        transactions
            .slice()
            .sort(
                (a,b) =>
                    new Date(b.date)
                    -
                    new Date(a.date)
            );


    sorted.forEach(item => {

        const row =
            document.createElement(
                "tr"
            );


        row.innerHTML = `

            <td>
                ${escapeHTML(item.date)}
            </td>

            <td>
                ${escapeHTML(item.description)}
            </td>

            <td>

                <span class="category">

                    ${escapeHTML(
                        item.category
                    )}

                </span>

            </td>

            <td class="amount">

                ${formatINR(
                    item.amount
                )}

            </td>

        `;


        table.appendChild(row);

    });


    $("transactionCount")
        .textContent =
        transactions.length
        + " transactions";

}


/* =========================================================
   SMART INSIGHTS
========================================================= */

function generateInsights() {

    const container =
        $("insights");


    container.innerHTML = "";


    if (!transactions.length) {

        return;

    }


    const categories = {};


    transactions.forEach(item => {

        categories[item.category] =
            (
                categories[item.category]
                || 0
            )
            + item.amount;

    });


    const sorted =
        Object.entries(categories)
            .sort(
                (a,b) =>
                    b[1] - a[1]
            );


    const total =
        transactions.reduce(
            (sum,item) =>
                sum + item.amount,
            0
        );


    const top =
        sorted[0];


    const percentage =
        (
            top[1] / total
        )
        * 100;


    addInsight(
        "Your highest spending category is "
        +
        "<strong>"
        +
        escapeHTML(top[0])
        +
        "</strong>, representing "
        +
        percentage.toFixed(1)
        +
        "% of your total expenses."
    );


    if (sorted.length > 1) {

        addInsight(

            "<strong>"
            +
            escapeHTML(
                sorted[1][0]
            )
            +
            "</strong> is your second-largest category at "
            +
            formatINR(
                sorted[1][1]
            )
            +
            "."

        );

    }


    addInsight(

        "Finora analyzed "
        +
        "<strong>"
        +
        transactions.length
        +
        "</strong> transactions from your statement."

    );

}


function addInsight(text) {

    const div =
        document.createElement(
            "div"
        );


    div.className =
        "insight";


    div.innerHTML =
        "✦ " + text;


    $("insights")
        .appendChild(div);

}


/* =========================================================
   SPENDING ALERTS
========================================================= */

function generateAlerts() {

    const container =
        $("alerts");


    container.innerHTML = "";


    const categories = {};


    transactions.forEach(item => {

        categories[item.category] =
            (
                categories[item.category]
                || 0
            )
            + item.amount;

    });


    const total =
        transactions.reduce(
            (sum,item) =>
                sum + item.amount,
            0
        );


    let count = 0;


    Object.entries(categories)
        .forEach(
            ([category, amount]) => {

                const percentage =
                    (
                        amount / total
                    )
                    * 100;


                if (percentage >= 30) {

                    addAlert(

                        "<strong>"
                        +
                        escapeHTML(category)
                        +
                        "</strong> accounts for "
                        +
                        percentage.toFixed(1)
                        +
                        "% of your expenses."

                    );


                    count++;

                }

            }
        );


    if (!count) {

        container.innerHTML = `

            <div class="insight">

                ✓

                No major category
                overspending detected.

            </div>

        `;

    }

}


function addAlert(text) {

    const div =
        document.createElement(
            "div"
        );


    div.className =
        "alert";


    div.innerHTML =
        "⚠ " + text;


    $("alerts")
        .appendChild(div);

}


/* =========================================================
   SAVINGS PLAN
========================================================= */

function updateSavings() {

    const monthly =
        getMonthlyData();


    const values =
        Object.values(monthly);


    if (!values.length) {

        return;

    }


    const average =
        values.reduce(
            (a,b) =>
                a + b,
            0
        )
        / values.length;


    const latest =
        values[
            values.length - 1
        ];


    let prediction;


    if (values.length === 1) {

        prediction =
            latest;

    }

    else {

        const previous =
            values[
                values.length - 2
            ];


        const trend =
            latest - previous;


        prediction =
            (
                average * .65
            )
            +
            (
                (latest + trend)
                * .35
            );

    }


    prediction =
        Math.max(
            0,
            prediction
        );


    const saving =
        prediction * .20;


    const budget =
        prediction + saving;


    $("savings")
        .textContent =
        formatINR(saving);


    $("savingExpense")
        .textContent =
        formatINR(prediction);


    $("savingAmount")
        .textContent =
        formatINR(saving);


    $("savingBudget")
        .textContent =
        formatINR(budget);

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}