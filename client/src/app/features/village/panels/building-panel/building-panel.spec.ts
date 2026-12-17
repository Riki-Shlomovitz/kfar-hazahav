import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuildingPanel } from './building-panel';

describe('BuildingPanel', () => {
  let component: BuildingPanel;
  let fixture: ComponentFixture<BuildingPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuildingPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(BuildingPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
