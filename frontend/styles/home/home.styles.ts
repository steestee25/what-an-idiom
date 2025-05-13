import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.lighter,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    padding: 20
  },
  appName: {
    fontSize: 24,
    fontFamily: 'LeckerliOne-Medium',
    color: COLORS.primary,
    textAlign: 'center',
    top: '2%'
  },
  profile: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: COLORS.cards,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    top: '-2%'
  },
  profileText: {
    color: COLORS.myGrey,
    fontSize: 14,
    fontWeight: 'bold'
  },
  notSubmittedBar: {
    backgroundColor: COLORS.primary,
    width: 80,
    height: 8,
    borderRadius: 100,
    alignSelf: 'center',
    top: 8,
  },
  languageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50
  },
  languageButton: {
    flex: 0.3,
    height: 50,
    backgroundColor: COLORS.cards,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  languageButtonText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    textAlign: 'center',
    textShadowColor: COLORS.secondary, 
    textShadowOffset: { width: 0.5, height: 0.5 }, 
    textShadowRadius: 1
  },
  homeText: {
    color: COLORS.secondary,
    padding: 20,
    fontFamily: 'ABeeZee-Medium'
  },
  idiomTextInputView: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between'
  },
  idiomTextInput: {
    fontSize: 28,
    color: COLORS.secondary,
    fontFamily: "ABeeZee-Medium"
  },
  searchButton: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20
  },
});
