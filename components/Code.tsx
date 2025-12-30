import { Text, View } from "react-native";

interface CodeProps {
  children: string;
  variant: "primary" | "secondary";
}
export const Code = ({ children, variant }: CodeProps) => {
  return (
    <View
      className={variant === "primary" ? "px-1.5 rounded bg-[#EDEDF0]" : ""}
    >
      <Text
        className="text-sm leading-5"
        style={{
          fontFamily: "Inter_400Regular",
          color: variant === "secondary" ? "#56565C" : "inherit",
        }}
      >
        {children}
      </Text>
    </View>
  );
};

