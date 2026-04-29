import {configureStore} from '@reduxjs/toolkit'

import recipes from './features/receipeSlice'
import shoppingList from './features/shoppingListSlice'

export const store= configureStore({
    reducer:{
        recipes:recipes,
        shoppingList: shoppingList,
    }
})