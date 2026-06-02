import Script from 'next/script';

/**
 * Simple Google Analytics integration.
 * Expects the GA measurement ID to be provided via the environment variable
 * `NEXT_PUBLIC_GA_ID`. If the variable is missing the script will not be rendered.
 */
export default function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) {
    // No GA ID configured – do nothing.
    return null;
  }

  return (
    <>
      {/* Global site tag (gtag.js) - Google Analytics */}
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', '${gaId}');
        `}
      </Script>
    </>
  );
}
