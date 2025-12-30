# Drx - Appwrite + React Native Starter Kit

A modern React Native application built with **Expo**, **Appwrite**, and **NativeWind** (Tailwind CSS). This starter kit demonstrates how to connect a React Native app to Appwrite's backend services with a beautiful, utility-first styling approach.

![React Native](https://img.shields.io/badge/React_Native-0.76.6-61DAFB?logo=react)
![Expo](https://img.shields.io/badge/Expo-~52.0-000020?logo=expo)
![NativeWind](https://img.shields.io/badge/NativeWind-4.2.1-38BDF8?logo=tailwindcss)
![Appwrite](https://img.shields.io/badge/Appwrite-21.2.1-F02E65?logo=appwrite)

---

## ✨ Features

- 🚀 **Expo Router** - File-based routing for React Native
- 🎨 **NativeWind v4** - Tailwind CSS for React Native styling
- ☁️ **Appwrite Integration** - Pre-configured Appwrite client
- 📱 **Cross-Platform** - Works on Android, iOS, and Web
- 🎯 **TypeScript** - Full type safety
- 📊 **Request Logging** - Visual logs panel with request history
- 🔄 **Live Reloading** - Fast refresh during development

---

## 🛠️ Tech Stack

- **Framework**: React Native 0.76.6 with Expo ~52.0
- **Styling**: NativeWind 4.2.1 (Tailwind CSS)
- **Backend**: Appwrite 21.2.1
- **Language**: TypeScript 5.3.3
- **UI Components**: Custom components with Tailwind utilities
- **Fonts**: Poppins, Inter (via @expo-google-fonts)

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo CLI** (installed globally or via npx)
- **Android Studio** (for Android development) OR **Xcode** (for iOS development on macOS)
- An **Appwrite** account and project (optional - already configured)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Drx
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm start
# or
npx expo start
```

### 4. Run on Platform

Choose your platform:

- **Android**: Press `a` in terminal (requires Android emulator or device)
- **iOS**: Press `i` in terminal (macOS only, requires iOS simulator)
- **Web**: Press `w` in terminal

---

## 🔧 Appwrite Configuration

The app is pre-configured with the following Appwrite settings:

```typescript
const client = new Client()
  .setProject("69524e2e001dbd3bd160")
  .setEndpoint("https://nyc.cloud.appwrite.io/v1");
```

### Testing the Connection

1. Launch the app
2. Press the **"Send a ping"** button
3. Check the logs panel for a success response (status 200)

### Using Your Own Appwrite Project

To connect to your own Appwrite instance:

1. Open `app/index.tsx` (lines 21-23)
2. Update the `setProject()` and `setEndpoint()` values
3. Update display values in `components/Logs.tsx` (lines 107, 113, 121)

---

## 📂 Project Structure

```
Drx/
├── app/                      # Expo Router pages
│   ├── _layout.tsx          # Root layout (imports global.css)
│   └── index.tsx            # Home screen
├── components/              # Reusable components
│   ├── Header.tsx           # App header with ping button
│   ├── Logs.tsx             # Request logs panel
│   ├── Card.tsx             # Card container
│   ├── Code.tsx             # Inline code display
│   ├── Pill.tsx             # Status pill (success/error)
│   ├── Button.tsx           # Button component
│   └── status-lines/        # Loading/success indicator lines
├── assets/                  # Images, fonts, icons
├── styles/                  # Font styles
├── types/                   # TypeScript type definitions
├── global.css               # Tailwind CSS directives
├── tailwind.config.js       # Tailwind configuration
├── nativewind-env.d.ts      # NativeWind TypeScript types
└── package.json             # Dependencies and scripts
```

---

## 🎨 Styling with NativeWind

This project uses **NativeWind v4** for styling, which brings Tailwind CSS utility classes to React Native.

### Example Usage

```tsx
// Traditional React Native style
<View style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
  <Text style={{ fontSize: 14, color: '#000' }}>Hello</Text>
</View>

// With NativeWind
<View className="flex-1 p-4 bg-white">
  <Text className="text-sm text-black">Hello</Text>
</View>
```

### Custom Colors

```tsx
<View className="bg-[#FAFAFB]">
  <Text className="text-[#56565C]">Custom colors</Text>
</View>
```

### Responsive Design

```tsx
<View className="flex-col lg:flex-row">
  {/* Stacks vertically on mobile, horizontally on large screens */}
</View>
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Run on Android |
| `npm run ios` | Run on iOS |
| `npm run web` | Run on web browser |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests with Jest |

---

## 🔍 Key Components

### Header Component
Displays connection status with React and Appwrite logos, includes "Send a ping" button to test Appwrite connectivity.

### Logs Component
Shows request history with:
- Date/time of requests
- HTTP status (with color-coded pills)
- Request method and path
- Response data
- Project configuration display

### Card Component
Reusable card container with:
- Consistent border and shadow
- Optional link functionality
- Responsive max-width on web

---

## 🐛 Troubleshooting

### TypeScript Errors in IDE

If you see errors like "Cannot use JSX unless '--jsx' flag is provided" or "Unknown at rule @tailwind", these are expected before running the dev server. They will resolve automatically when Expo compiles the project.

### NativeWind Not Working

1. Ensure `global.css` is imported in `app/_layout.tsx`
2. Check that `tailwind.config.js` includes the correct content paths
3. Restart the Expo dev server

### Android Build Issues

If you encounter Android build errors:
```bash
cd android
./gradlew clean
cd ..
npx expo start -c
```

---

## 📦 Dependencies

### Core
- `expo` - React Native framework
- `react-native` - Core React Native library
- `expo-router` - File-based routing

### Styling
- `nativewind` - Tailwind CSS for React Native
- `tailwindcss` - Tailwind CSS engine

### Backend
- `appwrite` - Appwrite SDK for web
- `react-native-appwrite` - Appwrite SDK for React Native

### UI Components
- `@gorhom/bottom-sheet` - Bottom sheet component
- `react-native-gesture-handler` - Gesture handling
- `react-native-reanimated` - Animations
- `expo-image` - Optimized image component

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 🔗 Resources

- [Expo Documentation](https://docs.expo.dev/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Appwrite Documentation](https://appwrite.io/docs)
- [React Native Documentation](https://reactnative.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

---

## 👨‍💻 Author

**Drx Project**  
Built with ❤️ using React Native, Expo, and Appwrite

---

## 🌟 Acknowledgments

- [Appwrite](https://appwrite.io/) for the backend infrastructure
- [NativeWind](https://www.nativewind.dev/) for bringing Tailwind to React Native
- [Expo](https://expo.dev/) for simplifying React Native development