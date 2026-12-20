import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StoragePanel } from './storage-panel';

describe('StoragePanel', () => {
  let component: StoragePanel;
  let fixture: ComponentFixture<StoragePanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoragePanel],
    }).compileComponents();

    fixture = TestBed.createComponent(StoragePanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
