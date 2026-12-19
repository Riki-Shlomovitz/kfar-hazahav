import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TreeNeeds } from './tree-needs';

describe('TreeNeeds', () => {
  let component: TreeNeeds;
  let fixture: ComponentFixture<TreeNeeds>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TreeNeeds],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeNeeds);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
