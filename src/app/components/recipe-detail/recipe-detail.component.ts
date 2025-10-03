import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recipe-detail',
  templateUrl: './recipe-detail.component.html',
  styleUrls: ['./recipe-detail.component.scss'],
  standalone: true,
  imports: [RouterLink, CommonModule]
})
export class RecipeDetailComponent implements OnInit {
  recipe: Recipe | null = null;
  loading = true;
  error: string | null = null;
  recipeId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private recipeService: RecipeService
  ) { }

  ngOnInit(): void {
    this.recipeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.recipeId > 0) {
      this.loadRecipe();
    } else {
      this.error = 'Invalid recipe ID';
      this.loading = false;
    }
  }

  loadRecipe(): void {
    this.recipeService.getRecipeById(this.recipeId).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        console.error('Error loading recipe:', error);
      }
    });
  }

  deleteRecipe(): void {
    if (confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(this.recipeId).subscribe({
        next: () => {
          alert('Recipe deleted successfully!');
          window.location.href = '/recipes';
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
}