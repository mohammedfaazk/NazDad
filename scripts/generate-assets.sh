#!/bin/bash

# Asset generation script for eAutoSpares React Native app
# This script generates app icons and splash screens for iOS and Android

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🎨 eAutoSpares Asset Generator${NC}"
echo -e "${BLUE}===================================${NC}"

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo -e "${RED}❌ ImageMagick is not installed${NC}"
    echo -e "${YELLOW}Please install ImageMagick:${NC}"
    echo -e "${YELLOW}  macOS: brew install imagemagick${NC}"
    echo -e "${YELLOW}  Ubuntu: sudo apt-get install imagemagick${NC}"
    exit 1
fi

# Create directories
echo -e "${YELLOW}📁 Creating asset directories...${NC}"

# Source assets directory
mkdir -p src/assets/images/icons
mkdir -p src/assets/images/splash
mkdir -p src/assets/images/brands
mkdir -p src/assets/images/parts
mkdir -p src/assets/images/ui/onboarding
mkdir -p src/assets/images/ui/placeholders
mkdir -p src/assets/images/ui/backgrounds

# Android directories
mkdir -p android/app/src/main/res/mipmap-hdpi
mkdir -p android/app/src/main/res/mipmap-mdpi
mkdir -p android/app/src/main/res/mipmap-xhdpi
mkdir -p android/app/src/main/res/mipmap-xxhdpi
mkdir -p android/app/src/main/res/mipmap-xxxhdpi
mkdir -p android/app/src/main/res/drawable-hdpi
mkdir -p android/app/src/main/res/drawable-mdpi
mkdir -p android/app/src/main/res/drawable-xhdpi
mkdir -p android/app/src/main/res/drawable-xxhdpi
mkdir -p android/app/src/main/res/drawable-xxxhdpi

# iOS directories
mkdir -p ios/eAutoSpares/Images.xcassets/AppIcon.appiconset
mkdir -p ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage

# Generate base app icon if it doesn't exist
BASE_ICON="src/assets/images/icons/app-icon.png"
if [ ! -f "$BASE_ICON" ]; then
    echo -e "${YELLOW}🎨 Creating base app icon...${NC}"
    
    # Create a simple branded icon using ImageMagick
    convert -size 1024x1024 xc:"#1976D2" \
            -fill white \
            -pointsize 180 \
            -font Arial-Bold \
            -gravity center \
            -annotate +0+0 "eAS" \
            "$BASE_ICON"
    
    echo -e "${GREEN}✅ Base app icon created${NC}"
fi

# Generate Android app icons
echo -e "${YELLOW}🤖 Generating Android app icons...${NC}"

# Android launcher icons
convert "$BASE_ICON" -resize 48x48 android/app/src/main/res/mipmap-mdpi/ic_launcher.png
convert "$BASE_ICON" -resize 72x72 android/app/src/main/res/mipmap-hdpi/ic_launcher.png
convert "$BASE_ICON" -resize 96x96 android/app/src/main/res/mipmap-xhdpi/ic_launcher.png
convert "$BASE_ICON" -resize 144x144 android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png
convert "$BASE_ICON" -resize 192x192 android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png

# Android round icons
convert "$BASE_ICON" -resize 48x48 android/app/src/main/res/mipmap-mdpi/ic_launcher_round.png
convert "$BASE_ICON" -resize 72x72 android/app/src/main/res/mipmap-hdpi/ic_launcher_round.png
convert "$BASE_ICON" -resize 96x96 android/app/src/main/res/mipmap-xhdpi/ic_launcher_round.png
convert "$BASE_ICON" -resize 144x144 android/app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png
convert "$BASE_ICON" -resize 192x192 android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png

echo -e "${GREEN}✅ Android app icons generated${NC}"

# Generate iOS app icons
echo -e "${YELLOW}🍎 Generating iOS app icons...${NC}"

convert "$BASE_ICON" -resize 20x20 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-20.png
convert "$BASE_ICON" -resize 40x40 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-20@2x.png
convert "$BASE_ICON" -resize 60x60 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-20@3x.png
convert "$BASE_ICON" -resize 29x29 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-29.png
convert "$BASE_ICON" -resize 58x58 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-29@2x.png
convert "$BASE_ICON" -resize 87x87 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-29@3x.png
convert "$BASE_ICON" -resize 40x40 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-40.png
convert "$BASE_ICON" -resize 80x80 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-40@2x.png
convert "$BASE_ICON" -resize 120x120 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-40@3x.png
convert "$BASE_ICON" -resize 120x120 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-60@2x.png
convert "$BASE_ICON" -resize 180x180 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-60@3x.png
convert "$BASE_ICON" -resize 76x76 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-76.png
convert "$BASE_ICON" -resize 152x152 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-76@2x.png
convert "$BASE_ICON" -resize 167x167 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-83.5@2x.png
convert "$BASE_ICON" -resize 1024x1024 ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/icon-1024.png

echo -e "${GREEN}✅ iOS app icons generated${NC}"

# Generate splash screens
echo -e "${YELLOW}💫 Generating splash screens...${NC}"

# Create base splash screen
SPLASH_BASE="src/assets/images/splash/splash-base.png"
if [ ! -f "$SPLASH_BASE" ]; then
    # Create splash screen with gradient background and centered logo
    convert -size 2732x2732 \
            -define gradient:vector=0,0,0,2732 \
            gradient:"#1976D2-#0D47A1" \
            \( "$BASE_ICON" -resize 400x400 \) \
            -gravity center \
            -composite \
            "$SPLASH_BASE"
fi

# Android splash screens
convert "$SPLASH_BASE" -resize 320x480 android/app/src/main/res/drawable-mdpi/splash.png
convert "$SPLASH_BASE" -resize 480x800 android/app/src/main/res/drawable-hdpi/splash.png
convert "$SPLASH_BASE" -resize 720x1280 android/app/src/main/res/drawable-xhdpi/splash.png
convert "$SPLASH_BASE" -resize 1080x1920 android/app/src/main/res/drawable-xxhdpi/splash.png
convert "$SPLASH_BASE" -resize 1440x2560 android/app/src/main/res/drawable-xxxhdpi/splash.png

# iOS splash screens
convert "$SPLASH_BASE" -resize 1125x2436 ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage/Default-iPhoneX.png
convert "$SPLASH_BASE" -resize 1242x2688 ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage/Default-iPhoneXsMax.png
convert "$SPLASH_BASE" -resize 828x1792 ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage/Default-iPhoneXr.png
convert "$SPLASH_BASE" -resize 1125x2436 ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage/Default-iPhone11Pro.png
convert "$SPLASH_BASE" -resize 1242x2688 ios/eAutoSpares/Images.xcassets/LaunchImage.launchimage/Default-iPhone11ProMax.png

echo -e "${GREEN}✅ Splash screens generated${NC}"

# Create iOS Contents.json for AppIcon
cat > ios/eAutoSpares/Images.xcassets/AppIcon.appiconset/Contents.json << EOF
{
  "images" : [
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "20x20",
      "filename" : "icon-20@2x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "20x20",
      "filename" : "icon-20@3x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "29x29",
      "filename" : "icon-29@2x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "29x29",
      "filename" : "icon-29@3x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "40x40",
      "filename" : "icon-40@2x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "40x40",
      "filename" : "icon-40@3x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "60x60",
      "filename" : "icon-60@2x.png"
    },
    {
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "60x60",
      "filename" : "icon-60@3x.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "20x20",
      "filename" : "icon-20.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "20x20",
      "filename" : "icon-20@2x.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "29x29",
      "filename" : "icon-29.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "29x29",
      "filename" : "icon-29@2x.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "40x40",
      "filename" : "icon-40.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "40x40",
      "filename" : "icon-40@2x.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "76x76",
      "filename" : "icon-76.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "76x76",
      "filename" : "icon-76@2x.png"
    },
    {
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "83.5x83.5",
      "filename" : "icon-83.5@2x.png"
    },
    {
      "idiom" : "ios-marketing",
      "scale" : "1x",
      "size" : "1024x1024",
      "filename" : "icon-1024.png"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
EOF

# Generate placeholder images
echo -e "${YELLOW}📷 Generating placeholder images...${NC}"

# Product placeholder
convert -size 400x300 xc:"#f5f5f5" \
        -fill "#cccccc" \
        -pointsize 24 \
        -font Arial \
        -gravity center \
        -annotate +0+0 "Product Image" \
        src/assets/images/ui/placeholders/product-placeholder.png

# User avatar placeholder
convert -size 200x200 xc:"#e0e0e0" \
        -fill "#9e9e9e" \
        -pointsize 48 \
        -font Arial \
        -gravity center \
        -annotate +0+0 "👤" \
        src/assets/images/ui/placeholders/avatar-placeholder.png

# Brand logo placeholder
convert -size 200x100 xc:"#ffffff" \
        -stroke "#cccccc" \
        -strokewidth 2 \
        -fill none \
        -draw "rectangle 10,10 190,90" \
        -fill "#666666" \
        -pointsize 16 \
        -font Arial \
        -gravity center \
        -annotate +0+0 "Brand Logo" \
        src/assets/images/ui/placeholders/brand-placeholder.png

echo -e "${GREEN}✅ Placeholder images generated${NC}"

# Generate sample onboarding images
echo -e "${YELLOW}🚀 Generating onboarding images...${NC}"

# Onboarding screen 1 - Welcome
convert -size 800x600 \
        -define gradient:vector=0,0,0,600 \
        gradient:"#1976D2-#0D47A1" \
        -fill white \
        -pointsize 72 \
        -font Arial-Bold \
        -gravity center \
        -annotate +0-100 "Welcome to" \
        -pointsize 96 \
        -annotate +0+50 "eAutoSpares" \
        src/assets/images/ui/onboarding/onboarding-1.png

# Onboarding screen 2 - Browse Parts
convert -size 800x600 xc:"#FF5722" \
        -fill white \
        -pointsize 48 \
        -font Arial-Bold \
        -gravity center \
        -annotate +0-100 "Browse Thousands" \
        -annotate +0-50 "of Auto Parts" \
        -pointsize 72 \
        -annotate +0+50 "🚗🔧" \
        src/assets/images/ui/onboarding/onboarding-2.png

# Onboarding screen 3 - Fast Delivery
convert -size 800x600 xc:"#4CAF50" \
        -fill white \
        -pointsize 48 \
        -font Arial-Bold \
        -gravity center \
        -annotate +0-100 "Fast & Reliable" \
        -annotate +0-50 "Delivery" \
        -pointsize 72 \
        -annotate +0+50 "🚚💨" \
        src/assets/images/ui/onboarding/onboarding-3.png

echo -e "${GREEN}✅ Onboarding images generated${NC}"

# Create web favicon
echo -e "${YELLOW}🌐 Generating web assets...${NC}"

convert "$BASE_ICON" -resize 32x32 public/favicon-32x32.png
convert "$BASE_ICON" -resize 16x16 public/favicon-16x16.png
convert "$BASE_ICON" -resize 192x192 public/android-chrome-192x192.png
convert "$BASE_ICON" -resize 512x512 public/android-chrome-512x512.png
convert "$BASE_ICON" -resize 180x180 public/apple-touch-icon.png

# Generate ICO favicon
convert "$BASE_ICON" \
        \( -clone 0 -resize 16x16 \) \
        \( -clone 0 -resize 32x32 \) \
        \( -clone 0 -resize 48x48 \) \
        \( -clone 0 -resize 64x64 \) \
        -delete 0 public/favicon.ico

echo -e "${GREEN}✅ Web assets generated${NC}"

# Create asset index file
cat > src/assets/index.ts << EOF
// Auto-generated asset index
// Run './scripts/generate-assets.sh' to regenerate

// App Icons
export const AppIcon = require('./images/icons/app-icon.png');

// Splash Screens
export const SplashBase = require('./images/splash/splash-base.png');

// Placeholders
export const ProductPlaceholder = require('./images/ui/placeholders/product-placeholder.png');
export const AvatarPlaceholder = require('./images/ui/placeholders/avatar-placeholder.png');
export const BrandPlaceholder = require('./images/ui/placeholders/brand-placeholder.png');

// Onboarding
export const OnboardingImages = {
  welcome: require('./images/ui/onboarding/onboarding-1.png'),
  browse: require('./images/ui/onboarding/onboarding-2.png'),
  delivery: require('./images/ui/onboarding/onboarding-3.png'),
};

// Export all assets
export default {
  AppIcon,
  SplashBase,
  ProductPlaceholder,
  AvatarPlaceholder,
  BrandPlaceholder,
  OnboardingImages,
};
EOF

echo -e "${GREEN}✅ Asset index created${NC}"

# Create web manifest
cat > public/manifest.json << EOF
{
  "short_name": "eAutoSpares",
  "name": "eAutoSpares - Auto Parts Mobile App",
  "description": "Find and order auto parts for your vehicle with eAutoSpares",
  "icons": [
    {
      "src": "favicon-16x16.png",
      "sizes": "16x16",
      "type": "image/png"
    },
    {
      "src": "favicon-32x32.png",
      "sizes": "32x32",
      "type": "image/png"
    },
    {
      "src": "android-chrome-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "android-chrome-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "start_url": "./",
  "display": "standalone",
  "theme_color": "#1976D2",
  "background_color": "#ffffff",
  "orientation": "portrait"
}
EOF

echo -e "${GREEN}✅ Web manifest created${NC}"

echo -e "${GREEN}🎉 Asset generation completed successfully!${NC}"
echo -e "${BLUE}Generated assets:${NC}"
echo -e "${BLUE}  📱 Android app icons (5 densities)${NC}"
echo -e "${BLUE}  🍎 iOS app icons (18 sizes)${NC}"
echo -e "${BLUE}  💫 Splash screens (Android & iOS)${NC}"
echo -e "${BLUE}  📷 Placeholder images${NC}"
echo -e "${BLUE}  🚀 Onboarding images${NC}"
echo -e "${BLUE}  🌐 Web assets & manifest${NC}"
echo -e "${BLUE}  📂 Asset index file${NC}"

echo -e "${YELLOW}Next steps:${NC}"
echo -e "${YELLOW}  1. Replace generated icons with your custom designs${NC}"
echo -e "${YELLOW}  2. Update brand colors in splash screens${NC}"
echo -e "${YELLOW}  3. Add real product and brand images${NC}"
echo -e "${YELLOW}  4. Test icons on various devices${NC}"
echo -e "${YELLOW}  5. Update app store metadata${NC}"