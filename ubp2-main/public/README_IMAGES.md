# Social Media & SEO Images Guide

## Required Images for Optimal SEO

### 1. Open Graph Image (og-image.png)
**Location**: `/public/og-image.png`
**Dimensions**: 1200 x 630 pixels
**Format**: PNG or JPG
**Purpose**: Shown when your site is shared on Facebook, LinkedIn, Twitter

**Content Recommendations**:
- UBP Protocol logo
- Tagline: "Universal Blockchain Protocol - The HTTP of Web3"
- Visual: Icons showing SOL ↔ ETH ↔ BNB
- Brand colors: Purple (#9333ea), Dark background (#171717)

### 2. Favicon
**Location**: `/public/favicon.ico`
**Dimensions**: 32x32, 16x16 (multi-resolution ICO)
**Format**: ICO
**Purpose**: Browser tab icon, bookmarks

### 3. Apple Touch Icon (optional)
**Location**: `/public/apple-touch-icon.png`
**Dimensions**: 180 x 180 pixels
**Format**: PNG
**Purpose**: iOS home screen icon when site is added

### 4. Android Chrome Icons (optional)
**Locations**:
- `/public/icon-192.png` (192x192)
- `/public/icon-512.png` (512x512)
**Purpose**: Android home screen, PWA installation

## Design Tools

### Free Design Tools
1. **Canva** (canva.com)
   - Template: "Open Graph Image"
   - Size: 1200 x 630 px

2. **Figma** (figma.com)
   - Community templates available
   - Export as PNG

3. **Adobe Express** (express.adobe.com)
   - Quick templates
   - Free tier available

### Image Optimization
Before adding to `/public/`:
1. Compress with TinyPNG (tinypng.com)
2. Target: Under 100KB for og-image
3. Ensure text is readable at small sizes

## Current Status
🔴 **Missing**: og-image.png (referenced in layout.tsx)
🔴 **Missing**: favicon.ico (referenced in manifest.ts)

## Quick Setup Steps

1. **Create OG Image**:
   ```bash
   # Add 1200x630 image to:
   /public/og-image.png
   ```

2. **Create Favicon**:
   ```bash
   # Add favicon to:
   /public/favicon.ico
   ```

3. **Test Social Sharing**:
   - Facebook Debugger: https://developers.facebook.com/tools/debug/
   - Twitter Card Validator: https://cards-dev.twitter.com/validator
   - LinkedIn Inspector: https://www.linkedin.com/post-inspector/

## Example OG Image Content

```
┌─────────────────────────────────────────┐
│                                         │
│         UBP PROTOCOL                    │
│    Universal Blockchain Protocol        │
│                                         │
│    [SOL] ↔ [ETH] ↔ [BNB]               │
│                                         │
│    Cross-Chain Swaps Made Simple       │
│    The HTTP of Web3                    │
│                                         │
│    ubprotocol.com                      │
│                                         │
└─────────────────────────────────────────┘
```

## Color Palette (for designers)
- Primary Purple: `#9333ea`
- Dark Background: `#171717`
- Light Text: `#f5f5f5`
- Accent Violet: `#8b5cf6`
- Neutral Gray: `#404040`

---

**Note**: Once images are added, clear browser cache and re-test social media sharing.
