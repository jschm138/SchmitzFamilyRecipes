// Jason Schmitz - Recipe search

const searchInput = document.querySelector("#searchRecipes");
const searchResult = document.querySelector("#searchResult");
const sections = [...document.querySelectorAll("main > section")]
	.filter(section => section.querySelector(".recipeCards"));

function searchRecipes() {
	const terms = searchInput.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
	let count = 0;
	for (const section of sections) {
		let sectionCount = 0;
		for (const card of section.querySelectorAll(".recipeCard")) {
			const text = `${card.textContent} ${card.dataset.ingredients} ${section.querySelector("h2").textContent}`.toLocaleLowerCase();
			card.hidden = !terms.every(term => text.includes(term));
			if (!card.hidden) sectionCount++;
		}
		section.hidden = sectionCount === 0;
		count += sectionCount;
	}
	searchResult.textContent = count === 0
		? "No recipes found.  Try another ingredient or recipe name."
		: `${count} ${count === 1 ? "recipe" : "recipes"} to explore`;
}

searchInput.addEventListener("input", searchRecipes);
