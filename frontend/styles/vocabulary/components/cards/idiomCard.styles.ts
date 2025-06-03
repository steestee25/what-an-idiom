import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  idiomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 2,
  },
  idiomText: {
    fontSize: 18,
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    flex: 1,
  },
  singleIdiom: {
    width: 8,
    height: 32,
    marginRight: 8
  },
  idiomCard: {
    marginBottom: 12,
    backgroundColor: COLORS.cards,
    borderRadius: 16
  },
 
});
