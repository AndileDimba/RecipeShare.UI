import { Component, OnInit } from '@angular/core';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recipe-list',
  templateUrl: './recipe-list.component.html',
  styleUrls: ['./recipe-list.component.scss'],
  standalone: true,
  imports: [RouterLink, CommonModule]
})
export class RecipeListComponent implements OnInit {
  recipes: Recipe[] = [];
  loading = true;
  error: string | null = null;

  constructor(private recipeService: RecipeService) { }

  ngOnInit(): void {
    this.loadRecipes();
  }

  loadRecipes(): void {
    this.loading = true;
    this.error = null;

    this.recipeService.getAllRecipes().subscribe({
      next: (recipes) => {
        this.recipes = recipes;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        console.error('Error loading recipes:', error);
      }
    });
  }

  deleteRecipe(id: number): void {
    if (confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(id).subscribe({
        next: () => {
          this.recipes = this.recipes.filter(recipe => recipe.id !== id);
          alert('Recipe deleted successfully!');
        },
        error: (error) => {
          alert('Error deleting recipe: ' + error.message);
          console.error('Delete error:', error);
        }
      });
    }
  }

  getDuration(recipe: Recipe): string {
    const minutes = recipe.cookingTimeMinutes;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${minutes}m`;
  }

  getTags(recipe: Recipe): string[] {
    return recipe.dietaryTags ? recipe.dietaryTags.split(',').map(tag => tag.trim()) : [];
  }

  getRandomColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
    ];
    const randomIndex = Math.floor(Math.random() * colors.length);
    return colors[randomIndex];
  }

  getTagClass(tag: string): string {
    const cleanTag = tag.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const tagClasses: { [key: string]: string } = {
      'vegetarian': 'tag-vegetarian',
      'vegan': 'tag-vegan',
      'gluten-free': 'tag-glutenfree',
      'glutenfree': 'tag-glutenfree',
      'dairy-free': 'tag-dairyfree',
      'dairyfree': 'tag-dairyfree',
      'low-carb': 'tag-lowcarb',
      'lowcarb': 'tag-lowcarb',
      'keto': 'tag-keto',
      'paleo': 'tag-paleo'
    };
    
    return tagClasses[cleanTag] || 'tag-default';
  }

  trackByRecipeId(index: number, recipe: Recipe): number {
  return recipe.id;
}

trackByTag(index: number, tag: string): string {
  return tag;
}
}