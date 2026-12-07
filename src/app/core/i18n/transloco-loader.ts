import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import { EN_TRANSLATIONS } from './translations/en';
import { PT_BR_TRANSLATIONS } from './translations/pt-br';

@Injectable({ providedIn: 'root' })
export class StaticTranslocoLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> {
    if (lang === 'en') {
      return of(EN_TRANSLATIONS as unknown as Translation);
    }
    return of(PT_BR_TRANSLATIONS as unknown as Translation);
  }
}
