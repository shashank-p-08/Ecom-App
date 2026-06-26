export default {
  expo: {
    name: "Ecom-App",
    slug: "ecom-app-new-2026",  // Changed slug to force new project
    version: "1.0.1",  // Bumped version
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "ecomapp",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.yourcompany.ecomapp"
    },
    android: {
      package: "com.yourcompany.ecomapp"
    },
    // Completely disable updates to prevent download errors
    updates: {
      enabled: false,
      checkAutomatically: "OFF",
      fallbackToCacheTimeout: 0
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            backgroundColor: "#000000"
          }
        }
      ],
      [
        "@stripe/stripe-react-native",
        {
          merchantIdentifier: "merchant.com.yourcompany.ecomapp"
        }
      ]
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },
    extra: {
      apiUrl: process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api",
      stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
      eas: {
        projectId: "your-project-id"
      }
    }
  }
};
