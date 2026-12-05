module.exports = ({ config }) => ({
    ...config,
  plugins: [
    ...(config.plugins || []),
    "@react-native-google-signin/google-signin",
    "expo-notifications",
    "expo-font",
    "@react-native-vector-icons/ionicons",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#000000",
        image: "./assets/splash-logo.png",
        imageWidth: 220,
      },
    ],
  ],
  android: {
    ...config.android,
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
  },
});