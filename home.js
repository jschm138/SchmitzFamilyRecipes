// Jason Schmitz - Recipe search

const searchInput = document.querySelector("#searchRecipes");
const searchResult = document.querySelector("#searchResult");
const sections = [...document.querySelectorAll("main > section")]
	.filter(section => section.querySelector(".recipeCards"));

function searchRecipes() {
	const terms = searchInput.value.toLocaleLowerCase().trim()
		.split(/\s+/).filter(Boolean);
	let count = 0;

	for (const section of sections) {
		let sectionCount = 0;

		for (const card of section.querySelectorAll(".recipeCard")) {
			const title = card.querySelector("h3").textContent
				.toLocaleLowerCase();
			card.hidden = !terms.every(term => title.includes(term));

			if (!card.hidden) sectionCount++;
		}

		section.hidden = sectionCount === 0;
		count += sectionCount;
	}

	searchResult.textContent = count === 0
		? "No recipes found.  Try another recipe title or keyword."
		: `${count} ${count === 1 ? "recipe" : "recipes"} to explore`;
}

searchInput.addEventListener("input", searchRecipes);
