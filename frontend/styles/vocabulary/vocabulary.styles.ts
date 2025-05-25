import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  headerTitle: {
    fontFamily: 'ABeeZee-Medium',
    fontSize: 32,
    color: COLORS.secondary,
    paddingTop: 10,
  },
  idiomCard: {
    backgroundColor: COLORS.cards,
    borderRadius: 16,
    marginBottom: 24,
    marginTop: 12,
  },
  idiomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 2,
  },
  idiomText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    flex: 1,
  },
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
  singleIdiom: {
    width: 8,
    height: 32,
    marginRight: 8
  },
  illustrationContainer: {
    top: '5%',
    paddingHorizontal: 4
  },
  illustration: {
    width: width * 0.95,
    height: width * 0.95,
    maxHeight: 350,
  },
  noIdiomsText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    top: '10%',
    paddingHorizontal: "13%"
  },
  fabButton: {
    position: 'absolute',
    right: 16,
    bottom: "16%",
    backgroundColor: COLORS.primary,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainerInner: {
    width: '90%',
    backgroundColor: COLORS.background,
    padding: 20,
    borderRadius: 12,
  },
  modalActionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 30
  },
  collectionsWrapper: {
    gap: 12,
    marginTop: 12,
  },
  collectionCard: {
    backgroundColor: COLORS.cards,
    borderRadius: 16,
    elevation: 0,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  collectionLabel: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    flex: 1,
    marginLeft: "6%",
  },
  collectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: "13%",
  },

  starIcon: {
    marginLeft: 'auto',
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
  personalCard: {
    backgroundColor: COLORS.cards,
    borderRadius: 16,
    paddingVertical: 4,
    elevation: 0,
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
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginRight: 12,
  }

});
