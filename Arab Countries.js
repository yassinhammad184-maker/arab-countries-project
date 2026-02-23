const arabCountries = [
"Algeria","Bahrain","Comoros","Djibouti","Egypt","Iraq","Jordan",
"Kuwait","Lebanon","Libya","Mauritania","Morocco","Oman",
"Palestine","Qatar","Saudi Arabia","Somalia","Sudan",
"Syria","Tunisia","United Arab Emirates","Yemen"
];

const searchInput = document.getElementById("searchInput");
const countryCard = document.getElementById("countryCard");
const chartsSection = document.getElementById("chartsSection");

let populationChart = null;
let currencyChart = null;

searchInput.addEventListener("input", () => {

    const value = searchInput.value.trim().toLowerCase();

    if(value.length < 3){
        countryCard.classList.add("hidden");
        chartsSection.classList.add("hidden");
        return;
    }

    const matchedCountry = arabCountries.find(country =>
        country.toLowerCase() === value
    );

    if(matchedCountry){
        fetchCountryData(matchedCountry);
    }
});

async function fetchCountryData(country){

    try{

        const response = await fetch(`https://restcountries.com/v3.1/name/${country}?fullText=true`);
        const data = await response.json();
        const c = data[0];

        const name = c.name.common;
        const capital = c.capital ? c.capital[0] : "N/A";
        const population = c.population;
        const flag = c.flags.png;

        const currencyCode = Object.keys(c.currencies)[0];
        const currencyName = c.currencies[currencyCode].name;

        document.getElementById("countryName").textContent = name;
        document.getElementById("capital").textContent = capital;
        document.getElementById("population").textContent = population.toLocaleString();
        document.getElementById("currency").textContent = `${currencyName} (${currencyCode})`;
        document.getElementById("flag").src = flag;

        const exchangeResponse = await fetch("https://open.er-api.com/v6/latest/USD");
        const exchangeData = await exchangeResponse.json();
        const rate = exchangeData.rates[currencyCode];

        document.getElementById("exchange").textContent = rate ? rate : "Not Available";

        createPopulationChart(name, population);

        if(rate){
            createCurrencyChart(currencyCode, rate);
        }

        countryCard.classList.remove("hidden");
        chartsSection.classList.remove("hidden");

    }catch(error){
        console.error(error);
    }
}

function createPopulationChart(country, population){

    if(populationChart){
        populationChart.destroy();
    }

    populationChart = new Chart(document.getElementById("populationChart"), {
        type: "bar",
        data: {
            labels: [country],
            datasets: [{
                label: "Population",
                data: [population]
            }]
        }
    });
}

function createCurrencyChart(currency, rate){

    if(currencyChart){
        currencyChart.destroy();
    }

    currencyChart = new Chart(document.getElementById("currencyChart"), {
        type: "line",
        data: {
            labels: ["USD"],
            datasets: [{
                label: `${currency} per USD`,
                data: [rate]
            }]
        }
    });
}