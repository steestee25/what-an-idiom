import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  collectionCard: {
    backgroundColor: COLORS.cards,
    borderRadius: 16,
    elevation: 0,
    marginBottom: 12,
  },

  collectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  collectionLabel: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    flex: 1,
    marginLeft: "6%",
  },

  starIcon: {
    marginLeft: 'auto',
  },

   chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: "13%",
  },

  verifiedChip: {
    borderColor: COLORS.verifiedOut,
    backgroundColor: COLORS.verified,
    borderWidth: 1.5,
    marginRight: "5%",
  },

  verifiedChipText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontFamily: 'ABeeZee-Medium',
  },

  personalChip: {
    backgroundColor: COLORS.cards,
    borderRadius: 10,
    paddingHorizontal: 6,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    marginRight: "5%",
  },

  personalChipText: {
    fontSize: 12,
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.primary,
  },
});
