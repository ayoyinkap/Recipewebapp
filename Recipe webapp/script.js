class RecipeManager {
    constructor() {
        this.recipes = this.loadRecipes();
        this.currentSection = 'add-recipe';
        this.init();
    }

    init() {
        this.showSection(this.currentSection);
        this.updateStats();
        this.displayRecipes();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('recipe-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRecipe();
        });

        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchRecipes();
            }
        });
    }

    showSection(sectionId) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        document.getElementById(sectionId).classList.add('active');
        this.currentSection = sectionId;

        document.querySelectorAll('.sidebar .btn').forEach(btn => {
            btn.classList.remove('active');
        });

        if (sectionId === 'view-recipes') {
            this.displayRecipes();
        }
    }

    addIngredientField() {
        const container = document.getElementById('ingredients-container');
        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.innerHTML = `
            <input type="text" placeholder="Name" class="ingredient-name" required>
            <input type="number" placeholder="Quantity" class="ingredient-quantity" step="0.1" required>
            <input type="text" placeholder="Unit" class="ingredient-unit" required>
            <button type="button" class="btn btn-danger btn-sm" onclick="removeIngredient(this)">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(row);
    }

    removeIngredient(button) {
        const container = document.getElementById('ingredients-container');
        if (container.children.length > 1) {
            button.parentElement.remove();
        } else {
            alert('At least one ingredient is required');
        }
    }

    addInstructionField() {
        const container = document.getElementById('instructions-container');
        const rowCount = container.children.length + 1;
        const row = document.createElement('div');
        row.className = 'instruction-row';
        row.innerHTML = `
            <textarea placeholder="Step ${rowCount}" class="instruction" required></textarea>
            <button type="button" class="btn btn-danger btn-sm" onclick="removeInstruction(this)">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(row);
    }

    removeInstruction(button) {
        const container = document.getElementById('instructions-container');
        if (container.children.length > 1) {
            button.parentElement.remove();
        } else {
            alert('At least one instruction is required');
        }
    }

    saveRecipe() {
        const name = document.getElementById('recipe-name').value.trim();
        const prepTime = parseInt(document.getElementById('prep-time').value);
        const servings = parseInt(document.getElementById('servings').value);

        const ingredients = [];
        document.querySelectorAll('.ingredient-row').forEach(row => {
            const ingName = row.querySelector('.ingredient-name').value.trim();
            const quantity = parseFloat(row.querySelector('.ingredient-quantity').value);
            const unit = row.querySelector('.ingredient-unit').value.trim();
            if (ingName && !isNaN(quantity) && unit) {
                ingredients.push({ name: ingName, quantity, unit });
            }
        });

        const instructions = [];
        document.querySelectorAll('.instruction-row').forEach(row => {
            const instruction = row.querySelector('.instruction').value.trim();
            if (instruction) {
                instructions.push(instruction);
            }
        });

        if (!name || ingredients.length === 0 || instructions.length === 0) {
            alert('Please fill in all required fields');
            return;
        }

        if (isNaN(prepTime) || isNaN(servings) || prepTime <= 0 || servings <= 0) {
            alert('Please enter valid prep time and servings.');
            return;
        }

        const recipe = {
            id: Date.now().toString(),
            name,
            prepTime,
            servings,
            ingredients,
            instructions,
            createdAt: new Date().toISOString()
        };

        this.recipes.push(recipe);
        this.saveRecipes();
        this.resetForm();
        alert(`Recipe "${name}" saved successfully!`);
        this.updateStats();
        this.showSection('view-recipes');
    }

    resetForm() {
        document.getElementById('recipe-form').reset();

        document.getElementById('ingredients-container').innerHTML = `
            <div class="ingredient-row">
                <input type="text" placeholder="Name" class="ingredient-name" required>
                <input type="number" placeholder="Quantity" class="ingredient-quantity" step="0.1" required>
                <input type="text" placeholder="Unit" class="ingredient-unit" required>
                <button type="button" class="btn btn-danger btn-sm" onclick="removeIngredient(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        document.getElementById('instructions-container').innerHTML = `
            <div class="instruction-row">
                <textarea placeholder="Step 1" class="instruction" required></textarea>
                <button type="button" class="btn btn-danger btn-sm" onclick="removeInstruction(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }

    displayRecipes() {
        const container = document.getElementById('recipes-list');

        if (this.recipes.length === 0) {
            container.innerHTML = `
                <div class="no-recipes">
                    <i class="fas fa-book-open" style="font-size: 3rem; color: #6c757d; margin-bottom: 20px;"></i>
                    <h3>No Recipes Yet</h3>
                    <p>Start by adding your first recipe!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.recipes.map(recipe => `
            <div class="recipe-card" onclick="showRecipeDetail('${recipe.id}')">
                <h3>${recipe.name}</h3>
                <div class="recipe-meta">
                    <span><i class="fas fa-clock"></i> ${recipe.prepTime} min</span>
                    <span><i class="fas fa-users"></i> ${recipe.servings} servings</span>
                </div>
                <p>${recipe.ingredients.length} ingredients • ${recipe.instructions.length} steps</p>
                <div class="recipe-actions">
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); showRecipeDetail('${recipe.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="event.stopPropagation(); deleteRecipe('${recipe.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    showRecipeDetail(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;

        const modalContent = document.getElementById('modal-content');
        modalContent.innerHTML = `
            <div class="recipe-detail">
                <h2>${recipe.name}</h2>
                <div class="recipe-meta">
                    <span><i class="fas fa-clock"></i> ${recipe.prepTime} minutes prep time</span>
                    <span><i class="fas fa-users"></i> Serves ${recipe.servings}</span>
                </div>
                
                <div class="ingredients-list">
                    <h3><i class="fas fa-list"></i> Ingredients</h3>
                    <ul>
                        ${recipe.ingredients.map(ing => `<li>${ing.quantity} ${ing.unit} ${ing.name}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="instructions-list">
                    <h3><i class="fas fa-list-ol"></i> Instructions</h3>
                    <ol>
                        ${recipe.instructions.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                </div>
            </div>
        `;

        document.getElementById('recipe-modal').style.display = 'block';
    }

    searchRecipes() {
        const searchTerm = document.getElementById('search-input').value.trim().toLowerCase();
        const resultsContainer = document.getElementById('search-results');

        if (!searchTerm) {
            resultsContainer.innerHTML = '<p>Please enter a search term</p>';
            return;
        }

        const filtered = this.recipes.filter(recipe =>
            recipe.name.toLowerCase().includes(searchTerm)
        );

        if (filtered.length === 0) {
            resultsContainer.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search" style="font-size: 2rem; color: #6c757d; margin-bottom: 10px;"></i>
                    <p>No recipes found matching "${searchTerm}"</p>
                </div>
            `;
            return;
        }

        resultsContainer.innerHTML = `
            <h3>Found ${filtered.length} recipe(s)</h3>
            <div class="recipes-grid">
                ${filtered.map(recipe => `
                    <div class="recipe-card" onclick="showRecipeDetail('${recipe.id}')">
                        <h3>${recipe.name}</h3>
                        <div class="recipe-meta">
                            <span><i class="fas fa-clock"></i> ${recipe.prepTime} min</span>
                            <span><i class="fas fa-users"></i> ${recipe.servings} servings</span>
                        </div>
                        <p>${recipe.ingredients.length} ingredients • ${recipe.instructions.length} steps</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    deleteRecipe(recipeId) {
        if (confirm('Are you sure you want to delete this recipe?')) {
            this.recipes = this.recipes.filter(r => r.id !== recipeId);
            this.saveRecipes();
            this.updateStats();
            this.displayRecipes();
            if (this.currentSection === 'search-recipes') {
                this.searchRecipes();
            }
        }
    }

    updateStats() {
        document.getElementById('total-recipes').textContent = this.recipes.length;
    }

    saveRecipes() {
        localStorage.setItem('recipes', JSON.stringify(this.recipes));
    }

    loadRecipes() {
        const stored = localStorage.getItem('recipes');
        return stored ? JSON.parse(stored) : [];
    }
}

// GLOBAL HANDLERS
function showSection(id) {
    recipeManager.showSection(id);
}
function addIngredientField() {
    recipeManager.addIngredientField();
}
function removeIngredient(button) {
    recipeManager.removeIngredient(button);
}
function addInstructionField() {
    recipeManager.addInstructionField();
}
function removeInstruction(button) {
    recipeManager.removeInstruction(button);
}
function searchRecipes() {
    recipeManager.searchRecipes();
}
function showRecipeDetail(id) {
    recipeManager.showRecipeDetail(id);
}
function deleteRecipe(id) {
    recipeManager.deleteRecipe(id);
}
function closeModal() {
    document.getElementById('recipe-modal').style.display = 'none';
}
window.onclick = function (event) {
    const modal = document.getElementById('recipe-modal');
    if (event.target === modal) {
        closeModal();
    }
};

// INITIALIZE APP
const recipeManager = new RecipeManager();
