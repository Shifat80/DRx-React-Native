import { ReactNode } from "react";
import {
  Dimensions,
  Linking,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

interface CardProps {
  children: ReactNode;
  href?: string;
}

export const Card = ({ children, href }: CardProps) => {
  const cardClassName = "flex-1 bg-white border border-[#EDEDF0] rounded-lg p-4";
  const webMaxWidth = Platform.OS === "web" && Dimensions.get("window").width >= 1024 ? { maxWidth: 288 } : {};

  if (href) {
    return (
      <TouchableOpacity
        onPress={() => {
          Linking.openURL(href);
        }}
      >
        <View className={cardClassName} style={webMaxWidth}>{children}</View>
      </TouchableOpacity>
    );
  }
  return <View className={cardClassName} style={webMaxWidth}>{children}</View>;
};


