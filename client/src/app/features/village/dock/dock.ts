import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { BUILDINGS, CROPS, ITEMS } from '../../../core/data/game-config';
import { BuildingId } from '../../../core/models/building.model';
import { CropId } from '../../../core/models/crop.model';
import { PlaceId } from '../../../core/models/place.model';
import { CameraService } from '../../../core/services/camera.service';
import { getVillage } from '../map/art/world';

/** המקומות בדוק, בסדר שבו הם מופיעים */
const DOCK_PLACES: PlaceId[] = [
  'field-corn', 'field-wheat', 'field-peanut',
  'mill', 'bakery', 'dairy', 'factory', 'barn', 'goats', 'coop'
];

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-dock',
  styleUrl: './dock.scss',
  templateUrl: './dock.html',
})
export class Dock {
  private readonly router = inject(Router);
  private readonly camera = inject(CameraService);

  places = DOCK_PLACES;

  /** שם המקום, מאותו מקור כמו הכותרת של הפאנל */
  label(id: PlaceId): string {
    return getVillage().anchors[id].label;
  }

  /** האייקון: לשדה, האייקון של הגידול. למבנה, האייקון שלו */
  icon(id: PlaceId): string {
    const name = id.startsWith('field-')
      ? ITEMS[CROPS[id.slice(6) as CropId].item].icon
      : BUILDINGS[id as BuildingId].icon;
    return 'assets/icons/sprite.svg#' + name;
  }

  /** "כל הכפר": סוגרים את הפאנל ומתרחקים במצלמה */
  overview(): void {
    this.router.navigate(['/village']);
    this.camera.flyOverview();
  }
}
