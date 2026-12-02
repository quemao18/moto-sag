import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MediaMatcher } from '@angular/cdk/layout';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import * as Hammer from 'hammerjs';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

@Component({
    selector: 'app-nav',
    templateUrl: './nav.component.html',
    styleUrls: ['./nav.component.css'],
  standalone: true,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [    
      CommonModule,
      RouterModule,
      TranslateModule,
      MatToolbarModule,
      MatSidenavModule,
      MatIconModule,
      MatMenuModule,
      MatListModule,
      MatButtonModule,
    ],
})
export class NavComponent implements OnDestroy {

  mobileQuery: MediaQueryList;
  @ViewChild('snav') public snav!: MatSidenav;
  public dark: boolean = false;
  name: string = "Moto SAG";
  lang: string = "es";
  
  private _mobileQueryListener: () => void;
  private hammertime: any;

  constructor(changeDetectorRef: ChangeDetectorRef, media: MediaMatcher, elementRef: ElementRef, public translate: TranslateService) {
    this.mobileQuery = media.matchMedia('(max-width: 600px)');
    this._mobileQueryListener = () => changeDetectorRef.detectChanges();
    this.mobileQuery.addEventListener('change', this._mobileQueryListener);
    
  this.hammertime = new (Hammer as any)(elementRef.nativeElement);
  this.hammertime.get('pan').set({ direction: (Hammer as any).DIRECTION_HORIZONTAL });

  this.hammertime.on('panright', (ev: any) => {
      this.snav.open();
    });
  this.hammertime.on('panleft', (ev: any) => {
      this.snav.close();
    });

    translate.addLangs(['en', 'es', 'it', 'fr', 'br']);
    translate.setDefaultLang('en');
    
    const browserLang = translate.getBrowserLang() || 'es';
    this.lang = browserLang;
    translate.use(browserLang.match(/en|es|it|fr|br/) ? browserLang : 'es');
  }

  ngOnDestroy(): void {
    this.mobileQuery.removeEventListener('change', this._mobileQueryListener);
    try {
      this.hammertime?.off('panright');
      this.hammertime?.off('panleft');
      this.hammertime?.destroy();
    } catch {}
  }

  changeLang(lang: string): void {
    this.translate.use(lang);
  }

  openPayPal(): void {  
    window.open('https://paypal.me/quemao18', '_blank');
  }
}