import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { 
    selectShoppingListRecipes, 
    selectShoppingListIngredients,
    removeRecipeFromShoppingList,
    clearShoppingList 
} from '../features/shoppingListSlice'
import '../style/ShoppingList.css'

const ShoppingList = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const selectedRecipes = useSelector(selectShoppingListRecipes)
    const ingredients = useSelector(selectShoppingListIngredients)
    const [checkedIngredients, setCheckedIngredients] = useState(new Set())

    const handleRemoveRecipe = (recipeId) => {
        dispatch(removeRecipeFromShoppingList(recipeId))
    }

    const handleClearList = () => {
        const result = window.confirm("Are you sure you want to clear the entire shopping list?")
        if (result) {
            dispatch(clearShoppingList())
        }
    }

    const toggleIngredientCheck = (ingredientKey) => {
        const newChecked = new Set(checkedIngredients)
        if (newChecked.has(ingredientKey)) {
            newChecked.delete(ingredientKey)
        } else {
            newChecked.add(ingredientKey)
        }
        setCheckedIngredients(newChecked)
    }

    const formatQuantity = (quantity) => {
        if (quantity === 0) return ''
        if (Number.isInteger(quantity)) return quantity.toString()
        return quantity.toFixed(2)
    }

    if (selectedRecipes.length === 0) {
        return (
            <div className="shopping-list-empty">
                <h2>Shopping List is Empty</h2>
                <p>Add recipes from the recipe list to create your shopping list.</p>
                <button className="button-back" onClick={() => navigate('/')}>
                    Go to Recipes
                </button>
            </div>
        )
    }

    return (
        <div className="shopping-list-container">
            <div className="shopping-list-header">
                <h2>Shopping List</h2>
                <button className="button-clear" onClick={handleClearList}>
                    Clear All
                </button>
            </div>

            <div className="shopping-list-content">
                <div className="selected-recipes-section">
                    <h3>Selected Recipes ({selectedRecipes.length})</h3>
                    <div className="recipes-list">
                        {selectedRecipes.map((recipe) => (
                            <div key={recipe.id} className="selected-recipe-item">
                                <div className="recipe-info">
                                    <span className="recipe-name" onClick={() => navigate(`/recipe/${recipe.id}`)}>
                                        {recipe.recipeName}
                                    </span>
                                    <span className="recipe-ingredients-count">
                                        {recipe.ingredients.length} ingredients
                                    </span>
                                </div>
                                <button 
                                    className="button-remove-recipe"
                                    onClick={() => handleRemoveRecipe(recipe.id)}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="ingredients-section">
                    <h3>Ingredients ({ingredients.length})</h3>
                    <div className="ingredients-list">
                        {ingredients.map((ingredient) => (
                            <div 
                                key={ingredient.key} 
                                className={`ingredient-item ${checkedIngredients.has(ingredient.key) ? 'checked' : ''}`}
                                onClick={() => toggleIngredientCheck(ingredient.key)}
                            >
                                <div className="ingredient-checkbox">
                                    {checkedIngredients.has(ingredient.key) ? '✓' : ''}
                                </div>
                                <div className="ingredient-content">
                                    <span className="ingredient-quantity">
                                        {formatQuantity(ingredient.quantity)} 
                                        {ingredient.unit ? ` ${ingredient.unit}` : ''}
                                    </span>
                                    <span className="ingredient-name">{ingredient.name}</span>
                                </div>
                                <div className="ingredient-original">
                                    {ingredient.originalIngredients.map((orig, i) => (
                                        <div key={i} className="original-ingredient">
                                            • {orig}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ShoppingList