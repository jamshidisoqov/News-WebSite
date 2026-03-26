const API_KEY = "0ea2bdb2e0714ed0a010339f866ae4b0";
const url = "https://newsapi.org/v2/everything?q=";

/** Set to false to use NewsAPI.org (requires network and valid key). */
const USE_FAKE_NEWS_DATA = true;

let fakeNewsCache = null;

async function loadFakeNewsData() {
    if (!fakeNewsCache) {
        const res = await fetch("./fake-news.json");
        fakeNewsCache = await res.json();
    }
    return fakeNewsCache;
}

function getFakeArticlesForQuery(data, query) {
    const q = query.trim().toLowerCase();
    const bucket = data[q];
    if (Array.isArray(bucket) && bucket.length) {
        return bucket;
    }
    const all = Object.values(data).flat();
    const matches = all.filter(
        (a) =>
            (a.title && a.title.toLowerCase().includes(q)) ||
            (a.description && a.description.toLowerCase().includes(q))
    );
    if (matches.length) {
        return matches;
    }
    return data.technology && data.technology.length ? data.technology : all;
}

window.addEventListener("load", () => fetchNews("technology"));

async function fetchNews(query) {
    if (USE_FAKE_NEWS_DATA) {
        const data = await loadFakeNewsData();
        const articles = getFakeArticlesForQuery(data, query);
        bindData(articles);
        return;
    }

    const res = await fetch(`${url}${query}&apiKey=${API_KEY}`);
    const data = await res.json();
    bindData(data.articles);
}

function bindData(articles) {
    const cardsContainer = document.getElementById("cardscontainer");
    const newsCardTemplate = document.getElementById("template-news-card");

    cardsContainer.innerHTML = "";

    articles.forEach((article) => {
        if (!article.urlToImage) return;

        const cardClone = newsCardTemplate.content.cloneNode(true);
        fillDataInCard(cardClone, article);
        cardsContainer.appendChild(cardClone);
    })
}

function fillDataInCard(cardClone, article) {
    const newsImg = cardClone.querySelector("#news-img");
    const newsTitle = cardClone.querySelector("#news-title");
    const newsSource = cardClone.querySelector("#news-source");
    const newsDesc = cardClone.querySelector("#news-desc");

    newsImg.src = article.urlToImage;
    newsTitle.innerHTML = `${article.title.slice(0, 60)}...`;
    newsDesc.innerHTML = `${article.description.slice(0, 150)}...`;

    const date = new Date(article.publishedAt).toLocaleString("en-US", { timeZone: "Asia/Jakarta" })

    newsSource.innerHTML = `${article.source.name} · ${date}`;

    cardClone.firstElementChild.addEventListener("click", () => {
        window.open(article.url, "_blank");
    })
}

let curSelectedNav = null;
function onNavItemClick(id) {
    fetchNews(id);
    const navItem = document.getElementById(id);
    curSelectedNav?.classList.remove("active");
    curSelectedNav = navItem;
    curSelectedNav.classList.add("active");
}

const searchButton = document.getElementById("search-button");
const searchText = document.getElementById("search-text");

searchButton.addEventListener("click", () => {
    const query = searchText.value;
    if (!query) return;
    fetchNews(query);
    curSelectedNav?.classList.remove("active");
    curSelectedNav = null;
})