# eAutoSpares App Assets

This directory contains all the assets for the eAutoSpares mobile application.

## Directory Structure

```
src/assets/
├── images/
│   ├── icons/
│   │   ├── app-icon.png          # Main app icon (1024x1024)
│   │   ├── app-icon-android.png  # Android adaptive icon (1024x1024)
│   │   ├── app-icon-ios.png      # iOS app icon (1024x1024)
│   │   └── splash-logo.png       # Logo for splash screen (512x512)
│   ├── splash/
│   │   ├── splash-android.png    # Android splash background
│   │   ├── splash-ios.png        # iOS splash background
│   │   └── splash-web.png        # Web splash background
│   ├── brands/
│   │   └── [brand-logos]/        # Auto brand logos
│   ├── parts/
│   │   └── [part-images]/        # Sample part images
│   └── ui/
│       ├── onboarding/           # Onboarding screen images
│       ├── placeholders/         # Placeholder images
│       └── backgrounds/          # Background images
├── fonts/
│   └── [custom-fonts]/          # Custom fonts if any
└── README.md
```

## Asset Guidelines

### App Icons
- **Size**: 1024x1024px minimum
- **Format**: PNG with transparency
- **Design**: Simple, recognizable, scalable
- **Colors**: Brand colors (#1976D2 primary, #FF5722 accent)

### Splash Screens
- **Android**: 2732x2732px (supports all densities)
- **iOS**: 2436x1125px (iPhone X and up)
- **Background**: Brand gradient or solid color
- **Logo**: Centered, 20% of screen width

### Brand Logos
- **Size**: 200x100px (2:1 aspect ratio)
- **Format**: PNG with transparency
- **Background**: Transparent
- **Quality**: High resolution for crisp display

### Part Images
- **Size**: 800x600px (4:3 aspect ratio)
- **Format**: JPEG for photos, PNG for illustrations
- **Quality**: 85% compression for optimal file size
- **Background**: White or transparent

## Icon Generation

Use the following tools to generate platform-specific icons:

1. **Android**: Use Image Asset Studio in Android Studio
   ```
   res/mipmap-hdpi/ic_launcher.png (72x72)
   res/mipmap-mdpi/ic_launcher.png (48x48)
   res/mipmap-xhdpi/ic_launcher.png (96x96)
   res/mipmap-xxhdpi/ic_launcher.png (144x144)
   res/mipmap-xxxhdpi/ic_launcher.png (192x192)
   ```

2. **iOS**: Use Xcode Assets Catalog
   ```
   AppIcon.appiconset/
   ├── icon-20@2x.png (40x40)
   ├── icon-20@3x.png (60x60)
   ├── icon-29@2x.png (58x58)
   ├── icon-29@3x.png (87x87)
   ├── icon-40@2x.png (80x80)
   ├── icon-40@3x.png (120x120)
   ├── icon-60@2x.png (120x120)
   ├── icon-60@3x.png (180x180)
   └── icon-1024.png (1024x1024)
   ```

## Splash Screen Setup

### Android
1. Place splash images in `android/app/src/main/res/drawable-*dpi/`
2. Configure in `android/app/src/main/res/values/styles.xml`
3. Update MainActivity to hide splash when ready

### iOS
1. Add LaunchScreen.storyboard in Xcode
2. Configure splash image in Assets Catalog
3. Update AppDelegate to hide splash when ready

## Asset Optimization

- Use **ImageOptim** or **TinyPNG** for compression
- **WebP** format for Android when possible
- **Vector assets** (SVG) for simple icons
- **Lazy loading** for large images
- **Multiple resolutions** for different screen densities

## Brand Guidelines

- **Primary Blue**: #1976D2
- **Primary Dark**: #0D47A1
- **Accent Orange**: #FF5722
- **Success Green**: #4CAF50
- **Warning Amber**: #FF9800
- **Error Red**: #F44336

## Testing

Test all assets on:
- Multiple device sizes (phones, tablets)
- Different screen densities (1x, 2x, 3x)
- Light and dark themes
- Various Android manufacturers (Samsung, Xiaomi, etc.)
- iOS devices (iPhone, iPad)

## Notes

- All assets should be created in vector format first (AI, Sketch, Figma)
- Export multiple sizes to ensure crisp display
- Use consistent padding and margins
- Test visibility on both light and dark backgrounds
- Consider accessibility (color contrast, size)