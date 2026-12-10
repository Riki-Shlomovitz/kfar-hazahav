import { Recipe } from './recipe.model';

export type BuildingId = 'mill' | 'bakery' | 'dairy' | 'factory' | 'barn' | 'goats' | 'coop';

export interface Building {
  name: string;         // שם המבנה
  icon: string;         // שם קובץ האייקון של המבנה
  description: string;         // תיאור המבנה
  recipes: Recipe[];    // רשימת המתכונים שניתן להכין במבנה
  isAnimal?: boolean;     //האם זה מבנה חיות
}