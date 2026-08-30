# Production Deployment SEO Checklist

## Pre-Deployment Checklist

### ✅ 1. Environment Variables (.env.local → Production)
Ensure these are set in your production environment (Vercel/other):
```bash
NEXT_PUBLIC_SPLITNOW_API_KEY=3513c73e-c2a1-4bcd-85e9-19f20499750e
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_ETH_RPC_URL=https://eth.llamarpc.com
NEXT_PUBLIC_BSC_RPC_URL=https://bsc-dataseed1.binance.org
```

### ✅ 2. Domain Configuration
- [ ] Purchase domain: ubprotocol.com (or your chosen domain)
- [ ] Configure DNS settings
- [ ] Enable HTTPS/SSL certificate (auto with Vercel)
- [ ] Set up www → non-www redirect (or vice versa)
- [ ] Update `metadataBase` in `app/layout.tsx` with actual domain

### ✅ 3. Update URLs in Code
Search and replace "https://ubprotocol.com" with your actual domain in:
- [x] `app/layout.tsx` - metadataBase, OpenGraph URLs
- [x] `app/page.tsx` - Structured data URLs
- [x] `app/swap/page.tsx` - Structured data URLs
- [x] `app/sitemap.ts` - baseUrl
- [x] `public/robots.txt` - Sitemap URL

### ✅ 4. Add Social Media Images
Create and add to `/public/`:
- [ ] `og-image.png` (1200x630px) - for social sharing
- [ ] `favicon.ico` (32x32, 16x16) - browser tab icon
- [ ] `apple-touch-icon.png` (180x180px) - iOS devices
- [ ] `icon-192.png` and `icon-512.png` - Android PWA

Refer to: `/public/README_IMAGES.md`

### ✅ 5. Social Media Verification
Update `app/layout.tsx` verification codes:
```typescript
verification: {
  google: 'your-google-verification-code',
  bing: 'your-bing-verification-code',
}
```

## Post-Deployment SEO Tasks

### 🔍 1. Submit to Search Engines

#### Google Search Console
1. Visit: https://search.google.com/search-console
2. Add property: ubprotocol.com
3. Verify ownership (meta tag in verification field)
4. Submit sitemap: https://ubprotocol.com/sitemap.xml
5. Request indexing for key pages:
   - Homepage: https://ubprotocol.com
   - Swap: https://ubprotocol.com/swap
   - Whitepaper: https://ubprotocol.com/whitepaper

#### Bing Webmaster Tools
1. Visit: https://www.bing.com/webmasters
2. Add site: ubprotocol.com
3. Submit sitemap: https://ubprotocol.com/sitemap.xml

### 📊 2. Analytics Setup

#### Google Analytics 4
1. Create GA4 property: https://analytics.google.com
2. Get Measurement ID (G-XXXXXXXXXX)
3. Add to app:
   ```typescript
   // In app/layout.tsx, add before </body>:
   <Script
     src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
     strategy="afterInteractive"
   />
   <Script id="google-analytics" strategy="afterInteractive">
     {`
       window.dataLayer = window.dataLayer || [];
       function gtag(){dataLayer.push(arguments);}
       gtag('js', new Date());
       gtag('config', '${GA_MEASUREMENT_ID}');
     `}
   </Script>
   ```

4. Set up key events:
   - Wallet connection
   - Swap initiated
   - Swap completed
   - Payment sent

### 🧪 3. Testing & Validation

#### Schema Markup Testing
1. **Google Rich Results Test**
   - URL: https://search.google.com/test/rich-results
   - Test each page for structured data validation
   - Fix any errors/warnings

2. **Schema.org Validator**
   - URL: https://validator.schema.org
   - Test JSON-LD markup

#### Social Media Preview Testing
1. **Facebook Sharing Debugger**
   - URL: https://developers.facebook.com/tools/debug/
   - Test: https://ubprotocol.com
   - Test: https://ubprotocol.com/swap
   - Click "Scrape Again" if needed

2. **Twitter Card Validator**
   - URL: https://cards-dev.twitter.com/validator
   - Test both pages
   - Verify image displays correctly

3. **LinkedIn Post Inspector**
   - URL: https://www.linkedin.com/post-inspector/
   - Clear cache and re-test

#### Performance Testing
1. **Google PageSpeed Insights**
   - URL: https://pagespeed.web.dev
   - Test mobile & desktop
   - Target: 90+ for all metrics
   - Focus on Core Web Vitals:
     - LCP (Largest Contentful Paint) < 2.5s
     - FID (First Input Delay) < 100ms
     - CLS (Cumulative Layout Shift) < 0.1

2. **Lighthouse Audit** (Chrome DevTools)
   - Run in Incognito mode
   - Check all categories:
     - Performance: 90+
     - Accessibility: 90+
     - Best Practices: 90+
     - SEO: 95-100

#### Mobile Testing
1. **Google Mobile-Friendly Test**
   - URL: https://search.google.com/test/mobile-friendly
   - Ensure responsive design works

2. **Real Device Testing**
   - Test on iPhone (Safari)
   - Test on Android (Chrome)
   - Test PWA installation

### 🔐 4. Security Headers Verification

Test on: https://securityheaders.com
Expected headers (configured in next.config.js):
- Strict-Transport-Security
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- Referrer-Policy: origin-when-cross-origin

### 📈 5. Monitor Rankings

#### Free Tools
1. **Google Search Console**
   - Track impressions & clicks
   - Monitor average position
   - Check for crawl errors

2. **Bing Webmaster Tools**
   - Similar metrics for Bing

#### Paid Tools (Optional)
- Ahrefs: Keyword rankings, backlinks
- SEMrush: Competitor analysis
- Moz: Domain authority tracking

### 🎯 6. Content Marketing (Post-Launch)

#### Social Media Presence
1. **Twitter/X** (@UBProtocol)
   - Post about swaps, features
   - Engage with crypto community
   - Use hashtags: #DeFi #CrossChain #Web3

2. **Reddit**
   - r/CryptoCurrency
   - r/ethereum
   - r/solana
   - r/binance

3. **Discord/Telegram**
   - Create community channels
   - Support users
   - Gather feedback

#### Link Building
1. **Crypto Directories**
   - CoinMarketCap (if applicable)
   - CoinGecko (if applicable)
   - DappRadar
   - State of the Dapps

2. **Press Releases**
   - Crypto news sites
   - Medium articles
   - Dev.to tutorials

3. **GitHub**
   - Star/follow on GitHub
   - Link to repo in footer
   - Create docs/wiki

## Monitoring Schedule

### Daily (First Week)
- Check Google Search Console for crawl errors
- Monitor site speed (PageSpeed Insights)
- Test all wallet connections work

### Weekly (First Month)
- Review Analytics data
- Check keyword rankings
- Monitor social media engagement
- Test all features (swaps, payments)

### Monthly (Ongoing)
- SEO audit (Lighthouse)
- Competitor analysis
- Update content/features
- Review and respond to user feedback

## Success Metrics (30 Days Post-Launch)

### Traffic Goals
- [ ] 1,000+ organic visits
- [ ] 10+ ranking keywords
- [ ] 5% click-through rate from search

### Technical Goals
- [ ] 95+ SEO score (Lighthouse)
- [ ] 90+ Performance score
- [ ] All Core Web Vitals in "Good" range
- [ ] 0 crawl errors in Search Console

### Engagement Goals
- [ ] 100+ wallet connections
- [ ] 50+ cross-chain swaps completed
- [ ] 2+ minutes average time on site
- [ ] <50% bounce rate

## Troubleshooting

### If Not Indexed After 7 Days
1. Check robots.txt is allowing crawlers
2. Verify sitemap is accessible
3. Request indexing in Google Search Console
4. Check for crawl errors
5. Ensure no `noindex` meta tags

### If Rankings Are Low
1. Add more quality content (blog posts)
2. Build backlinks from crypto sites
3. Improve page speed
4. Enhance structured data
5. Focus on long-tail keywords first

### If Social Previews Don't Show
1. Verify og-image.png exists and is accessible
2. Clear Facebook/Twitter cache
3. Check image size (1200x630)
4. Ensure HTTPS is working
5. Test with debugging tools

## Resources

### SEO Tools
- Google Search Console: https://search.google.com/search-console
- Bing Webmaster: https://www.bing.com/webmasters
- PageSpeed Insights: https://pagespeed.web.dev
- Schema Validator: https://validator.schema.org
- Mobile-Friendly Test: https://search.google.com/test/mobile-friendly

### Learning Resources
- Google SEO Starter Guide
- Moz Beginner's Guide to SEO
- Next.js SEO Documentation
- Web.dev (Google's web best practices)

---

**Last Updated**: 2024
**Next Review**: After production deployment
