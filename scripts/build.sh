#!/bin/bash

# Build script for eAutoSpares React Native app
# Usage: ./scripts/build.sh [platform] [environment] [build-type]
# Example: ./scripts/build.sh android production release

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
PLATFORM=${1:-"android"}
ENVIRONMENT=${2:-"development"}
BUILD_TYPE=${3:-"debug"}

echo -e "${BLUE}🚀 Starting build process...${NC}"
echo -e "${BLUE}Platform: ${PLATFORM}${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Build Type: ${BUILD_TYPE}${NC}"

# Validate inputs
if [[ ! "$PLATFORM" =~ ^(android|ios|web)$ ]]; then
    echo -e "${RED}❌ Invalid platform. Use: android, ios, or web${NC}"
    exit 1
fi

if [[ ! "$ENVIRONMENT" =~ ^(development|staging|production)$ ]]; then
    echo -e "${RED}❌ Invalid environment. Use: development, staging, or production${NC}"
    exit 1
fi

if [[ ! "$BUILD_TYPE" =~ ^(debug|release)$ ]]; then
    echo -e "${RED}❌ Invalid build type. Use: debug or release${NC}"
    exit 1
fi

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check dependencies
echo -e "${YELLOW}🔍 Checking dependencies...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

# Set environment variables
export NODE_ENV=$ENVIRONMENT
export RN_SRC_EXT=ts,tsx

# Copy appropriate environment file
case $ENVIRONMENT in
    "development")
        cp .env .env.local
        ;;
    "staging")
        cp .env.staging .env.local
        ;;
    "production")
        cp .env.production .env.local
        ;;
esac

echo -e "${GREEN}✅ Environment file set for ${ENVIRONMENT}${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm ci

# Clean previous builds
echo -e "${YELLOW}🧹 Cleaning previous builds...${NC}"
npm run clean

# Generate bundle
echo -e "${YELLOW}📱 Generating bundle...${NC}"
npx react-native bundle \
    --platform $PLATFORM \
    --dev false \
    --entry-file index.js \
    --bundle-output ./${PLATFORM}/main.jsbundle \
    --assets-dest ./${PLATFORM}/assets

# Platform-specific builds
case $PLATFORM in
    "android")
        build_android
        ;;
    "ios")
        build_ios
        ;;
    "web")
        build_web
        ;;
esac

# Build Android
build_android() {
    echo -e "${YELLOW}🤖 Building Android app...${NC}"
    
    if ! command_exists java; then
        echo -e "${RED}❌ Java is not installed${NC}"
        exit 1
    fi
    
    cd android
    
    case $BUILD_TYPE in
        "debug")
            ./gradlew assembleDebug
            echo -e "${GREEN}✅ Android Debug APK built successfully${NC}"
            echo -e "${BLUE}📱 APK location: android/app/build/outputs/apk/debug/app-debug.apk${NC}"
            ;;
        "release")
            ./gradlew assembleRelease
            echo -e "${GREEN}✅ Android Release APK built successfully${NC}"
            echo -e "${BLUE}📱 APK location: android/app/build/outputs/apk/release/app-release.apk${NC}"
            
            # Generate AAB for Play Store
            ./gradlew bundleRelease
            echo -e "${GREEN}✅ Android App Bundle built successfully${NC}"
            echo -e "${BLUE}📱 AAB location: android/app/build/outputs/bundle/release/app-release.aab${NC}"
            ;;
    esac
    
    cd ..
}

# Build iOS
build_ios() {
    echo -e "${YELLOW}🍎 Building iOS app...${NC}"
    
    if [[ "$OSTYPE" != "darwin"* ]]; then
        echo -e "${RED}❌ iOS builds are only supported on macOS${NC}"
        exit 1
    fi
    
    if ! command_exists xcodebuild; then
        echo -e "${RED}❌ Xcode is not installed${NC}"
        exit 1
    fi
    
    # Install CocoaPods dependencies
    cd ios
    pod install
    cd ..
    
    case $BUILD_TYPE in
        "debug")
            npx react-native run-ios --configuration Debug
            echo -e "${GREEN}✅ iOS Debug build completed${NC}"
            ;;
        "release")
            xcodebuild -workspace ios/eAutoSpares.xcworkspace \
                      -scheme eAutoSpares \
                      -configuration Release \
                      -archivePath ios/build/eAutoSpares.xcarchive \
                      archive
            
            xcodebuild -exportArchive \
                      -archivePath ios/build/eAutoSpares.xcarchive \
                      -exportPath ios/build \
                      -exportOptionsPlist ios/exportOptions.plist
            
            echo -e "${GREEN}✅ iOS Release build completed${NC}"
            echo -e "${BLUE}📱 IPA location: ios/build/eAutoSpares.ipa${NC}"
            ;;
    esac
}

# Build Web
build_web() {
    echo -e "${YELLOW}🌐 Building Web app...${NC}"
    
    npm run build:web
    
    echo -e "${GREEN}✅ Web build completed${NC}"
    echo -e "${BLUE}🌐 Build location: build/${NC}"
}

# Clean function
clean_builds() {
    echo -e "${YELLOW}🧹 Cleaning builds...${NC}"
    
    # Clean Metro cache
    npx react-native start --reset-cache
    
    # Clean Android
    if [ -d "android" ]; then
        cd android
        ./gradlew clean
        cd ..
    fi
    
    # Clean iOS
    if [ -d "ios" ]; then
        cd ios
        xcodebuild clean -workspace eAutoSpares.xcworkspace -scheme eAutoSpares
        cd ..
    fi
    
    # Clean Web
    rm -rf build/
    rm -rf .expo/
    
    echo -e "${GREEN}✅ Cleanup completed${NC}"
}

# Add clean command to package.json scripts
if [ "$1" = "clean" ]; then
    clean_builds
    exit 0
fi

# Generate build info
BUILD_INFO="{
    \"platform\": \"$PLATFORM\",
    \"environment\": \"$ENVIRONMENT\",
    \"buildType\": \"$BUILD_TYPE\",
    \"buildTime\": \"$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)\",
    \"gitCommit\": \"$(git rev-parse HEAD 2>/dev/null || echo 'unknown')\",
    \"gitBranch\": \"$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'unknown')\",
    \"nodeVersion\": \"$(node --version)\",
    \"npmVersion\": \"$(npm --version)\"
}"

echo "$BUILD_INFO" > build-info.json
echo -e "${GREEN}✅ Build info generated${NC}"

echo -e "${GREEN}🎉 Build process completed successfully!${NC}"

# Cleanup
rm -f .env.local