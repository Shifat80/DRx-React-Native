import {
  Text,
  View,
  ActivityIndicator,
  Platform,
  Dimensions,
} from "react-native";
import { ImageBackground } from "expo-image";
import { LoadingLine } from "@/components/status-lines/LoadingLine";
import { SuccessLine } from "@/components/status-lines/SuccessLine";
import { fontStyles } from "@/styles/font";
import { Button } from "@/components/Button";
import ReactLogo from "@/assets/images/react";
import AppwriteLogo from "@/assets/images/appwrite";

interface HeaderProps {
  state: "idle" | "loading" | "success" | "error";
  pingFunction: () => void;
}

export const Header = ({ state, pingFunction }: HeaderProps) => {
  const getStateLine = () => {
    switch (state) {
      case "success":
        return <SuccessLine />;
      case "loading":
        return <LoadingLine />;
      default:
        return <></>;
    }
  };

  const getTitleText = () => {
    switch (state) {
      case "success":
        return "Congratulations!";
      case "loading":
        return " ";
      default:
        return "Check connection";
    }
  };

  const getDescriptionText = () => {
    switch (state) {
      case "loading":
        return (
          <View className="flex-row items-center gap-2.5">
            <ActivityIndicator />
            <Text style={fontStyles.bodyM}>Waiting for connection... </Text>
          </View>
        );
      case "success":
        return (
          <Text style={fontStyles.bodyM}>
            You connected to your app successfully
          </Text>
        );
      default:
        return (
          <Text style={fontStyles.bodyM}>
            Send a ping to verify the connection
          </Text>
        );
    }
  };

  const lineWidth = Platform.OS === "web"
    ? Dimensions.get("window").width < 1024 ? 100 : 152
    : 70;

  const iconPadding = Platform.OS === "web"
    ? Dimensions.get("window").width < 1024 ? 24 : 36
    : 20;

  return (
    <ImageBackground
      source={require("../assets/images/grid-desktop.png")}
      className="w-full"
      style={{ backgroundSize: "contain" }}
    >
      <View className="flex justify-center flex-row">
        <View className="flex flex-col items-center self-center px-8 max-w-[350px]" style={{ gap: 47 }}>
          <View className="flex flex-row items-center" style={{ marginTop: Platform.OS === "web" ? 156 : 100 }}>
            <View className="rounded-[38px] border border-[#19191C0A] bg-[#F9F9FA] p-3 shadow-md">
              <View className="rounded-[30px] border border-[#FAFAFB] bg-white shadow-sm" style={{ padding: iconPadding }}>
                <ReactLogo />
              </View>
            </View>
            <View style={{ width: lineWidth }}>{getStateLine()}</View>
            <View className="rounded-[38px] border border-[#19191C0A] bg-[#F9F9FA] p-3 shadow-md">
              <View className="rounded-[30px] border border-[#FAFAFB] bg-white shadow-sm" style={{ padding: iconPadding }}>
                <AppwriteLogo />
              </View>
            </View>
          </View>
          <View className="h-52 flex flex-col items-center gap-2">
            <Text style={fontStyles.titleL}>{getTitleText()}</Text>
            <View>{getDescriptionText()}</View>
            {state !== "loading" && (
              <View className="mt-6">
                <Button text={"Send a ping"} onPress={pingFunction} />
              </View>
            )}
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};


