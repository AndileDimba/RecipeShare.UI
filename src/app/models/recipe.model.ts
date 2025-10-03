export interface Recipe {
  id: number;
  title: string;
  ingredients: string;
  steps: string;
  cookingTimeMinutes: number;
  dietaryTags: string;
}

export interface CreateRecipeRequest {
  title: string;
  ingredients: string;
  steps: string;
  cookingTimeMinutes: number;
  dietaryTags: string;
}

export interface UpdateRecipeRequest extends CreateRecipeRequest {
  id: number;
}
