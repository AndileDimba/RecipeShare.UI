import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { CreateRecipeRequest, UpdateRecipeRequest } from '../../models/recipe.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recipe-form',
  templateUrl: './recipe-form.component.html',
  styleUrls: ['./recipe-form.component.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule]
})
export class RecipeFormComponent implements OnInit {
  recipeForm!: FormGroup;
  loading = false;
  error: string | null = null;
  submitError: string | null = null;
  submitSuccess: string | null = null;
  submitting = false;
  isEditMode = false;
  recipeId = 0;

  get titleField() { return this.recipeForm.get('title')!; }
  get cookingTimeField() { return this.recipeForm.get('cookingTimeMinutes')!; }
  get ingredientsField() { return this.recipeForm.get('ingredients')!; }
  get stepsField() { return this.recipeForm.get('steps')!; }
  get dietaryTagsField() { return this.recipeForm.get('dietaryTags')!; }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.recipeId = Number(id);
        this.loading = true;
        this.loadRecipe();
      }
    });
  }

  createForm(): void {
    this.recipeForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      cookingTimeMinutes: [null, [Validators.required, Validators.min(1), Validators.max(600)]],
      ingredients: ['', [Validators.required, Validators.minLength(5)]],
      steps: ['', [Validators.required, Validators.minLength(10)]],
      dietaryTags: ['']
    });
  }

  loadRecipe(): void {
    this.recipeService.getRecipeById(this.recipeId).subscribe({
      next: (recipe) => {
        this.recipeForm.patchValue({
          title: recipe.title,
          cookingTimeMinutes: recipe.cookingTimeMinutes,
          ingredients: recipe.ingredients,
          steps: recipe.steps,
          dietaryTags: recipe.dietaryTags
        });
        this.loading = false;
      },
      error: (error) => {
        this.error = `Failed to load recipe: ${error.message}`;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.recipeForm.valid) {
      this.submitting = true;
      this.submitError = null;
      this.submitSuccess = null;

      const formValue = this.recipeForm.value;

      if (this.isEditMode) {
        const updateRequest: UpdateRecipeRequest = {
          ...formValue,
          id: this.recipeId
        };
        this.recipeService.updateRecipe(this.recipeId, updateRequest).subscribe({
          next: (updatedRecipe) => {
            this.submitting = false;
            this.submitSuccess = 'Recipe updated successfully!';
            setTimeout(() => {
              this.router.navigate(['/recipes', updatedRecipe.id]);
            }, 1500);
          },
          error: (error) => {
            this.submitting = false;
            this.submitError = `Failed to update recipe: ${error.message}`;
          }
        });
      } else {
        const createRequest: CreateRecipeRequest = formValue;
        this.recipeService.createRecipe(createRequest).subscribe({
          next: (newRecipe) => {
            this.submitting = false;
            this.submitSuccess = 'Recipe created successfully!';
            setTimeout(() => {
              this.router.navigate(['/recipes', newRecipe.id]);
            }, 1500);
          },
          error: (error) => {
            this.submitting = false;
            this.submitError = `Failed to create recipe: ${error.message}`;
          }
        });
      }
    }
  }
}