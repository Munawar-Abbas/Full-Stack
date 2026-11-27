import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

// 4a) CUSTOM PIPE (transform): body ki saari string values ke aage-peeche ke spaces hata deta hai.
//     "  Ali  " -> "Ali"   (ValidationPipe se pehle chalta hai)
@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') return value;
    return this.trim(value);
  }

  private trim(v: any): any {
    if (typeof v === 'string') return v.trim();
    if (Array.isArray(v)) return v.map((x) => this.trim(x));
    if (v && typeof v === 'object') {
      const out: any = {};
      for (const k of Object.keys(v)) out[k] = this.trim(v[k]);
      return out;
    }
    return v;
  }
}
