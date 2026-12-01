// Jason Schmitz - Recipe scaling and grocery lists

let multiplier = 1;
const selectedIngredients = new Map();
const ingredientRows = [];
const groceryList = document.querySelector("#groceryList");
const groceryForm = document.querySelector("#groceryForm");
const message = document.querySelector("#message");
const groceryCount = document.querySelector("#groceryCount");
const doubleButton = document.querySelector("#doubleBtn");
const tripleButton = document.querySelector("#tripleBtn");
const clearListButton = document.querySelector("#clearListBtn");
const printListButton = document.querySelector("#printListBtn");
const sizeMessage = document.querySelector("#sizeMessage");

function formatQuantity(number) {
	const whole = Math.floor(number);
	const part = number - whole;
	let fraction = "";

	if (Math.abs(part - 1 / 3) < 0.01) {
		fraction = "1/3";
	} else if (Math.abs(part - 2 / 3) < 0.01) {
		fraction = "2/3";
	} else {
		const eighths = Math.round(part * 8);
		if (Math.abs(part * 8 - eighths) > 0.01) {
			return `${Number(number.toFixed(2))}`;
		}
		const fractions = ["", "1/8", "1/4", "3/8", "1/2", "5/8", "3/4", "7/8"];
		if (eighths === 8) return `${whole + 1}`;
		fraction = fractions[eighths];
	}
	if (!fraction) return `${whole}`;
	return whole === 0 ? fraction : `${whole} ${fraction}`;
}

function ingredientText(ingredient) {
	if (ingredient.quantity === "") return ingredient.text;
	const amount = formatQuantity(ingredient.quantity * multiplier);
	if (ingredient.maximum !== undefined) {
		const maximum = formatQuantity(ingredient.maximum * multiplier);
		return `${amount}–${maximum} ${ingredient.text}`;
	}
	return `${amount} ${ingredient.text}`;
}

function updateGroceryCount() {
	const count = groceryList.children.length;
	groceryCount.textContent = count === 0
		? "Your grocery list is empty."
		: `${count} ${count === 1 ? "item" : "items"} on your grocery list`;
	clearListButton.disabled = count === 0;
	printListButton.disabled = count === 0;
}

function updateAddButton(index, selected) {
	const button = ingredientRows[index].querySelector("button");
	button.textContent = selected ? "Added ✓" : "Add";
	button.classList.toggle("selected", selected);
	button.setAttribute("aria-pressed", String(selected));
	button.setAttribute("aria-label", `${selected ? "Remove" : "Add"} ${ingredientText(ingredients[index])} ${selected ? "from" : "to"} grocery list`);
}

function addGroceryItem(text, ingredientIndex = null) {
	const listItem = document.createElement("li");
	const span = document.createElement("span");
	const removeButton = document.createElement("button");
	span.textContent = text;
	removeButton.textContent = "Remove";
	removeButton.type = "button";
	removeButton.className = "removeBtn";
	removeButton.setAttribute("aria-label", `Remove ${text}`);
	if (ingredientIndex !== null) listItem.dataset.ingredientIndex = ingredientIndex;
	listItem.append(span, removeButton);
	groceryList.appendChild(listItem);
	updateGroceryCount();
	return listItem;
}

function removeGroceryItem(listItem) {
	if (listItem.dataset.ingredientIndex !== undefined) {
		const index = Number(listItem.dataset.ingredientIndex);
		selectedIngredients.delete(index);
		updateAddButton(index, false);
	}
	listItem.remove();
	updateGroceryCount();
}

function toggleIngredient(index) {
	if (selectedIngredients.has(index)) {
		removeGroceryItem(selectedIngredients.get(index));
	} else {
		const listItem = addGroceryItem(ingredientText(ingredients[index]), index);
		selectedIngredients.set(index, listItem);
		updateAddButton(index, true);
	}
}

ingredients.forEach((ingredient, index) => {
	const listItem = document.createElement("li");
	const span = document.createElement("span");
	const addButton = document.createElement("button");
	span.textContent = ingredientText(ingredient);
	addButton.type = "button";
	addButton.className = "addBtn";
	addButton.dataset.ingredientIndex = index;
	listItem.append(span, addButton);
	document.getElementById(ingredient.list).appendChild(listItem);
	ingredientRows.push(listItem);
	updateAddButton(index, false);
});

function updateIngredients() {
	ingredients.forEach((ingredient, index) => {
		const text = ingredientText(ingredient);
		ingredientRows[index].querySelector("span").textContent = text;
		updateAddButton(index, selectedIngredients.has(index));
		const groceryItem = selectedIngredients.get(index);
		if (groceryItem) {
			groceryItem.querySelector("span").textContent = text;
			groceryItem.querySelector("button").setAttribute("aria-label", `Remove ${text}`);
		}
	});
	for (const [button, size] of [[doubleButton, 2], [tripleButton, 3]]) {
		button.classList.toggle("selected", multiplier === size);
		button.setAttribute("aria-pressed", String(multiplier === size));
	}
	const size = multiplier === 1 ? "Original" : `${multiplier}x`;
	sizeMessage.textContent = `Recipe size: ${size}`;
}

for (const list of document.querySelectorAll(".ingredientList")) {
	list.addEventListener("click", (event) => {
		const button = event.target.closest(".addBtn");
		if (button && list.contains(button)) toggleIngredient(Number(button.dataset.ingredientIndex));
	});
}

doubleButton.addEventListener("click", () => {
	multiplier = multiplier === 2 ? 1 : 2;
	updateIngredients();
});
tripleButton.addEventListener("click", () => {
	multiplier = multiplier === 3 ? 1 : 3;
	updateIngredients();
});

groceryForm.addEventListener("submit", (event) => {
	event.preventDefault();
	const item = groceryForm.elements.extraItem.value.trim();
	const quantity = groceryForm.elements.quantity.value.trim();
	if (!item || !quantity) {
		message.textContent = "Enter an item and quantity.";
		groceryForm.elements[item ? "quantity" : "extraItem"].focus();
		return;
	}
	addGroceryItem(`${quantity} ${item}`);
	groceryForm.reset();
	message.textContent = "";
	groceryForm.elements.extraItem.focus();
});

groceryList.addEventListener("click", (event) => {
	const button = event.target.closest(".removeBtn");
	if (button && groceryList.contains(button)) removeGroceryItem(button.parentElement);
});

clearListButton.addEventListener("click", () => {
	for (const index of selectedIngredients.keys()) updateAddButton(index, false);
	selectedIngredients.clear();
	groceryList.replaceChildren();
	updateGroceryCount();
});

printListButton.addEventListener("click", () => window.print());
