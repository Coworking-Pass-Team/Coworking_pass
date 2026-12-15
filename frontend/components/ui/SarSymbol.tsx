/**
 * The Saudi Riyal currency symbol as an inline SVG, so it renders everywhere without depending on a font that has the
 * new character (U+20C1). The two filled shapes are the artwork supplied by the team ("رمز الريال السعودي بدقة عالية.svg");
 * they take the color of the surrounding text (currentColor) and scale with the font size, keeping the artwork's proportions.
 */
export default function SarSymbol({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg
      data-sar-symbol=""
      viewBox="0 0 1124.14 1256.39"
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={`inline-block shrink-0 ${className}`}
      style={{ height: '1em', width: 'auto', aspectRatio: '1124.14 / 1256.39' }}
    >
      <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z" />
      <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z" />
    </svg>
  );
}
