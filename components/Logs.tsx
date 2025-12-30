import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { IconChevronDown } from "@/assets/images/IconChevronDown";
import { IconChevronUp } from "@/assets/images/IconChevronUp";
import { Log } from "@/types/log";
import { Pill } from "@/components/Pill";
import { Code } from "@/components/Code";

interface LogsProps {
  toggleBottomSheet: () => void;
  isOpen: boolean;
  logs: Array<Log>;
}

export const Logs = ({ toggleBottomSheet, isOpen, logs }: LogsProps) => {
  const formatDate = (date: Date) => {
    const formattedDate = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
    return formattedDate
      .replace(" at", ",")
      .replace("AM", "")
      .replace("PM", "");
  };
  const getEmptyState = () => {
    return (
      <>
        <View className="px-4 py-2 bg-[#FAFAFB] border-t border-b border-[#EDEDF0]">
          <Text className="text-[#97979B] text-sm">Logs</Text>
        </View>
        <View className="flex p-4 gap-4">
          <View className="flex flex-row justify-start">
            <View className="flex min-w-[200px] gap-2">
              <Text className="text-[#56565C] text-xs">There are no logs to show</Text>
            </View>
          </View>
        </View>
      </>
    );
  };
  const getTable = () => {
    return (
      <ScrollView horizontal className="flex-grow-0">
        <View>
          <View className="flex flex-row justify-between px-4 py-2 bg-[#FAFAFB] border-t border-b border-[#EDEDF0]">
            <Text className="flex-grow">Date</Text>
            <Text className="w-20">Status</Text>
            <Text className="w-20">Method</Text>
            <Text className="w-20">Path</Text>
            <Text className="w-[200px]">Response</Text>
          </View>
          {logs.map((log, index) => {
            return (
              <View key={index} className="flex flex-row justify-between px-4 py-2">
                <Text className="flex-grow">{formatDate(log.date)}</Text>
                <View className="w-20">
                  <View className="flex-row">
                    <Pill
                      status={log.status === 200 ? "success" : "error"}
                      text={log.status.toString()}
                    />
                  </View>
                </View>
                <Text className="w-20">{log.method}</Text>
                <Text className="w-20">{log.path}</Text>
                <View className="w-[200px]">
                  <Code variant={"primary"}>
                    {JSON.stringify(log.response)}
                  </Code>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    );
  };
  const logContainerClass = Dimensions.get("window").width < 1024 ? "flex flex-col" : "flex flex-row";

  return (
    <View>
      <TouchableOpacity className="flex flex-row justify-between items-center p-4" onPress={toggleBottomSheet}>
        <View className="flex flex-row gap-1">
          <Text className="font-bold">Logs</Text>
          <Code variant={"primary"}>{logs.length.toString()}</Code>
        </View>
        {isOpen ? <IconChevronUp /> : <IconChevronDown />}
      </TouchableOpacity>
      {isOpen && (
        <View className={logContainerClass}>
          <View>
            <View className="px-4 py-2 bg-[#FAFAFB] border-t border-b border-[#EDEDF0]">
              <Text className="text-[#97979B] text-sm">Project</Text>
            </View>
            <View className="flex p-4 gap-4">
              <View className="flex flex-row justify-start">
                <View className="flex min-w-[200px] gap-2">
                  <Text className="text-[#97979B] text-xs">Endpoint</Text>
                  <Text className="text-[#56565C] text-xs">
                    https://nyc.cloud.appwrite.io/v1
                  </Text>
                </View>
                <View className="flex min-w-[200px] gap-2">
                  <Text className="text-[#97979B] text-xs">Project ID</Text>
                  <Text className="text-[#56565C] text-xs">
                    69524e2e001dbd3bd160
                  </Text>
                </View>
              </View>
              <View className="flex flex-row justify-start">
                <View className="flex min-w-[200px] gap-2">
                  <Text className="text-[#97979B] text-xs">Project name</Text>
                  <Text className="text-[#56565C] text-xs">
                    Drx
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className="flex-grow">
            {logs.length > 0 ? getTable() : getEmptyState()}
          </View>
        </View>
      )}
    </View>
  );
};


