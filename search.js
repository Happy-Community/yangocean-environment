document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("siteSearch");
    const status = document.getElementById("searchStatus");
    const resultsBox = document.getElementById("searchResults");
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    let pagefind;
    let timer;

    input.addEventListener("input", () => {
        clearTimeout(timer);
        const query = input.value.trim();
        if (!query) {
            resultsBox.replaceChildren();
            status.textContent = "Enter a word or phrase to begin searching.";
            return;
        }
        timer = setTimeout(() => search(query), 250);
    });

    async function search(query) {
        status.textContent = "Searching...";
        resultsBox.replaceChildren();

        try {
            if (!pagefind) {
                pagefind = await import("/pagefind/pagefind.js");
            }
            const response = await pagefind.search(query);
            if (!response.results.length) {
                status.textContent = "No results found. Try another keyword.";
                return;
            }

            status.textContent = `${response.results.length} results found.`;
            const items = await Promise.all(
                response.results.slice(0, 20).map(result => result.data())
            );

            for (const item of items) {
                const article = document.createElement("article");
                article.className = "search-result";

                const heading = document.createElement("h2");
                const link = document.createElement("a");
                link.href = item.url;
                link.textContent = item.meta?.title || item.url;
                heading.appendChild(link);

                const excerpt = document.createElement("p");
                excerpt.textContent = item.plain_excerpt || "";

                article.append(heading, excerpt);
                resultsBox.appendChild(article);
            }
        } catch (error) {
            console.error("Yangocean search error:", error);
            status.textContent = "Search is temporarily unavailable. Please try again later.";
        }
    }
});
