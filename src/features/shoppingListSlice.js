import { createSlice, createSelector } from "@reduxjs/toolkit"
import { deleteRecipe } from "./receipeSlice"

const unitNormalizationMap = {
    'cups': 'cup',
    'cup': 'cup',
    'tsps': 'tsp',
    'tsp': 'tsp',
    'tbsps': 'tbsp',
    'tbsp': 'tbsp',
    'pounds': 'pound',
    'pound': 'pound',
    'lbs': 'pound',
    'lb': 'pound',
    'ounces': 'oz',
    'ounce': 'oz',
    'oz': 'oz',
    'grams': 'g',
    'gram': 'g',
    'g': 'g',
    'kilograms': 'kg',
    'kilogram': 'kg',
    'kg': 'kg',
    'milliliters': 'ml',
    'milliliter': 'ml',
    'ml': 'ml',
    'liters': 'l',
    'liter': 'l',
    'l': 'l'
}

function normalizeUnit(unit) {
    if (!unit) return ''
    const lowerUnit = unit.toLowerCase().trim()
    return unitNormalizationMap[lowerUnit] || lowerUnit
}

const initialState = {
    selectedRecipeIds: []
}

export const shoppingListSlice = createSlice({
    name: 'shoppingList',
    initialState,
    reducers: {
        toggleRecipeInShoppingList: (state, action) => {
            const recipeId = action.payload
            if (state.selectedRecipeIds.includes(recipeId)) {
                state.selectedRecipeIds = state.selectedRecipeIds.filter(id => id !== recipeId)
            } else {
                state.selectedRecipeIds.push(recipeId)
            }
        },
        removeRecipeFromShoppingList: (state, action) => {
            const recipeId = action.payload
            state.selectedRecipeIds = state.selectedRecipeIds.filter(id => id !== recipeId)
        },
        clearShoppingList: (state) => {
            state.selectedRecipeIds = []
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(deleteRecipe.fulfilled, (state, action) => {
                const { id } = action.payload
                state.selectedRecipeIds = state.selectedRecipeIds.filter(recipeId => recipeId !== id)
            })
    }
})

export const selectSelectedRecipeIds = (state) => state.shoppingList.selectedRecipeIds

export const selectShoppingListRecipes = createSelector(
    [selectSelectedRecipeIds, (state) => state.recipes.recipesData],
    (selectedIds, recipesData) => {
        return recipesData.filter(recipe => selectedIds.includes(recipe.id))
    }
)

export const selectShoppingListIngredients = createSelector(
    [selectShoppingListRecipes],
    (recipes) => {
        const ingredientMap = {}
        
        recipes.forEach(recipe => {
            recipe.ingredients.forEach(ingredient => {
                const parsed = parseIngredient(ingredient)
                const normalizedUnit = normalizeUnit(parsed.unit)
                const key = generateIngredientKey(parsed.name, parsed.unit)
                
                if (ingredientMap[key]) {
                    ingredientMap[key].quantity = combineQuantities(
                        ingredientMap[key].quantity, 
                        parsed.quantity, 
                        ingredientMap[key].unit, 
                        normalizedUnit
                    )
                    if (normalizedUnit && !ingredientMap[key].unit) {
                        ingredientMap[key].unit = normalizedUnit
                    }
                    ingredientMap[key].originalIngredients.push(ingredient)
                } else {
                    ingredientMap[key] = {
                        key: key,
                        name: parsed.name,
                        quantity: parsed.quantity,
                        unit: normalizedUnit,
                        originalIngredients: [ingredient]
                    }
                }
            })
        })
        
        return Object.values(ingredientMap)
    }
)

function generateIngredientKey(name, unit) {
    const normalizedName = name.toLowerCase().trim()
    const normalizedUnit = normalizeUnit(unit)
    return normalizedUnit ? `${normalizedName}::${normalizedUnit}` : normalizedName
}

function parseIngredient(ingredient) {
    const patterns = [
        /^(\d+(?:\/\d+)?)\s+(cups?|cup|tbsp|tsp|oz|lb|pound|g|kg|ml|l)\s+(.*)$/i,
        /^(\d+(?:\/\d+)?)\s+(.*)$/i,
        /^(.*)$/
    ]
    
    for (const pattern of patterns) {
        const match = ingredient.match(pattern)
        if (match) {
            if (match.length === 4) {
                return {
                    quantity: parseQuantity(match[1]),
                    unit: match[2].toLowerCase(),
                    name: match[3].trim()
                }
            } else if (match.length === 3) {
                return {
                    quantity: parseQuantity(match[1]),
                    unit: '',
                    name: match[2].trim()
                }
            } else {
                return {
                    quantity: 0,
                    unit: '',
                    name: match[1].trim()
                }
            }
        }
    }
    
    return {
        quantity: 0,
        unit: '',
        name: ingredient.trim()
    }
}

function parseQuantity(quantityStr) {
    if (quantityStr.includes('/')) {
        const [numerator, denominator] = quantityStr.split('/').map(Number)
        return numerator / denominator
    }
    return Number(quantityStr)
}

function combineQuantities(q1, q2, unit1, unit2) {
    if (unit1 === unit2 || !unit1 || !unit2) {
        return q1 + q2
    }
    return q1 + q2
}

export default shoppingListSlice.reducer
export const { toggleRecipeInShoppingList, removeRecipeFromShoppingList, clearShoppingList } = shoppingListSlice.actions
