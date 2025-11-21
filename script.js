document.getElementById("searchBtn").addEventListener("click", () => {
    const org = document.getElementById("orgInput").value.trim();
    if (!org) return;

    fetchRepos(org);
});

async function fetchRepos(org) {
    const errorMsg = document.getElementById("errorMsg");
    const count = document.getElementById("count");
    const tableWrapper = document.querySelector(".table-wrapper");
    const tbody = document.querySelector("#repoTable tbody");

    errorMsg.classList.add("hidden");
    count.classList.add("hidden");
    tableWrapper.classList.add("hidden");
    tbody.innerHTML = "";

    let page = 1;
    let allRepos = [];

    try {
        while (true) {
            const res = await fetch(
                `https://api.github.com/orgs/${org}/repos?per_page=100&page=${page}`
            );

            if (res.status === 404) {
                errorMsg.textContent = `Organization "${org}" not found.`;
                errorMsg.classList.remove("hidden");
                return;
            }

            if (!res.ok) throw new Error("GitHub API failed");

            const data = await res.json();
            if (data.length === 0) break;

            allRepos.push(...data);

            if (data.length < 100) break;
            page++;
        }

        if (allRepos.length === 0) {
            errorMsg.textContent = `No repositories found for "${org}".`;
            errorMsg.classList.remove("hidden");
            return;
        }

        count.textContent = `Showing ${allRepos.length} repositories for "${org}"`;
        count.classList.remove("hidden");

        allRepos.forEach(repo => {
            const row = `
                <tr>
                    <td><a href="${repo.html_url}" target="_blank" style="color:#58a6ff">${repo.name}</a></td>
                    <td>${repo.language ?? ""}</td>
                    <td>${repo.stargazers_count}</td>
                    <td>${repo.forks_count}</td>
                    <td>${repo.open_issues_count}</td>
                    <td>${repo.archived ? "Yes" : "No"}</td>
                    <td>${repo.pushed_at ? repo.pushed_at.slice(0, 10) : ""}</td>
                </tr>
            `;
            tbody.insertAdjacentHTML("beforeend", row);
        });

        tableWrapper.classList.remove("hidden");

    } catch (err) {
        errorMsg.textContent = "Network error! Try again.";
        errorMsg.classList.remove("hidden");
    }
}
