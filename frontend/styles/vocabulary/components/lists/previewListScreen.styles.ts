import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  loadAllButton: {
    alignSelf: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 2,
    minWidth: 100,
  },
  sectionTitle: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    marginTop: 24,
    marginBottom: 12,
  },
  collectionsWrapper: {
    gap: 12,
    marginTop: 12,
  },
});
