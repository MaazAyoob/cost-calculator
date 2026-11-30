import { Font } from '@react-pdf/renderer';
import notoRegularUrl from '../../assets/fonts/NotoSans-Regular.ttf';
import notoBoldUrl from '../../assets/fonts/NotoSans-Bold.ttf';

let fontsRegistered = false;

/**
 * Registers the NotoSans font family (supporting ₹ Rupee, ≥, ±, and clean Unicode
 * punctuation) and disables mid-word hyphenation for React-PDF documents.
 */
export function ensurePdfFontsRegistered(): string {
  if (!fontsRegistered) {
    fontsRegistered = true;

    const isNode =
      typeof process !== 'undefined' &&
      Boolean(process.versions?.node) &&
      typeof window === 'undefined';

    const resolveSrc = (assetUrl: string): string => {
      if (isNode && assetUrl.startsWith('/')) {
        return `${process.cwd()}${assetUrl}`;
      }
      return assetUrl;
    };

    Font.register({
      family: 'NotoSans',
      fonts: [
        { src: resolveSrc(notoRegularUrl), fontWeight: 'normal' },
        { src: resolveSrc(notoBoldUrl), fontWeight: 'bold' },
      ],
    });

    // Prevent ugly mid-word line breaks like "as-sumption" or "sani-taryware"
    Font.registerHyphenationCallback((word) => [word]);
  }

  return 'NotoSans';
}
